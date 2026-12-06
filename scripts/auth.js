/* =========================================================
 * 认证计算（服务端，纯本地，不需要联网）
 * 支持：API Key、JWT Bearer、AWS Signature V4。
 * Bearer / Basic 仍由前端直接拼装，不经过这里。
 * ========================================================= */
'use strict';

var crypto = require('crypto');

/* ---------------- 通用 ---------------- */

function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function hmac(key, data, encoding) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest(encoding);
}

/* ---------------- API Key ---------------- */

/**
 * 把 key 放到 header 或 query 上。
 * 返回 { headers, query } 两段，由调用方合并进请求。
 */
function applyApiKey(auth, ctx) {
  var key = String(auth.key || '');
  var value = String(substituteMaybe(auth.value, ctx) || '');
  if (!key) throw new Error('API Key 需要填写 key 名称');

  if (auth.in === 'query') {
    var query = {};
    query[key] = value;
    return { headers: {}, query: query };
  }

  var headers = {};
  headers[key] = value;
  return { headers: headers, query: {} };
}

function substituteMaybe(value, ctx) {
  if (typeof value !== 'string') return value;
  var vars = (ctx && ctx.vars) || {};
  return value.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, function (whole, name) {
    return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : whole;
  });
}

/* ---------------- JWT ---------------- */

function normalizeSecret(raw) {
  var text = String(raw || '').trim();
  if (!text) throw new Error('JWT 需要填写密钥');
  return text;
}

function signInput(algorithm, signingInput, secret) {
  if (algorithm === 'none') return '';
  if (algorithm.indexOf('HS') === 0) {
    return base64url(crypto.createHmac('sha256', normalizeSecret(secret))
      .update(signingInput, 'utf8').digest());
  }
  throw new Error('暂只支持 HS256 JWT 签名，其他算法请用「JWT 解码 / 签名」工具');
}

/**
 * 生成 JWT。payload 支持模板变量，exp 可自动按分钟生成。
 */
function buildJwt(auth, ctx) {
  var algorithm = String(auth.algorithm || 'HS256').toUpperCase();
  var payloadText = substituteMaybe(String(auth.payload || '{}'), ctx);
  var payload;

  try {
    payload = JSON.parse(payloadText);
  } catch (err) {
    throw new Error('JWT payload 不是合法 JSON：' + err.message);
  }

  var now = Math.floor(Date.now() / 1000);
  if (payload.iat === undefined && auth.addIat !== false) payload.iat = now;

  var expireMinutes = Number(auth.expiresIn);
  if (expireMinutes > 0 && payload.exp === undefined) {
    payload.exp = now + Math.round(expireMinutes * 60);
  }

  var header = { alg: algorithm, typ: 'JWT' };
  if (auth.kid) header.kid = String(auth.kid);

  var signingInput = base64url(JSON.stringify(header)) + '.' + base64url(JSON.stringify(payload));
  var signature = signInput(algorithm, signingInput, auth.secret);
  var token = signature ? signingInput + '.' + signature : signingInput + '.';

  return {
    headers: { Authorization: 'Bearer ' + token },
    query: {},
    token: token
  };
}

/* ---------------- AWS Signature V4 ---------------- */

function amzDate(date) {
  var iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  return { full: iso, short: iso.slice(0, 8) };
}

function canonicalQuery(searchParams) {
  var pairs = [];
  searchParams.forEach(function (value, key) { pairs.push([key, value]); });
  pairs.sort(function (a, b) {
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
  return pairs.map(function (pair) {
    return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]);
  }).join('&');
}

/**
 * 计算 AWS SigV4 签名并返回需要附加的 Authorization 头。
 * 只支持 S3 / 通用 AWS 服务，不支持 STS 临时凭据的会话令牌链式刷新。
 */
function signAwsV4(auth, ctx) {
  var accessKey = String(auth.accessKey || '').trim();
  var secretKey = String(auth.secretKey || '').trim();
  var region = String(auth.region || 'us-east-1').trim();
  var service = String(auth.service || 's3').trim();

  if (!accessKey || !secretKey) throw new Error('AWS SigV4 需要 Access Key 与 Secret Key');

  var method = String((ctx && ctx.method) || 'GET').toUpperCase();
  var url = new URL((ctx && ctx.url) || '');
  var body = (ctx && ctx.body) || '';
  var now = new Date();
  var stamp = amzDate(now);

  var headers = Object.assign({}, (ctx && ctx.headers) || {});
  delete headers.Host;
  delete headers.host;
  headers.Host = url.host;
  headers['X-Amz-Date'] = stamp.full;

  var sessionToken = String(auth.sessionToken || '').trim();
  if (sessionToken) headers['X-Amz-Security-Token'] = substituteMaybe(sessionToken, ctx);

  /* 需要参与签名的头：host、x-amz-*，以及调用方显式声明的头 */
  var extra = String(auth.signedHeaders || '').split(',')
    .map(function (name) { return name.trim().toLowerCase(); })
    .filter(Boolean);

  var signThese = Object.keys(headers).filter(function (name) {
    var lower = name.toLowerCase();
    return lower === 'host' || lower.indexOf('x-amz-') === 0 || extra.indexOf(lower) !== -1;
  });

  var canonicalHeaders = signThese
    .map(function (name) { return { name: name.toLowerCase(), value: String(headers[name]).trim().replace(/\s+/g, ' ') }; })
    .sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });

  var signedHeaderNames = canonicalHeaders.map(function (item) { return item.name; }).join(';');
  var canonicalHeaderBlock = canonicalHeaders.map(function (item) {
    return item.name + ':' + item.value + '\n';
  }).join('');

  var payloadHash = headers['X-Amz-Content-Sha256'] ||
    headers['x-amz-content-sha256'] ||
    sha256Hex(body);

  var canonicalRequest = [
    method,
    url.pathname || '/',
    canonicalQuery(url.searchParams),
    canonicalHeaderBlock,
    signedHeaderNames,
    payloadHash
  ].join('\n');

  var scope = stamp.short + '/' + region + '/' + service + '/aws4_request';
  var stringToSign = [
    'AWS4-HMAC-SHA256',
    stamp.full,
    scope,
    sha256Hex(canonicalRequest)
  ].join('\n');

  var kDate = hmac('AWS4' + secretKey, stamp.short);
  var kRegion = hmac(kDate, region);
  var kService = hmac(kRegion, service);
  var kSigning = hmac(kService, 'aws4_request');
  var signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  headers.Authorization = 'AWS4-HMAC-SHA256 Credential=' + accessKey + '/' + scope +
    ', SignedHeaders=' + signedHeaderNames +
    ', Signature=' + signature;

  return { headers: headers, query: {} };
}

/* ---------------- 分发 ---------------- */

/**
 * @param {object} auth   { type: 'apikey'|'jwt'|'awsv4', ... }
 * @param {object} ctx    { method, url, headers, body, vars }
 * @returns {{headers: object, query: object}}
 */
function apply(auth, ctx) {
  var type = String((auth && auth.type) || '').toLowerCase();
  if (type === 'apikey') return applyApiKey(auth, ctx);
  if (type === 'jwt') return buildJwt(auth, ctx);
  if (type === 'awsv4') return signAwsV4(auth, ctx);
  return { headers: {}, query: {} };
}

module.exports = {
  apply: apply,
  applyApiKey: applyApiKey,
  buildJwt: buildJwt,
  signAwsV4: signAwsV4,
  __test: { canonicalQuery: canonicalQuery, base64url: base64url, amzDate: amzDate }
};
