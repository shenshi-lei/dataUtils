/* =========================================================
 * 工具：接口调试（Postman 风格）
 * 请求集合 + 环境变量 + 历史，保存到本机 Node 服务的 data/api-client-workspace.json；
 * 可直连或经 /api/proxy 发送（绕开浏览器 CORS）。响应一律 textContent 渲染。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;
  var ui = TB.ui;

  var SEND_TIMEOUT = 30000;
  var METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
  var BODY_TYPES = [
    { value: 'none', label: '无' },
    { value: 'raw', label: 'JSON / 文本' },
    { value: 'form', label: 'form-data' },
    { value: 'urlencoded', label: 'x-www-form-urlencoded' }
  ];
  var AUTH_TYPES = [
    { value: 'none', label: '无' },
    { value: 'bearer', label: 'Bearer' },
    { value: 'basic', label: 'Basic' },
    { value: 'apikey', label: 'API Key' },
    { value: 'jwt', label: 'JWT' },
    { value: 'awsv4', label: 'AWS v4' }
  ];
  var FORBIDDEN_HEADERS = ['host', 'content-length', 'connection', 'accept-encoding', 'origin', 'referer'];

  /* ---------------- 小工具 ---------------- */

  function uid(prefix) {
    return (prefix || 'r') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function pad2(value) { return value < 10 ? '0' + value : String(value); }

  function timeLabel(ms) {
    if (!ms) return '—';
    var date = new Date(ms);
    return pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) + ' ' +
      pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function formatBytes(bytes) {
    var value = Number(bytes) || 0;
    if (value < 1024) return value + ' B';
    if (value < 1024 * 1024) return (value / 1024).toFixed(1).replace(/\.0$/, '') + ' KB';
    return (value / 1024 / 1024).toFixed(2).replace(/\.00$/, '') + ' MB';
  }

  function byteLength(text) {
    try { return new TextEncoder().encode(String(text || '')).length; } catch (err) { return String(text || '').length; }
  }

  function prettyJson(text) {
    try { return JSON.stringify(JSON.parse(text), null, 2); } catch (err) { return ''; }
  }

  function kvRow(item) {
    return {
      id: item && item.id ? item.id : uid('k'),
      name: item && item.name ? String(item.name) : '',
      value: item && item.value !== undefined ? String(item.value) : '',
      enabled: !item || item.enabled !== false
    };
  }

  function blankRequest(name) {
    return {
      id: uid('q'),
      name: name || '新请求',
      folderId: '',
      method: 'GET',
      url: '',
      params: [],
      headers: [],
      bodyType: 'none',
      bodyRaw: '',
      bodyContentType: 'application/json',
      bodyForm: [],
      authType: 'none',
      authBearer: '',
      authUser: '',
      authPass: '',
      authApiKeyName: 'X-Api-Key',
      authApiKeyValue: '',
      authApiKeyIn: 'header',
      authJwtSecret: '',
      authJwtPayload: '{\n  "sub": "user-1"\n}',
      authJwtAlg: 'HS256',
      authJwtExpires: 5,
      authAwsAccessKey: '',
      authAwsSecretKey: '',
      authAwsRegion: 'us-east-1',
      authAwsService: 's3',
      authAwsSessionToken: '',
      preRequestScript: '',
      testsScript: '',
      updatedAt: Date.now()
    };
  }

  function blankFolder(name) {
    return {
      id: uid('f'),
      name: name || '新文件夹',
      collapsed: false
    };
  }

  function normalizeFolder(source) {
    var item = source && typeof source === 'object' ? source : {};
    return {
      id: item.id || uid('f'),
      name: typeof item.name === 'string' && item.name.trim() ? item.name : '未命名文件夹',
      collapsed: !!item.collapsed
    };
  }

  function normalizeRequest(source) {
    var item = source && typeof source === 'object' ? source : {};
    var base = blankRequest(item.name || '未命名请求');
    base.id = item.id || base.id;
    base.folderId = typeof item.folderId === 'string' ? item.folderId : '';
    base.method = METHODS.indexOf(String(item.method || '').toUpperCase()) >= 0 ? String(item.method).toUpperCase() : 'GET';
    base.url = typeof item.url === 'string' ? item.url : '';
    base.params = Array.isArray(item.params) ? item.params.map(kvRow) : [];
    base.headers = Array.isArray(item.headers) ? item.headers.map(kvRow) : [];
    base.bodyType = BODY_TYPES.some(function (t) { return t.value === item.bodyType; }) ? item.bodyType : 'none';
    base.bodyRaw = typeof item.bodyRaw === 'string' ? item.bodyRaw : '';
    base.bodyContentType = typeof item.bodyContentType === 'string' && item.bodyContentType ? item.bodyContentType : 'application/json';
    base.bodyForm = Array.isArray(item.bodyForm) ? item.bodyForm.map(kvRow) : [];
    base.authType = AUTH_TYPES.some(function (t) { return t.value === item.authType; }) ? item.authType : 'none';
    base.authBearer = typeof item.authBearer === 'string' ? item.authBearer : '';
    base.authUser = typeof item.authUser === 'string' ? item.authUser : '';
    base.authPass = typeof item.authPass === 'string' ? item.authPass : '';
    base.authApiKeyName = typeof item.authApiKeyName === 'string' && item.authApiKeyName ? item.authApiKeyName : 'X-Api-Key';
    base.authApiKeyValue = typeof item.authApiKeyValue === 'string' ? item.authApiKeyValue : '';
    base.authApiKeyIn = item.authApiKeyIn === 'query' ? 'query' : 'header';
    base.authJwtSecret = typeof item.authJwtSecret === 'string' ? item.authJwtSecret : '';
    base.authJwtPayload = typeof item.authJwtPayload === 'string' && item.authJwtPayload ? item.authJwtPayload : base.authJwtPayload;
    base.authJwtAlg = item.authJwtAlg === 'none' ? 'none' : 'HS256';
    base.authJwtExpires = Number(item.authJwtExpires) >= 0 ? Number(item.authJwtExpires) : 5;
    base.authAwsAccessKey = typeof item.authAwsAccessKey === 'string' ? item.authAwsAccessKey : '';
    base.authAwsSecretKey = typeof item.authAwsSecretKey === 'string' ? item.authAwsSecretKey : '';
    base.authAwsRegion = typeof item.authAwsRegion === 'string' && item.authAwsRegion ? item.authAwsRegion : 'us-east-1';
    base.authAwsService = typeof item.authAwsService === 'string' && item.authAwsService ? item.authAwsService : 's3';
    base.authAwsSessionToken = typeof item.authAwsSessionToken === 'string' ? item.authAwsSessionToken : '';
    base.preRequestScript = typeof item.preRequestScript === 'string' ? item.preRequestScript : '';
    base.testsScript = typeof item.testsScript === 'string' ? item.testsScript : '';
    base.updatedAt = Number(item.updatedAt) || 0;
    return base;
  }

  /* ---------------- 环境变量替换 ---------------- */

  function collectVariables(workspace, envName) {
    var vars = {};
    var globals = workspace.globals || {};
    Object.keys(globals).forEach(function (key) { vars[key] = String(globals[key]); });
    var env = (workspace.environments || {})[envName] || {};
    Object.keys(env).forEach(function (key) { vars[key] = String(env[key]); });
    return vars;
  }

  function substitute(text, vars) {
    if (!text) return '';
    return String(text).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, function (whole, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : whole;
    });
  }

  /* ---------------- 请求组装 ---------------- */

  function buildQuery(url, params, vars) {
    var enabled = (params || []).filter(function (row) {
      return row.enabled && String(row.name).trim();
    });
    if (!enabled.length) return url;

    var query = enabled.map(function (row) {
      return encodeURIComponent(substitute(row.name, vars).trim()) + '=' +
        encodeURIComponent(substitute(row.value, vars));
    }).join('&');

    if (url.indexOf('?') === -1) return url + '?' + query;
    if (/[?&]$/.test(url)) return url + query;
    return url + '&' + query;
  }

  function buildHeaders(request, vars) {
    var headers = {};
    (request.headers || []).forEach(function (row) {
      if (!row.enabled || !String(row.name).trim()) return;
      var name = substitute(row.name, vars).trim();
      if (FORBIDDEN_HEADERS.indexOf(name.toLowerCase()) !== -1) return;
      headers[name] = substitute(row.value, vars);
    });

    if (request.authType === 'bearer' && request.authBearer && !hasHeader(headers, 'authorization')) {
      headers.Authorization = 'Bearer ' + substitute(request.authBearer, vars);
    } else if (request.authType === 'basic' && (request.authUser || request.authPass) && !hasHeader(headers, 'authorization')) {
      var raw = substitute(request.authUser, vars) + ':' + substitute(request.authPass, vars);
      headers.Authorization = 'Basic ' + btoa(unescape(encodeURIComponent(raw)));
    }
    return headers;
  }

  function buildBody(request, vars) {
    if (request.bodyType === 'raw') {
      return { body: substitute(request.bodyRaw, vars), contentType: request.bodyContentType };
    }
    if (request.bodyType === 'urlencoded') {
      var pairs = (request.bodyForm || []).filter(function (row) {
        return row.enabled && String(row.name).trim();
      }).map(function (row) {
        return encodeURIComponent(substitute(row.name, vars).trim()) + '=' +
          encodeURIComponent(substitute(row.value, vars));
      });
      return { body: pairs.join('&'), contentType: 'application/x-www-form-urlencoded' };
    }
    if (request.bodyType === 'form') {
      return { form: (request.bodyForm || []).filter(function (row) {
        return row.enabled && String(row.name).trim();
      }).map(function (row) {
        return { name: substitute(row.name, vars).trim(), value: substitute(row.value, vars) };
      }), contentType: '' };
    }
    return { body: '', contentType: '' };
  }

  function hasHeader(headers, name) {
    var lower = name.toLowerCase();
    return Object.keys(headers).some(function (key) { return key.toLowerCase() === lower; });
  }

  /* ---------------- 发送 ---------------- */

  function parseResponseBody(text, contentType) {
    var type = String(contentType || '').toLowerCase();
    if (type.indexOf('json') !== -1 || /^\s*[\{\[]/.test(text)) {
      var pretty = prettyJson(text);
      if (pretty) return { kind: 'json', pretty: pretty, raw: text };
    }
    if (type.indexOf('html') !== -1 || /^\s*<!doctype|^\s*<html/i.test(text)) {
      return { kind: 'html', pretty: text, raw: text };
    }
    return { kind: 'text', pretty: text, raw: text };
  }

  function createInstance() {
    /* ---------------- 状态 ---------------- */

    var workspace = {
      version: 1,
      activeId: '',
      requests: [],
      folders: [],
      environments: {},
      globals: {},
      activeEnv: '',
      history: []
    };
    var loaded = false;
    var dirty = false;
    var busy = false;
    var abortController = null;
    var lastResponse = null;
    var serverAvailable = null;   /* null 未知 / true / false */

    /* ---------------- 根节点 ---------------- */

    var root = ui.el('section', 't-page api-client');
    root.appendChild(ui.head({
      icon: 'i-http',
      title: '接口调试',
      desc: 'Postman 风格的接口调试：请求集合、环境变量、历史记录保存到本机 JSON 文件，可经本地代理发送。'
    }));

    /* ============ 工具栏 ============ */

    var toolbar = ui.el('div', 't-toolbar is-split');
    var options = ui.el('div', 't-options');
    var actions = ui.el('div', 't-actions');

    var saveBtn = ui.miniButton('保存', { icon: 'i-save', title: '保存到 data/api-client-workspace.json (Ctrl+S)' });
    var reloadBtn = ui.miniButton('重新载入', { icon: 'i-upload', title: '丢弃未保存改动，从文件重新读取' });
    var exportBtn = ui.miniButton('导出', { icon: 'i-download', title: '下载工作区 JSON' });
    var importBtn = ui.miniButton('导入', { icon: 'i-file', title: '从本地 JSON 文件导入工作区' });
    var importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = 'application/json,.json';
    importInput.hidden = true;

    var proxyBox = ui.checkbox('经本地代理发送', { checked: true });
    proxyBox.label.title = '勾选后请求经 /api/proxy 转发，可绕过浏览器 CORS；需要登录并启动服务';

    var envSelect = ui.el('select', 't-select');
    envSelect.setAttribute('aria-label', '环境');
    var envManageBtn = ui.miniButton('变量', { icon: 'i-braces', title: '管理环境变量与全局变量' });

    options.appendChild(ui.field('环境', envSelect));
    options.appendChild(proxyBox.label);

    actions.appendChild(saveBtn);
    actions.appendChild(reloadBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(importBtn);
    actions.appendChild(importInput);
    actions.appendChild(envManageBtn);

    toolbar.appendChild(options);
    toolbar.appendChild(actions);
    root.appendChild(toolbar);

    /* 保存状态条 */
    var statusBar = ui.el('div', 'api-status');
    root.appendChild(statusBar);

    /* ============ 主体：左集合 + 右请求/响应 ============ */

    var cols = ui.el('div', 't-cols api-cols');

    /* ---- 左栏 ---- */
    var leftCol = ui.el('section', 't-col api-col-side');
    var leftActions = ui.el('div', 't-col-actions');
    var newBtn = ui.miniButton('', { icon: 'i-plus', title: '新建请求' });
    var newFolderBtn = ui.miniButton('', { icon: 'i-folder', title: '新建文件夹' });
    var renameBtn = ui.miniButton('', { icon: 'i-type', title: '重命名当前请求' });
    var dupBtn = ui.miniButton('', { icon: 'i-copy', title: '复制当前请求' });
    var delBtn = ui.miniButton('', { icon: 'i-trash', title: '删除当前请求', danger: true });
    leftActions.appendChild(newFolderBtn);
    leftActions.appendChild(newBtn);
    leftActions.appendChild(renameBtn);
    leftActions.appendChild(dupBtn);
    leftActions.appendChild(delBtn);
    leftCol.appendChild(ui.colHead('请求集合', { actions: [leftActions] }));

    var leftBody = ui.el('div', 't-col-body');
    var listSearch = ui.el('input', 't-input');
    listSearch.type = 'search';
    listSearch.placeholder = '搜索请求名称 / URL';
    listSearch.setAttribute('aria-label', '搜索请求');
    leftBody.appendChild(listSearch);

    /* 拖放排序提示 */
    var dragHint = ui.el('p', 'api-muted api-drag-hint', '提示：拖动请求可移动到文件夹或调整顺序');
    dragHint.hidden = true;
    leftBody.appendChild(dragHint);

    var requestList = ui.el('div', 'api-list');
    leftBody.appendChild(requestList);

    var historyHead = ui.el('div', 'api-subhead');
    historyHead.appendChild(ui.el('span', '', '历史'));
    var clearHistoryBtn = ui.miniButton('清空', { title: '清空历史记录' });
    historyHead.appendChild(clearHistoryBtn);
    leftBody.appendChild(historyHead);

    var historyList = ui.el('div', 'api-history');
    leftBody.appendChild(historyList);

    leftCol.appendChild(leftBody);
    cols.appendChild(leftCol);

    /* ---- 右栏 ---- */
    var rightCol = ui.el('section', 't-col api-col-main');

    var reqHeadActions = ui.el('div', 't-col-actions');
    var nameInput = ui.el('input', 't-input api-name');
    nameInput.type = 'text';
    nameInput.placeholder = '请求名称';
    nameInput.setAttribute('aria-label', '请求名称');
    reqHeadActions.appendChild(nameInput);
    rightCol.appendChild(ui.colHead('请求', { actions: [reqHeadActions] }));

    var rightBody = ui.el('div', 't-col-body api-main-body');

    /* 方法 + URL + 发送 */
    var sendRow = ui.el('div', 'api-send-row');
    var methodSelect = ui.el('select', 't-select api-method');
    methodSelect.setAttribute('aria-label', '请求方法');
    METHODS.forEach(function (method) {
      var option = ui.el('option', '', method);
      option.value = method;
      methodSelect.appendChild(option);
    });
    var urlInput = ui.el('input', 't-input api-url');
    urlInput.type = 'text';
    urlInput.placeholder = 'https://api.example.com/path 或 {{baseUrl}}/path';
    urlInput.spellcheck = false;
    urlInput.setAttribute('aria-label', '请求 URL');
    var sendBtn = ui.el('button', 'btn btn-primary api-send', '发送');
    sendBtn.type = 'button';
    var cancelBtn = ui.el('button', 'btn btn-ghost api-cancel', '取消');
    cancelBtn.type = 'button';
    cancelBtn.hidden = true;

    sendRow.appendChild(methodSelect);
    sendRow.appendChild(urlInput);
    sendRow.appendChild(sendBtn);
    sendRow.appendChild(cancelBtn);
    rightBody.appendChild(sendRow);

    /* 选项卡 */
    var tabsBar = ui.el('div', 'tabs api-tabs');
    var tabDefs = [
      { key: 'params', label: 'Params' },
      { key: 'headers', label: 'Headers' },
      { key: 'body', label: 'Body' },
      { key: 'auth', label: 'Auth' },
      { key: 'scripts', label: '脚本' }
    ];
    var tabButtons = {};
    var panes = {};
    tabDefs.forEach(function (def) {
      var btn = ui.el('button', 'tab', def.label);
      btn.type = 'button';
      btn.setAttribute('data-tab', def.key);
      tabButtons[def.key] = btn;
      tabsBar.appendChild(btn);

      var pane = ui.el('div', 'api-pane');
      pane.setAttribute('data-pane', def.key);
      pane.hidden = true;
      panes[def.key] = pane;
    });
    rightBody.appendChild(tabsBar);

    var paneHost = ui.el('div', 'api-pane-host');
    tabDefs.forEach(function (def) { paneHost.appendChild(panes[def.key]); });
    rightBody.appendChild(paneHost);

    /* Params 面板 */
    var paramsEditor = createKvEditor(panes.params, '参数名', '参数值', function () {
      markDirty();
    });
    panes.params.appendChild(paramsEditor.root);
    /* Headers 面板 */
    var headersEditor = createKvEditor(panes.headers, 'Header 名', 'Header 值', function () {
      markDirty();
    });
    panes.headers.appendChild(headersEditor.root);
    /* Body 面板 */
    var bodyTypeSeg = ui.segmented(BODY_TYPES, {
      value: 'none',
      ariaLabel: 'Body 类型',
      onChange: function (value) { applyBodyType(value); markDirty(); }
    });
    var bodyTop = ui.el('div', 'api-pane-toolbar');
    bodyTop.appendChild(bodyTypeSeg.node);
    var bodyContentType = ui.el('select', 't-select');
    ['application/json', 'text/plain', 'application/xml', 'text/xml', 'application/javascript', 'text/html']
      .forEach(function (type) {
        var option = ui.el('option', '', type);
        option.value = type;
        bodyContentType.appendChild(option);
      });
    bodyContentType.setAttribute('aria-label', 'Body Content-Type');
    bodyTop.appendChild(bodyContentType);
    panes.body.appendChild(bodyTop);

    var bodyRaw = ui.textarea('{"hello":"world"}', { label: '请求体' });
    bodyRaw.classList.add('api-body-raw');
    panes.body.appendChild(bodyRaw);

    var bodyFormEditor = createKvEditor(panes.body, '字段名', '字段值', function () {
      markDirty();
    });
    bodyFormEditor.root.classList.add('api-body-form');
    panes.body.appendChild(bodyFormEditor.root);

    bodyRaw.addEventListener('input', markDirty);
    bodyContentType.addEventListener('change', markDirty);

    /* Auth 面板 */
    var authSeg = ui.segmented(AUTH_TYPES, { value: 'none', ariaLabel: '认证类型' });
    var authTop = ui.el('div', 'api-pane-toolbar');
    authTop.appendChild(authSeg.node);
    panes.auth.appendChild(authTop);

    var bearerWrap = ui.el('div', 't-group');
    bearerWrap.appendChild(ui.el('span', 't-label', 'Token'));
    var bearerInput = ui.el('input', 't-input');
    bearerInput.type = 'text';
    bearerInput.placeholder = '{{token}}';
    bearerInput.setAttribute('aria-label', 'Bearer token');
    bearerWrap.appendChild(bearerInput);
    panes.auth.appendChild(bearerWrap);

    var basicWrap = ui.el('div', 'api-basic');
    var userGroup = ui.el('div', 't-group');
    userGroup.appendChild(ui.el('span', 't-label', '用户名'));
    var userInput = ui.el('input', 't-input');
    userInput.type = 'text';
    userInput.setAttribute('aria-label', 'Basic 用户名');
    userGroup.appendChild(userInput);
    var passGroup = ui.el('div', 't-group');
    passGroup.appendChild(ui.el('span', 't-label', '密码'));
    var passInput = ui.el('input', 't-input');
    passInput.type = 'password';
    passInput.setAttribute('aria-label', 'Basic 密码');
    passGroup.appendChild(passInput);
    basicWrap.appendChild(userGroup);
    basicWrap.appendChild(passGroup);
    panes.auth.appendChild(basicWrap);

    /* ---- API Key ---- */
    var apiKeyWrap = ui.el('div', 'api-auth-block');
    var apiKeyRow = ui.el('div', 'api-basic');
    var apiKeyNameGroup = ui.el('div', 't-group');
    apiKeyNameGroup.appendChild(ui.el('span', 't-label', 'Key 名称'));
    var apiKeyNameInput = ui.el('input', 't-input');
    apiKeyNameInput.type = 'text';
    apiKeyNameInput.placeholder = 'X-Api-Key';
    apiKeyNameInput.setAttribute('aria-label', 'API Key 名称');
    apiKeyNameGroup.appendChild(apiKeyNameInput);
    var apiKeyValueGroup = ui.el('div', 't-group');
    apiKeyValueGroup.appendChild(ui.el('span', 't-label', 'Key 值'));
    var apiKeyValueInput = ui.el('input', 't-input');
    apiKeyValueInput.type = 'text';
    apiKeyValueInput.placeholder = '{{apiKey}}';
    apiKeyValueInput.setAttribute('aria-label', 'API Key 值');
    apiKeyValueGroup.appendChild(apiKeyValueInput);
    apiKeyRow.appendChild(apiKeyNameGroup);
    apiKeyRow.appendChild(apiKeyValueGroup);
    apiKeyWrap.appendChild(apiKeyRow);

    var apiKeyInSeg = ui.segmented([
      { value: 'header', label: '放在 Header' },
      { value: 'query', label: '放在 Query' }
    ], { value: 'header', ariaLabel: 'API Key 位置' });
    apiKeyWrap.appendChild(apiKeyInSeg.node);
    panes.auth.appendChild(apiKeyWrap);

    /* ---- JWT ---- */
    var jwtWrap = ui.el('div', 'api-auth-block');
    var jwtRow = ui.el('div', 'api-basic');
    var jwtSecretGroup = ui.el('div', 't-group');
    jwtSecretGroup.appendChild(ui.el('span', 't-label', '密钥'));
    var jwtSecretInput = ui.el('input', 't-input');
    jwtSecretInput.type = 'password';
    jwtSecretInput.placeholder = '{{jwtSecret}}';
    jwtSecretInput.setAttribute('aria-label', 'JWT 密钥');
    jwtSecretGroup.appendChild(jwtSecretInput);
    var jwtExpireGroup = ui.el('div', 't-group');
    jwtExpireGroup.appendChild(ui.el('span', 't-label', '有效期（分钟，0 不加 exp）'));
    var jwtExpireInput = ui.el('input', 't-input');
    jwtExpireInput.type = 'number';
    jwtExpireInput.min = '0';
    jwtExpireInput.value = '5';
    jwtExpireInput.setAttribute('aria-label', 'JWT 有效期');
    jwtExpireGroup.appendChild(jwtExpireInput);
    jwtRow.appendChild(jwtSecretGroup);
    jwtRow.appendChild(jwtExpireGroup);
    jwtWrap.appendChild(jwtRow);

    var jwtPayloadLabel = ui.el('span', 't-label', 'Payload（JSON）');
    jwtWrap.appendChild(jwtPayloadLabel);
    var jwtPayloadInput = ui.textarea('{\n  "sub": "user-1"\n}', { label: 'JWT payload' });
    jwtPayloadInput.classList.add('api-body-raw');
    jwtWrap.appendChild(jwtPayloadInput);
    panes.auth.appendChild(jwtWrap);

    /* ---- AWS SigV4 ---- */
    var awsWrap = ui.el('div', 'api-auth-block');
    var awsRow1 = ui.el('div', 'api-basic');
    var awsKeyGroup = ui.el('div', 't-group');
    awsKeyGroup.appendChild(ui.el('span', 't-label', 'Access Key'));
    var awsKeyInput = ui.el('input', 't-input');
    awsKeyInput.type = 'text';
    awsKeyInput.placeholder = '{{awsAccessKey}}';
    awsKeyInput.setAttribute('aria-label', 'AWS Access Key');
    awsKeyGroup.appendChild(awsKeyInput);
    var awsSecretGroup = ui.el('div', 't-group');
    awsSecretGroup.appendChild(ui.el('span', 't-label', 'Secret Key'));
    var awsSecretInput = ui.el('input', 't-input');
    awsSecretInput.type = 'password';
    awsSecretInput.placeholder = '{{awsSecretKey}}';
    awsSecretInput.setAttribute('aria-label', 'AWS Secret Key');
    awsSecretGroup.appendChild(awsSecretInput);
    awsRow1.appendChild(awsKeyGroup);
    awsRow1.appendChild(awsSecretGroup);
    awsWrap.appendChild(awsRow1);

    var awsRow2 = ui.el('div', 'api-basic');
    var awsRegionGroup = ui.el('div', 't-group');
    awsRegionGroup.appendChild(ui.el('span', 't-label', 'Region'));
    var awsRegionInput = ui.el('input', 't-input');
    awsRegionInput.type = 'text';
    awsRegionInput.placeholder = 'us-east-1';
    awsRegionInput.setAttribute('aria-label', 'AWS Region');
    awsRegionGroup.appendChild(awsRegionInput);
    var awsServiceGroup = ui.el('div', 't-group');
    awsServiceGroup.appendChild(ui.el('span', 't-label', 'Service'));
    var awsServiceInput = ui.el('input', 't-input');
    awsServiceInput.type = 'text';
    awsServiceInput.placeholder = 's3';
    awsServiceInput.setAttribute('aria-label', 'AWS Service');
    awsServiceGroup.appendChild(awsServiceInput);
    awsRow2.appendChild(awsRegionGroup);
    awsRow2.appendChild(awsServiceGroup);
    awsWrap.appendChild(awsRow2);

    var awsTokenGroup = ui.el('div', 't-group');
    awsTokenGroup.appendChild(ui.el('span', 't-label', 'Session Token（可选，STS 临时凭据）'));
    var awsTokenInput = ui.el('input', 't-input');
    awsTokenInput.type = 'text';
    awsTokenInput.setAttribute('aria-label', 'AWS Session Token');
    awsTokenGroup.appendChild(awsTokenInput);
    awsWrap.appendChild(awsTokenGroup);
    panes.auth.appendChild(awsWrap);

    bearerInput.addEventListener('input', markDirty);
    userInput.addEventListener('input', markDirty);
    passInput.addEventListener('input', markDirty);
    authSeg.node.addEventListener('change', function () { applyAuthType(authSeg.value); markDirty(); });

    /* 新增认证字段的输入监听 */
    [
      apiKeyNameInput, apiKeyValueInput, jwtSecretInput, jwtExpireInput,
      jwtPayloadInput, awsKeyInput, awsSecretInput, awsRegionInput,
      awsServiceInput, awsTokenInput
    ].forEach(function (input) {
      input.addEventListener('input', markDirty);
    });
    apiKeyInSeg.node.addEventListener('change', markDirty);

    /* ---- 脚本面板 ---- */
    var scriptBar = ui.el('div', 'api-pane-toolbar');
    var scriptHint = ui.el('p', 'api-muted', '服务端 vm 沙箱执行，可用 pm.* 与 CryptoJS，超时 2 秒');
    scriptBar.appendChild(scriptHint);
    var scriptInsertBtn = ui.miniButton('插入示例', { icon: 'i-plus', title: '插入一段常用示例脚本' });
    scriptBar.appendChild(scriptInsertBtn);
    panes.scripts.appendChild(scriptBar);

    var scriptSeg = ui.segmented([
      { value: 'pre', label: 'Pre-request' },
      { value: 'tests', label: 'Tests' }
    ], { value: 'pre', ariaLabel: '脚本类型' });
    var scriptSegBar = ui.el('div', 'api-pane-toolbar');
    scriptSegBar.appendChild(scriptSeg.node);
    panes.scripts.appendChild(scriptSegBar);

    var preScriptInput = ui.textarea(
      '// 请求发送前执行，例如：\n// pm.variables.set("ts", String(Date.now()));\n// pm.request.headers.add({ key: "X-Timestamp", value: "{{ts}}" });',
      { label: 'Pre-request 脚本' }
    );
    preScriptInput.classList.add('api-script-editor');
    panes.scripts.appendChild(preScriptInput);

    var testsScriptInput = ui.textarea(
      '// 响应返回后执行，例如：\n// pm.test("状态 200", () => pm.response.to.have.status(200));\n// pm.environment.set("token", pm.response.json().data.token);',
      { label: 'Tests 脚本' }
    );
    testsScriptInput.classList.add('api-script-editor');
    testsScriptInput.hidden = true;
    panes.scripts.appendChild(testsScriptInput);

    preScriptInput.addEventListener('input', markDirty);
    testsScriptInput.addEventListener('input', markDirty);

    scriptSeg.node.addEventListener('change', function () {
      var isPre = scriptSeg.value === 'pre';
      preScriptInput.hidden = !isPre;
      testsScriptInput.hidden = isPre;
    });

    scriptInsertBtn.addEventListener('click', function () {
      var isPre = scriptSeg.value === 'pre';
      var target = isPre ? preScriptInput : testsScriptInput;
      if (target.value.trim()) { ui.toast('当前脚本不是空的，先清空再插入示例'); return; }
      target.value = isPre
        ? '// 动态时间戳 + 签名示例\nvar ts = String(Date.now());\npm.variables.set("ts", ts);\npm.request.headers.add({ key: "X-Timestamp", value: ts });\n\n// CryptoJS 计算签名\nvar sign = CryptoJS.MD5("secret" + ts).toString();\npm.variables.set("sign", sign);'
        : '// 断言 + 提取变量示例\npm.test("状态码 2xx", function () {\n  pm.expect(pm.response.code).to.be.above(199);\n  pm.expect(pm.response.code).to.be.below(300);\n});\n\npm.test("响应耗时低于 2 秒", function () {\n  pm.expect(pm.response.responseTime).to.be.below(2000);\n});\n\n// 把响应中的 token 写入环境变量，供后续请求使用\n// pm.environment.set("token", pm.response.json().data.token);';
      markDirty();
    });

    /* 响应区 */
    var respBar = ui.el('div', 'api-resp-bar');
    var respStatus = ui.el('span', 'badge api-resp-status', '未发送');
    var respMeta = ui.el('span', 'api-resp-meta', '');
    var respCopy = ui.miniButton('复制响应', { icon: 'i-copy' });
    respBar.appendChild(respStatus);
    respBar.appendChild(respMeta);
    respBar.appendChild(respCopy);
    rightBody.appendChild(respBar);

    var respTabs = ui.el('div', 'tabs api-resp-tabs');
    var respTabDefs = [
      { key: 'pretty', label: 'Pretty' },
      { key: 'raw', label: 'Raw' },
      { key: 'preview', label: 'Preview' },
      { key: 'rheaders', label: 'Headers' },
      { key: 'tests', label: 'Tests' }
    ];
    var respTabButtons = {};
    var respPanes = {};
    respTabDefs.forEach(function (def) {
      var btn = ui.el('button', 'tab', def.label);
      btn.type = 'button';
      respTabButtons[def.key] = btn;
      respTabs.appendChild(btn);
      var pane = ui.el('div', 'api-resp-pane');
      pane.hidden = true;
      respPanes[def.key] = pane;
    });
    rightBody.appendChild(respTabs);

    var respHost = ui.el('div', 'api-resp-host');
    respTabDefs.forEach(function (def) { respHost.appendChild(respPanes[def.key]); });

    var respCode = ui.el('pre', 'api-resp-code');
    respPanes.pretty.appendChild(respCode);
    var respRaw = ui.el('textarea', 't-textarea api-resp-textarea');
    respRaw.readOnly = true;
    respRaw.setAttribute('aria-label', '原始响应');
    respPanes.raw.appendChild(respRaw);
    var respFrame = document.createElement('iframe');
    respFrame.className = 'api-resp-frame';
    /* 关键：sandbox 去掉 allow-scripts，响应里的脚本不会执行 */
    respFrame.setAttribute('sandbox', '');
    respFrame.setAttribute('title', '响应预览');
    respPanes.preview.appendChild(respFrame);
    var respHeadersBox = ui.el('div', 't-rows api-resp-headers');
    respPanes.rheaders.appendChild(respHeadersBox);

    var testsBox = ui.el('div', 'api-tests');
    respPanes.tests.appendChild(testsBox);

    rightBody.appendChild(respHost);
    rightCol.appendChild(rightBody);
    cols.appendChild(rightCol);
    root.appendChild(cols);

    /* 变量管理弹层 */
    var varModal = buildVarModal();
    root.appendChild(varModal.root);

    /* ============ 交互逻辑 ============ */

    function markDirty() {
      dirty = true;
      updateStatus();
    }

    function updateStatus(message, kind) {
      statusBar.textContent = '';
      statusBar.className = 'api-status' + (kind ? ' is-' + kind : '');

      if (message) {
        statusBar.appendChild(ui.el('span', '', message));
        return;
      }
      if (serverAvailable === false) {
        statusBar.appendChild(ui.icon('i-alert'));
        statusBar.appendChild(ui.el('span', '', '未连接本地服务：保存需 npm start。可直接用「导出 / 导入」管理数据。'));
        statusBar.classList.add('is-warn');
        return;
      }
      statusBar.appendChild(ui.el('span', '', dirty ? '有未保存的改动' : '已保存到 data/api-client-workspace.json'));
      if (dirty) statusBar.classList.add('is-warn');
    }

    function currentRequest() {
      return workspace.requests.filter(function (item) { return item.id === workspace.activeId; })[0] || null;
    }

    function ensureActive() {
      if (currentRequest()) return currentRequest();
      if (!workspace.requests.length) workspace.requests.push(blankRequest('新请求'));
      workspace.activeId = workspace.requests[0].id;
      return workspace.requests[0];
    }

    function touchRequest(request) {
      request.updatedAt = Date.now();
      markDirty();
      renderRequestList();
    }

    /* ---- 表单 <-> 数据模型 ---- */

    function applyBodyType(value) {
      bodyRaw.hidden = value !== 'raw';
      bodyContentType.hidden = value !== 'raw';
      bodyFormEditor.root.hidden = value !== 'form' && value !== 'urlencoded';
    }

    function applyAuthType(value) {
      bearerWrap.hidden = value !== 'bearer';
      basicWrap.hidden = value !== 'basic';
      apiKeyWrap.hidden = value !== 'apikey';
      jwtWrap.hidden = value !== 'jwt';
      awsWrap.hidden = value !== 'awsv4';
    }

    function fillForm(request) {
      nameInput.value = request.name;
      methodSelect.value = request.method;
      urlInput.value = request.url;
      paramsEditor.setRows(request.params);
      headersEditor.setRows(request.headers);
      bodyTypeSeg.set(request.bodyType, true);
      bodyRaw.value = request.bodyRaw;
      bodyContentType.value = request.bodyContentType;
      bodyFormEditor.setRows(request.bodyForm);
      authSeg.set(request.authType, true);
      bearerInput.value = request.authBearer;
      userInput.value = request.authUser;
      passInput.value = request.authPass;
      apiKeyNameInput.value = request.authApiKeyName;
      apiKeyValueInput.value = request.authApiKeyValue;
      apiKeyInSeg.set(request.authApiKeyIn, true);
      jwtSecretInput.value = request.authJwtSecret;
      jwtPayloadInput.value = request.authJwtPayload;
      jwtExpireInput.value = request.authJwtExpires;
      awsKeyInput.value = request.authAwsAccessKey;
      awsSecretInput.value = request.authAwsSecretKey;
      awsRegionInput.value = request.authAwsRegion;
      awsServiceInput.value = request.authAwsService;
      awsTokenInput.value = request.authAwsSessionToken;
      preScriptInput.value = request.preRequestScript || '';
      testsScriptInput.value = request.testsScript || '';
      applyBodyType(request.bodyType);
      applyAuthType(request.authType);
      renderScriptResults(null);
    }

    function readForm(request) {
      request.name = nameInput.value.trim() || '未命名请求';
      request.method = methodSelect.value;
      request.url = urlInput.value;
      request.params = paramsEditor.getRows();
      request.headers = headersEditor.getRows();
      request.bodyType = bodyTypeSeg.value;
      request.bodyRaw = bodyRaw.value;
      request.bodyContentType = bodyContentType.value;
      request.bodyForm = bodyFormEditor.getRows();
      request.authType = authSeg.value;
      request.authBearer = bearerInput.value;
      request.authUser = userInput.value;
      request.authPass = passInput.value;
      request.authApiKeyName = apiKeyNameInput.value;
      request.authApiKeyValue = apiKeyValueInput.value;
      request.authApiKeyIn = apiKeyInSeg.value;
      request.authJwtSecret = jwtSecretInput.value;
      request.authJwtPayload = jwtPayloadInput.value;
      request.authJwtExpires = Number(jwtExpireInput.value) || 0;
      request.authAwsAccessKey = awsKeyInput.value;
      request.authAwsSecretKey = awsSecretInput.value;
      request.authAwsRegion = awsRegionInput.value;
      request.authAwsService = awsServiceInput.value;
      request.authAwsSessionToken = awsTokenInput.value;
      request.preRequestScript = preScriptInput.value;
      request.testsScript = testsScriptInput.value;
    }

    function selectRequest(id) {
      var request = workspace.requests.filter(function (item) { return item.id === id; })[0];
      if (!request) return;
      var previous = currentRequest();
      if (previous && previous.id !== id) readForm(previous);
      workspace.activeId = id;
      fillForm(request);
      renderRequestList();
    }

    /* ---- 渲染 ---- */

    function folderById(id) {
      return workspace.folders.filter(function (item) { return item.id === id; })[0] || null;
    }

    function requestMatches(request, query) {
      if (!query) return true;
      return (request.name + ' ' + request.url + ' ' + request.method).toLowerCase().indexOf(query) !== -1;
    }

    function makeRequestNode(item, container) {
      var btn = ui.el('button', 'api-list-item');
      btn.type = 'button';
      btn.setAttribute('data-id', item.id);
      btn.draggable = true;
      if (item.id === workspace.activeId) btn.classList.add('is-active');

      var top = ui.el('div', 'api-list-top');
      var method = ui.el('span', 'api-method-tag', item.method);
      method.setAttribute('data-method', item.method);
      top.appendChild(method);
      top.appendChild(ui.el('span', 'api-list-name', item.name));
      btn.appendChild(top);
      btn.appendChild(ui.el('div', 'api-list-url', item.url || '(未填写 URL)'));

      btn.addEventListener('click', function () { selectRequest(item.id); });

      btn.addEventListener('dragstart', function (event) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', 'request:' + item.id);
        btn.classList.add('is-dragging');
      });
      btn.addEventListener('dragend', function () { btn.classList.remove('is-dragging'); });

      container.appendChild(btn);
    }

    function makeFolderNode(folder, container, query) {
      var items = workspace.requests.filter(function (item) {
        return item.folderId === folder.id && requestMatches(item, query);
      });

      /* 搜索时自动展开，否则按折叠状态 */
      var open = query ? true : !folder.collapsed;

      var group = ui.el('div', 'api-folder');
      var head = ui.el('button', 'api-folder-head');
      head.type = 'button';
      head.setAttribute('data-folder', folder.id);
      head.draggable = true;

      var caret = ui.el('span', 'api-folder-caret', open ? '▾' : '▸');
      head.appendChild(caret);
      head.appendChild(icon14(open ? 'i-folder-open' : 'i-folder'));
      head.appendChild(ui.el('span', 'api-folder-name', folder.name));
      head.appendChild(ui.el('span', 'api-folder-count', String(items.length)));

      head.addEventListener('click', function () {
        folder.collapsed = !folder.collapsed;
        markDirty();
        renderRequestList();
      });

      head.addEventListener('dragstart', function (event) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', 'folder:' + folder.id);
      });

      /* 拖到文件夹头：把请求移进该文件夹 */
      head.addEventListener('dragover', function (event) {
        event.preventDefault();
        head.classList.add('is-drop');
      });
      head.addEventListener('dragleave', function () { head.classList.remove('is-drop'); });
      head.addEventListener('drop', function (event) {
        event.preventDefault();
        event.stopPropagation();
        head.classList.remove('is-drop');
        var payload = String(event.dataTransfer.getData('text/plain') || '');
        if (payload.indexOf('request:') === 0) {
          moveRequestToFolder(payload.slice(8), folder.id);
        } else if (payload.indexOf('folder:') === 0) {
          reorderFolder(payload.slice(7), folder.id);
        }
      });

      group.appendChild(head);

      if (open) {
        var box = ui.el('div', 'api-folder-body');
        items.forEach(function (item) { makeRequestNode(item, box); });
        if (!items.length) {
          box.appendChild(ui.el('p', 'api-muted api-folder-empty', '空文件夹，可把请求拖进来'));
        }
        group.appendChild(box);
      }

      container.appendChild(group);
    }

    function icon14(id) {
      var node = ui.icon(id);
      node.setAttribute('class', 'icon api-folder-icon');
      return node;
    }

    function renderRequestList() {
      var query = listSearch.value.trim().toLowerCase();
      requestList.textContent = '';

      var hasFolders = workspace.folders.length > 0;
      dragHint.hidden = !hasFolders;

      var visibleFolders = workspace.folders.filter(function (folder) {
        if (!query) return true;
        /* 有匹配请求的文件夹才显示，或文件夹名本身匹配 */
        if (folder.name.toLowerCase().indexOf(query) !== -1) return true;
        return workspace.requests.some(function (item) {
          return item.folderId === folder.id && requestMatches(item, query);
        });
      });

      visibleFolders.forEach(function (folder) {
        makeFolderNode(folder, requestList, query);
      });

      /* 未分组的请求 */
      var loose = workspace.requests.filter(function (item) {
        return (!item.folderId || !folderById(item.folderId)) && requestMatches(item, query);
      });

      if (loose.length) {
        if (visibleFolders.length) {
          var looseHead = ui.el('p', 'api-subhead api-loose-head');
          looseHead.appendChild(ui.el('span', '', '未分组'));
          requestList.appendChild(looseHead);
        }
        loose.forEach(function (item) { makeRequestNode(item, requestList); });
      }

      if (!visibleFolders.length && !loose.length) {
        requestList.appendChild(ui.empty(query ? '没有匹配的请求' : '还没有请求，点 + 新建', 'i-http'));
        return;
      }

      /* 拖到列表空白处 = 移出文件夹并放到末尾 */
      requestList.addEventListener('dragover', function (event) {
        if (event.target === requestList) {
          event.preventDefault();
          requestList.classList.add('is-drop');
        }
      });
      requestList.addEventListener('dragleave', function (event) {
        if (event.target === requestList) requestList.classList.remove('is-drop');
      });
      requestList.addEventListener('drop', function (event) {
        if (event.target !== requestList) return;
        event.preventDefault();
        requestList.classList.remove('is-drop');
        var payload = String(event.dataTransfer.getData('text/plain') || '');
        if (payload.indexOf('request:') === 0) moveRequestToFolder(payload.slice(8), '');
      });
    }

    /* ---- 文件夹操作 ---- */

    function moveRequestToFolder(requestId, folderId) {
      var request = workspace.requests.filter(function (item) { return item.id === requestId; })[0];
      if (!request) return;
      if (request.folderId === folderId) return;
      request.folderId = folderId;
      request.updatedAt = Date.now();
      markDirty();
      renderRequestList();
      var target = folderId ? folderById(folderId) : null;
      ui.toast(target ? ('已移动到「' + target.name + '」') : '已移出文件夹');
    }

    function reorderFolder(sourceId, targetId) {
      if (sourceId === targetId) return;
      var list = workspace.folders.slice();
      var from = list.findIndex(function (item) { return item.id === sourceId; });
      var to = list.findIndex(function (item) { return item.id === targetId; });
      if (from < 0 || to < 0) return;
      var moved = list.splice(from, 1)[0];
      list.splice(to, 0, moved);
      workspace.folders = list;
      markDirty();
      renderRequestList();
    }

    function createFolder() {
      var name = window.prompt('文件夹名称', '新文件夹');
      if (name === null) return;
      var trimmed = String(name).trim();
      if (!trimmed) { ui.toast('文件夹名称不能为空'); return; }

      var folder = blankFolder(trimmed);
      workspace.folders.push(folder);

      /* 如果当前有选中请求且未分组，顺手放进去，符合「新建后归类」的直觉 */
      var request = currentRequest();
      if (request && (!request.folderId || !folderById(request.folderId))) {
        readForm(request);
        request.folderId = folder.id;
      }
      markDirty();
      renderRequestList();
      ui.toast('已新建文件夹「' + trimmed + '」');
    }

    function createRequestInFolder(folderId) {
      var request = ensureActive();
      readForm(request);
      var created = blankRequest('请求 ' + (workspace.requests.length + 1));
      created.folderId = folderId || '';
      workspace.requests.push(created);
      workspace.activeId = created.id;
      fillForm(created);
      renderRequestList();
      markDirty();
      nameInput.focus();
      nameInput.select();
    }

    function renameFolder(folder) {
      var name = window.prompt('重命名文件夹', folder.name);
      if (name === null) return;
      var trimmed = String(name).trim();
      if (!trimmed) { ui.toast('文件夹名称不能为空'); return; }
      folder.name = trimmed;
      markDirty();
      renderRequestList();
    }

    function deleteFolder(folder) {
      var count = workspace.requests.filter(function (item) { return item.folderId === folder.id; }).length;
      var message = count
        ? '删除文件夹「' + folder.name + '」？其中的 ' + count + ' 个请求会移到未分组，不会被删除。'
        : '删除文件夹「' + folder.name + '」？';
      if (!window.confirm(message)) return;

      workspace.requests.forEach(function (item) {
        if (item.folderId === folder.id) item.folderId = '';
      });
      workspace.folders = workspace.folders.filter(function (item) { return item.id !== folder.id; });
      markDirty();
      renderRequestList();
      ui.toast('已删除文件夹');
    }

    /* ---- 右键菜单 ---- */

    var menu = ui.el('div', 'api-menu');
    menu.hidden = true;
    document.body.appendChild(menu);

    function closeMenu() { menu.hidden = true; }

    function openMenu(x, y, items) {
      menu.textContent = '';
      items.forEach(function (item) {
        var btn = ui.el('button', 'api-menu-item' + (item.danger ? ' is-danger' : ''), item.label);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          closeMenu();
          item.run();
        });
        menu.appendChild(btn);
      });

      menu.hidden = false;
      var rect = menu.getBoundingClientRect();
      var left = Math.min(x, window.innerWidth - rect.width - 8);
      var top = Math.min(y, window.innerHeight - rect.height - 8);
      menu.style.left = Math.max(8, left) + 'px';
      menu.style.top = Math.max(8, top) + 'px';
    }

    document.addEventListener('click', function (event) {
      if (!menu.hidden && !menu.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) closeMenu();
    });

    requestList.addEventListener('contextmenu', function (event) {
      var head = event.target && event.target.closest ? event.target.closest('.api-folder-head') : null;
      if (!head) return;
      event.preventDefault();

      var folder = folderById(head.getAttribute('data-folder'));
      if (!folder) return;

      var count = workspace.requests.filter(function (item) { return item.folderId === folder.id; }).length;
      openMenu(event.clientX, event.clientY, [
        { label: '重命名文件夹', run: function () { renameFolder(folder); } },
        { label: '在此新建请求', run: function () { createRequestInFolder(folder.id); } },
        { label: '删除文件夹' + (count ? '（' + count + ' 个请求移到未分组）' : ''), danger: true, run: function () { deleteFolder(folder); } }
      ]);
    });

    function renderHistory() {
      historyList.textContent = '';
      if (!workspace.history.length) {
        historyList.appendChild(ui.el('p', 'api-muted', '还没有请求记录'));
        return;
      }
      workspace.history.forEach(function (entry) {
        var btn = ui.el('button', 'api-history-item');
        btn.type = 'button';
        var top = ui.el('div', 'api-list-top');
        var tag = ui.el('span', 'api-method-tag', entry.method);
        tag.setAttribute('data-method', entry.method);
        top.appendChild(tag);
        var status = ui.el('span', 'api-history-status', String(entry.status || 'ERR'));
        if (entry.ok) status.classList.add('is-ok'); else status.classList.add('is-bad');
        top.appendChild(status);
        top.appendChild(ui.el('span', 'api-muted', entry.duration + ' ms'));
        btn.appendChild(top);
        btn.appendChild(ui.el('div', 'api-list-url', entry.url));
        btn.addEventListener('click', function () {
          urlInput.value = entry.url;
          methodSelect.value = entry.method;
          var request = ensureActive();
          readForm(request);
          markDirty();
        });
        historyList.appendChild(btn);
      });
    }

    function renderEnvSelect() {
      var names = Object.keys(workspace.environments || {});
      envSelect.textContent = '';
      var none = ui.el('option', '', '无环境');
      none.value = '';
      envSelect.appendChild(none);
      names.forEach(function (name) {
        var option = ui.el('option', '', name);
        option.value = name;
        envSelect.appendChild(option);
      });
      envSelect.value = workspace.activeEnv || '';
    }

    function setTab(key) {
      tabDefs.forEach(function (def) {
        var on = def.key === key;
        panes[def.key].hidden = !on;
        tabButtons[def.key].classList.toggle('is-active', on);
      });
    }

    function setRespTab(key) {
      respTabDefs.forEach(function (def) {
        var on = def.key === key;
        respPanes[def.key].hidden = !on;
        respTabButtons[def.key].classList.toggle('is-active', on);
      });
    }

    function renderResponse(result) {
      lastResponse = result;
      respStatus.textContent = String(result.status) + ' ' + (result.statusText || '');
      respStatus.className = 'badge api-resp-status';
      if (result.ok) respStatus.classList.add('is-ok'); else respStatus.classList.add('is-bad');
      respMeta.textContent = result.duration + ' ms · ' + formatBytes(result.size) + (result.viaProxy ? ' · 代理' : ' · 直连');

      var parsed = parseResponseBody(result.body, result.headers['content-type'] || result.headers['Content-Type']);
      respCode.textContent = parsed.pretty;
      respCode.className = 'api-resp-code is-' + parsed.kind;
      respRaw.value = result.body;

      /* iframe 用 srcdoc：sandbox 无 allow-scripts，脚本不执行 */
      var html = result.headers['content-type'] || result.headers['Content-Type'] || '';
      if (/html/i.test(html) || parsed.kind === 'html') {
        respFrame.srcdoc = result.body;
      } else {
        respFrame.srcdoc = '<pre style="white-space:pre-wrap;font:12px/1.6 Consolas,monospace;padding:12px">' +
          ui.escapeHtml(parsed.pretty) + '</pre>';
      }

      respHeadersBox.textContent = '';
      var names = Object.keys(result.headers || {}).sort();
      if (!names.length) {
        respHeadersBox.appendChild(ui.el('p', 'api-muted', '没有可读的响应头'));
      } else {
        names.forEach(function (name) {
          var row = ui.el('div', 't-row');
          row.appendChild(ui.el('div', 't-row-key', name));
          row.appendChild(ui.el('div', 't-row-val', result.headers[name]));
          respHeadersBox.appendChild(row);
        });
      }
    }

    function renderScriptResults(scripts) {
      testsBox.textContent = '';

      var hasPre = scripts && scripts.preRequest;
      var hasTests = scripts && scripts.tests;

      if (!hasPre && !hasTests) {
        testsBox.appendChild(ui.el('p', 'api-muted', '该请求没有 Pre-request 或 Tests 脚本'));
        var tabBtn = respTabButtons.tests;
        if (tabBtn) tabBtn.classList.remove('has-failure');
        return;
      }

      var failures = 0;

      function addBlock(title, info) {
        if (!info) return;
        var block = ui.el('div', 'api-test-block');
        var head = ui.el('div', 'api-test-head');
        head.appendChild(ui.el('span', '', title));

        var state = ui.el('span', 'api-test-state');
        if (!info.ok) {
          state.textContent = '执行失败';
          state.classList.add('is-bad');
        } else {
          var list = info.tests || [];
          var failedCount = list.filter(function (item) { return !item.passed; }).length;
          state.textContent = list.length ? (list.length - failedCount) + '/' + list.length + ' 通过' : '无断言';
          state.classList.add(!list.length ? 'is-idle' : failedCount ? 'is-bad' : 'is-ok');
        }
        head.appendChild(state);
        block.appendChild(head);

        if (!info.ok && info.error) {
          block.appendChild(ui.note(info.error, 'error'));
        }

        (info.tests || []).forEach(function (item) {
          if (!item.passed) failures++;
          var row = ui.el('div', 'api-test-row' + (item.passed ? ' is-ok' : ' is-bad'));
          row.appendChild(ui.icon(item.passed ? 'i-check' : 'i-close'));
          var body = ui.el('div', 'api-test-body');
          body.appendChild(ui.el('div', 'api-test-name', item.name));
          if (item.error) body.appendChild(ui.el('div', 'api-test-error', item.error));
          row.appendChild(body);
          block.appendChild(row);
        });

        if (info.logs && info.logs.length) {
          var logs = ui.el('details', 'api-test-logs');
          logs.appendChild(ui.el('summary', '', 'console 输出（' + info.logs.length + '）'));
          var pre = ui.el('pre', 'api-test-log-body', info.logs.join('\n'));
          logs.appendChild(pre);
          block.appendChild(logs);
        }

        testsBox.appendChild(block);
      }

      addBlock('Pre-request 脚本', hasPre);
      addBlock('Tests 脚本', hasTests);

      var tabBtn = respTabButtons.tests;
      if (tabBtn) tabBtn.classList.toggle('has-failure', failures > 0);
    }

    function renderError(message) {      lastResponse = { ok: false, body: message, headers: {}, status: 0, statusText: '请求失败', duration: 0, size: byteLength(message) };
      respStatus.textContent = '请求失败';
      respStatus.className = 'badge api-resp-status is-bad';
      respMeta.textContent = message;
      respCode.textContent = message;
      respCode.className = 'api-resp-code is-text';
      respRaw.value = message;
      respFrame.srcdoc = '<pre style="white-space:pre-wrap;font:12px/1.6 Consolas,monospace;padding:12px">' + ui.escapeHtml(message) + '</pre>';
      respHeadersBox.textContent = '';
      setRespTab('pretty');
    }

    /* ---- 发送 ---- */

    function pushHistory(entry) {
      workspace.history.unshift(entry);
      workspace.history = workspace.history.slice(0, 50);
      renderHistory();
    }

    function setBusy(value) {
      busy = value;
      sendBtn.disabled = value;
      sendBtn.textContent = value ? '发送中…' : '发送';
      cancelBtn.hidden = !value;
    }

    function send() {
      if (busy) return;
      var request = ensureActive();
      readForm(request);
      var vars = collectVariables(workspace, workspace.activeEnv);

      var baseUrl = substitute(request.url, vars).trim();
      if (!baseUrl) { ui.toast('请先填写 URL'); urlInput.focus(); return; }

      var url = buildQuery(baseUrl, request.params, vars);
      if (!/^https?:\/\//i.test(url)) { ui.toast('URL 需要以 http:// 或 https:// 开头'); return; }

      var headers = buildHeaders(request, vars);
      var bodyInfo = buildBody(request, vars);

      var useProxy = proxyBox.input.checked;
      if (useProxy && bodyInfo.form) {
        /* 直连可以用浏览器 FormData；经代理时改发 urlencoded，避免手写 boundary */
        var formPairs = bodyInfo.form.map(function (pair) {
          return encodeURIComponent(pair.name) + '=' + encodeURIComponent(pair.value);
        }).join('&');
        bodyInfo = { body: formPairs, contentType: 'application/x-www-form-urlencoded' };
      }

      if (bodyInfo.contentType && !hasHeader(headers, 'content-type')) {
        headers['Content-Type'] = bodyInfo.contentType;
      }

      var method = request.method;
      var started = Date.now();

      var serverAuth = ['apikey', 'jwt', 'awsv4'].indexOf(request.authType) !== -1
        ? {
          type: request.authType,
          key: request.authApiKeyName,
          value: request.authApiKeyValue,
          in: request.authApiKeyIn,
          secret: request.authJwtSecret,
          payload: request.authJwtPayload,
          algorithm: request.authJwtAlg,
          expiresIn: request.authJwtExpires,
          accessKey: request.authAwsAccessKey,
          secretKey: request.authAwsSecretKey,
          region: request.authAwsRegion,
          service: request.authAwsService,
          sessionToken: request.authAwsSessionToken
        }
        : null;

      var hasScripts = !!(request.preRequestScript || '').trim() || !!(request.testsScript || '').trim();

      /* 扩展认证与脚本依赖服务端 vm / crypto，只能在代理模式下执行 */
      if ((serverAuth || hasScripts) && !useProxy) {
        ui.toast('API Key / JWT / AWS 认证与脚本需要勾选「经本地代理发送」');
        proxyBox.input.checked = true;
        markDirty();
        useProxy = true;
      }

      setBusy(true);
      setRespTab('pretty');
      abortController = new AbortController();

      var promise;

      if (useProxy) {
        var payload = {
          url: url,
          method: method,
          headers: headers,
          environmentName: workspace.activeEnv || '',
          variables: {
            local: {},
            environment: (workspace.environments || {})[workspace.activeEnv] || {},
            globals: workspace.globals || {}
          }
        };
        if (bodyInfo.form) payload.form = bodyInfo.form;
        else if (bodyInfo.body) payload.body = bodyInfo.body;
        if (serverAuth) payload.auth = serverAuth;
        if ((request.preRequestScript || '').trim()) payload.preRequestScript = request.preRequestScript;
        if ((request.testsScript || '').trim()) payload.testsScript = request.testsScript;

        promise = fetch('/api/proxy', {
          method: 'POST',
          credentials: 'same-origin',
          headers: apiHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
          signal: abortController.signal
        }).then(function (response) {
          return response.json().then(function (data) {
            if (!response.ok || data.error) {
              authExpired(response);
              var failure = new Error(data.error || ('代理返回 ' + response.status));
              failure.scripts = data.scripts || null;
              throw failure;
            }
            return {
              ok: data.status >= 200 && data.status < 400,
              status: data.status,
              statusText: data.statusText,
              headers: data.headers || {},
              body: data.body || '',
              duration: data.duration || (Date.now() - started),
              size: byteLength(data.body || ''),
              viaProxy: true,
              scripts: data.scripts || null,
              variables: data.variables || null
            };
          });
        });
      } else {
        var init = { method: method, headers: headers, signal: abortController.signal };
        if (bodyInfo.form) {
          var form = new FormData();
          bodyInfo.form.forEach(function (pair) { form.append(pair.name, pair.value); });
          init.body = form;
        } else if (bodyInfo.body && method !== 'GET' && method !== 'HEAD') {
          init.body = bodyInfo.body;
        }

        promise = fetch(url, init).then(function (response) {
          return response.text().then(function (text) {
            var responseHeaders = {};
            response.headers.forEach(function (value, key) { responseHeaders[key] = value; });
            return {
              ok: response.ok,
              status: response.status,
              statusText: response.statusText,
              headers: responseHeaders,
              body: text,
              duration: Date.now() - started,
              size: byteLength(text),
              viaProxy: false
            };
          });
        });
      }

      promise.then(function (result) {
        renderResponse(result);
        renderScriptResults(result.scripts);
        pushHistory({
          method: method,
          url: url,
          status: result.status,
          ok: result.ok,
          duration: result.duration,
          size: result.size,
          at: Date.now()
        });
        markDirty();
      }).catch(function (err) {
        if (err && err.name === 'AbortError') {
          renderError('请求已取消');
          return;
        }
        if (err && err.scripts) renderScriptResults(err.scripts);
        var message = err && err.message ? err.message : String(err);
        if (!useProxy && /failed to fetch|networkerror|load failed/i.test(message)) {
          message += '\n\n可能是 CORS 限制或网络不可达。可勾选「经本地代理发送」（需 npm start），或给目标接口配置 CORS。';
        }
        renderError(message);
      }).then(function () {
        abortController = null;
        setBusy(false);
      });
    }

    function cancel() {
      if (abortController) abortController.abort();
    }

    /* ---- 工作区读写 ---- */

    function applyWorkspace(data) {
      var source = data && typeof data === 'object' ? data : {};
      workspace.requests = Array.isArray(source.requests) ? source.requests.map(normalizeRequest) : [];
      workspace.folders = Array.isArray(source.folders) ? source.folders.map(normalizeFolder) : [];
      workspace.environments = source.environments && typeof source.environments === 'object' ? source.environments : {};
      workspace.globals = source.globals && typeof source.globals === 'object' ? source.globals : {};
      workspace.activeEnv = typeof source.activeEnv === 'string' ? source.activeEnv : '';
      workspace.history = Array.isArray(source.history) ? source.history.slice(0, 50) : [];

      /* 丢弃指向不存在文件夹的引用 */
      var folderIds = workspace.folders.map(function (item) { return item.id; });
      workspace.requests.forEach(function (item) {
        if (item.folderId && folderIds.indexOf(item.folderId) === -1) item.folderId = '';
      });

      var wanted = typeof source.activeId === 'string' ? source.activeId : '';
      workspace.activeId = workspace.requests.some(function (item) { return item.id === wanted; })
        ? wanted
        : (workspace.requests[0] ? workspace.requests[0].id : '');

      renderEnvSelect();
      /* 先确保有选中的请求，再渲染列表，避免空工作区首次加载时列表与表单不同步 */
      fillForm(ensureActive());
      renderRequestList();
      renderHistory();
      dirty = false;
    }

    function apiHeaders(extra) {
      var headers = Object.assign({}, extra || {});
      var token = window.Auth && window.Auth.csrfToken;
      if (token) headers['X-CSRF-Token'] = token;
      return headers;
    }

    function authExpired(response) {
      if (response && response.status === 401 && window.Auth) window.Auth.expire();
    }

    function handleApiFailure(err) {
      serverAvailable = false;
      applyWorkspace({ requests: [blankRequest('新请求')], folders: [], environments: {}, globals: {}, history: [] });
      updateStatus();
    }

    function loadWorkspace() {
      updateStatus('正在读取工作区…');
      fetch('/api/workspace', { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
        if (!response.ok) {
          authExpired(response);
          throw new Error('HTTP ' + response.status);
        }
        return response.json();
      }).then(function (data) {
        serverAvailable = true;
        applyWorkspace(data);
        updateStatus();
      }).catch(function () {
        handleApiFailure();
      });
    }

    function saveWorkspace(silent) {
      if (serverAvailable === false) {
        if (!silent) ui.toast('未连接本地服务，请先 npm start；也可用「导出」保存');
        return;
      }
      var request = currentRequest();
      if (request) readForm(request);

      updateStatus('正在保存…');
      fetch('/api/workspace', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: apiHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(workspace)
      }).then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok) {
            authExpired(response);
            throw new Error(data && data.error ? data.error : ('HTTP ' + response.status));
          }
          return data;
        });
      }).then(function () {
        serverAvailable = true;
        dirty = false;
        updateStatus('已保存 · ' + timeLabel(Date.now()));
        if (!silent) ui.toast('已保存到你的工作区');
      }).catch(function (err) {
        serverAvailable = false;
        updateStatus('保存失败：' + (err.message || err), 'error');
        if (!silent) ui.toast('保存失败：' + (err.message || err));
      });
    }

    function exportWorkspace() {
      var request = currentRequest();
      if (request) readForm(request);
      ui.downloadText('api-client-workspace.json', JSON.stringify(workspace, null, 2), 'application/json;charset=utf-8');
      ui.toast('已导出工作区 JSON');
    }

    function importFile(file) {
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result));
          applyWorkspace(data);
          markDirty();
          ui.toast('已导入工作区');
        } catch (err) {
          ui.toast('导入失败：不是合法 JSON');
        }
      };
      reader.onerror = function () { ui.toast('读取文件失败'); };
      reader.readAsText(file);
    }

    /* ---- 变量管理弹层 ---- */

    function buildVarModal() {
      var modal = ui.el('div', 'api-modal');
      modal.hidden = true;
      var card = ui.el('div', 'api-modal-card');

      var headWrap = ui.el('div', 'api-modal-head');
      headWrap.appendChild(ui.el('strong', '', '环境变量 / 全局变量'));
      var closeBtn = ui.miniButton('', { icon: 'i-close', title: '关闭' });
      headWrap.appendChild(closeBtn);
      card.appendChild(headWrap);

      var envRow = ui.el('div', 'api-modal-toolbar');
      var envName = ui.el('input', 't-input');
      envName.type = 'text';
      envName.placeholder = '环境名，如 dev / prod';
      envName.setAttribute('aria-label', '环境名');
      var envAddBtn = ui.miniButton('新建环境', { icon: 'i-plus' });
      var envDelBtn = ui.miniButton('删除环境', { icon: 'i-trash', danger: true });
      envRow.appendChild(envName);
      envRow.appendChild(envAddBtn);
      envRow.appendChild(envDelBtn);
      card.appendChild(envRow);

      var envEditor = createKvEditor(card, '变量名', '变量值', function () {});
      card.appendChild(envEditor.root);
      var globalTitle = ui.el('p', 't-label', '全局变量（所有环境生效，环境中的同名变量优先）');
      card.appendChild(globalTitle);
      var globalEditor = createKvEditor(card, '变量名', '变量值', function () {});
      card.appendChild(globalEditor.root);

      var foot = ui.el('div', 'api-modal-foot');
      var applyBtn = ui.el('button', 'btn btn-primary', '应用并关闭');
      applyBtn.type = 'button';
      foot.appendChild(applyBtn);
      card.appendChild(foot);

      modal.appendChild(card);

      closeBtn.addEventListener('click', function () { modal.hidden = true; });
      modal.addEventListener('click', function (event) {
        if (event.target === modal) modal.hidden = true;
      });

      envAddBtn.addEventListener('click', function () {
        var name = envName.value.trim();
        if (!name) { ui.toast('请输入环境名'); return; }
        if (!workspace.environments[name]) workspace.environments[name] = {};
        workspace.activeEnv = name;
        envName.value = '';
        renderEnvSelect();
        loadEnvIntoEditor();
        markDirty();
      });

      envDelBtn.addEventListener('click', function () {
        var name = workspace.activeEnv;
        if (!name || !workspace.environments[name]) { ui.toast('当前没有可删除的环境'); return; }
        delete workspace.environments[name];
        workspace.activeEnv = '';
        renderEnvSelect();
        loadEnvIntoEditor();
        markDirty();
      });

      function loadEnvIntoEditor() {
        var name = workspace.activeEnv && workspace.environments[workspace.activeEnv] ? workspace.activeEnv : '';
        envName.setAttribute('data-env', name);
        var env = name ? workspace.environments[name] : {};
        envEditor.setRows(Object.keys(env).map(function (key) { return kvRow({ name: key, value: env[key] }); }));
        var globals = workspace.globals || {};
        globalEditor.setRows(Object.keys(globals).map(function (key) { return kvRow({ name: key, value: globals[key] }); }));
      }
      function rowsToObject(rows) {
        var out = {};
        rows.forEach(function (row) {
          var key = String(row.name).trim();
          if (key) out[key] = row.value;
        });
        return out;
      }

      applyBtn.addEventListener('click', function () {
        var envRows = envEditor.getRows();
        var name = workspace.activeEnv;

        if (!name && envRows.length) {
          ui.toast('还没有环境：请先新建一个环境，环境变量才会保存');
          envName.focus();
          return;
        }
        if (name) workspace.environments[name] = rowsToObject(envRows);
        workspace.globals = rowsToObject(globalEditor.getRows());
        modal.hidden = true;
        renderEnvSelect();
        markDirty();
      });

      return {
        root: modal,
        open: function () {
          if (!workspace.activeEnv) {
            var names = Object.keys(workspace.environments);
            if (names.length) workspace.activeEnv = names[0];
          }
          loadEnvIntoEditor();
          renderEnvSelect();
          modal.hidden = false;
        }
      };
    }

    /* ---- 键值对编辑器 ---- */

    function createKvEditor(host, keyPlaceholder, valuePlaceholder, onChange) {
      var wrap = ui.el('div', 'api-kv');
      var rowsBox = ui.el('div', 'api-kv-rows');
      wrap.appendChild(rowsBox);

      var rows = [];

      function emit() { if (typeof onChange === 'function') onChange(); }

      function render() {
        rowsBox.textContent = '';
        rows.forEach(function (row, index) {
          var line = ui.el('div', 'api-kv-row');

          var check = document.createElement('input');
          check.type = 'checkbox';
          check.checked = row.enabled;
          check.className = 'api-kv-check';
          check.title = '启用 / 停用该行';
          check.addEventListener('change', function () { row.enabled = check.checked; emit(); });
          line.appendChild(check);

          var key = ui.el('input', 't-input api-kv-key');
          key.type = 'text';
          key.placeholder = keyPlaceholder;
          key.value = row.name;
          key.spellcheck = false;
          key.addEventListener('input', function () { row.name = key.value; emit(); });
          line.appendChild(key);

          var value = ui.el('input', 't-input api-kv-value');
          value.type = 'text';
          value.placeholder = valuePlaceholder;
          value.value = row.value;
          value.spellcheck = false;
          value.addEventListener('input', function () { row.value = value.value; emit(); });
          line.appendChild(value);

          var remove = ui.miniButton('', { icon: 'i-close', title: '删除该行' });
          remove.addEventListener('click', function () {
            rows.splice(index, 1);
            render();
            emit();
          });
          line.appendChild(remove);

          rowsBox.appendChild(line);
        });
      }

      var addBtn = ui.miniButton('添加一行', { icon: 'i-plus' });
      addBtn.addEventListener('click', function () {
        rows.push(kvRow({}));
        render();
        emit();
      });
      wrap.appendChild(addBtn);

      return {
        root: wrap,
        setRows: function (list) {
          rows = (list || []).map(function (row) { return kvRow(row); });
          if (!rows.length) rows.push(kvRow({}));
          render();
        },
        getRows: function () {
          return rows.filter(function (row) { return String(row.name).trim() || String(row.value).trim(); })
            .map(function (row) {
              return { id: row.id, name: row.name, value: row.value, enabled: row.enabled };
            });
        }
      };
    }

    /* ============ 事件绑定 ============ */

    tabDefs.forEach(function (def) {
      tabButtons[def.key].addEventListener('click', function () { setTab(def.key); });
    });
    respTabDefs.forEach(function (def) {
      respTabButtons[def.key].addEventListener('click', function () { setRespTab(def.key); });
    });

    nameInput.addEventListener('input', function () {
      var request = currentRequest();
      if (request) { request.name = nameInput.value; touchRequest(request); }
    });
    methodSelect.addEventListener('change', function () {
      var request = currentRequest();
      if (request) { request.method = methodSelect.value; touchRequest(request); }
    });
    urlInput.addEventListener('input', function () {
      var request = currentRequest();
      if (request) { request.url = urlInput.value; touchRequest(request); }
    });

    listSearch.addEventListener('input', renderRequestList);

    envSelect.addEventListener('change', function () {
      workspace.activeEnv = envSelect.value;
      markDirty();
    });

    newBtn.addEventListener('click', function () {
      var request = ensureActive();
      readForm(request);
      createRequestInFolder(request.folderId || '');
    });

    newFolderBtn.addEventListener('click', createFolder);

    renameBtn.addEventListener('click', function () {
      var request = currentRequest();
      if (!request) return;
      nameInput.focus();
      nameInput.select();
    });

    dupBtn.addEventListener('click', function () {
      var request = currentRequest();
      if (!request) return;
      readForm(request);
      var copy = normalizeRequest(JSON.parse(JSON.stringify(request)));
      copy.id = uid('q');
      copy.name = request.name + ' 副本';
      copy.folderId = request.folderId || '';
      copy.updatedAt = Date.now();
      workspace.requests.push(copy);
      workspace.activeId = copy.id;
      fillForm(copy);
      renderRequestList();
      markDirty();
    });

    delBtn.addEventListener('click', function () {
      var request = currentRequest();
      if (!request) return;
      workspace.requests = workspace.requests.filter(function (item) { return item.id !== request.id; });
      workspace.activeId = workspace.requests[0] ? workspace.requests[0].id : '';
      fillForm(ensureActive());
      renderRequestList();
      markDirty();
    });

    clearHistoryBtn.addEventListener('click', function () {
      workspace.history = [];
      renderHistory();
      markDirty();
    });

    proxyBox.input.addEventListener('change', markDirty);

    saveBtn.addEventListener('click', function () { saveWorkspace(false); });
    reloadBtn.addEventListener('click', function () {
      if (dirty && !window.confirm('丢弃未保存的改动并重新载入？')) return;
      loadWorkspace();
    });
    exportBtn.addEventListener('click', exportWorkspace);
    importBtn.addEventListener('click', function () { importInput.click(); });
    importInput.addEventListener('change', function () {
      importFile(importInput.files && importInput.files[0]);
      importInput.value = '';
    });
    envManageBtn.addEventListener('click', function () { varModal.open(); });

    sendBtn.addEventListener('click', send);
    cancelBtn.addEventListener('click', cancel);
    respCopy.addEventListener('click', function () {
      if (!lastResponse) { ui.toast('还没有响应'); return; }
      ui.copyText(lastResponse.body).then(function (ok) {
        ui.toast(ok ? '已复制响应' : '复制失败');
      });
    });

    /* Ctrl+Enter 发送、Ctrl+S 保存（仅在本工具可见时生效） */
    root.addEventListener('keydown', function (event) {
      if (!TB.isActive('api-client')) return;
      if (event.isComposing) return;
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        send();
      } else if ((event.ctrlKey || event.metaKey) && (event.key === 's' || event.key === 'S')) {
        event.preventDefault();
        saveWorkspace(false);
      } else if ((event.ctrlKey || event.metaKey) && (event.key === 'f' || event.key === 'F')) {
        event.preventDefault();
        event.stopPropagation();
        urlInput.focus();
        urlInput.select();
      }
    });

    /* ---- 初始化 ---- */

    setTab('params');
    setRespTab('pretty');
    applyBodyType('none');
    applyAuthType('none');
    fillForm(blankRequest('新请求'));
    renderScriptResults(null);
    loadWorkspace();

    return {
      root: root,
      run: function () { send(); },
      find: function () {
        var target = urlInput.offsetParent ? urlInput : nameInput;
        target.focus();
        target.select();
        return true;
      },
      destroy: function () {
        if (abortController) abortController.abort();
      }
    };
  }

  /* ---------------- 注册 ---------------- */

  var instance = null;

  TB.register({
    id: 'api-client',
    group: '开发辅助',
    title: '接口调试',
    desc: 'Postman 风格接口调试：请求集合、环境变量、历史保存到本地 JSON，可经代理发送',
    icon: 'i-http',
    keywords: ['api', 'http', 'postman', 'rest', 'request', '接口', '调试', '请求', '代理', 'collection'],
    shortcuts: [
      { keys: ['Ctrl', 'Enter'], label: '发送' },
      { keys: ['Ctrl', 'S'], label: '保存' },
      { keys: ['Ctrl', 'F'], label: '聚焦 URL' }
    ],
    run: function () { if (instance) instance.run(); },
    find: function () { if (instance) return instance.find(); return false; },
    destroy: function () { if (instance) instance.destroy(); },
    mount: function (host) {
      instance = createInstance();
      host.appendChild(instance.root);
    }
  });
})();
