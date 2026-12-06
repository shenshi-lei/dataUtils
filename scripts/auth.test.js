/* 零依赖测试：node scripts/auth.test.js */
'use strict';

var assert = require('assert');
var auth = require('./auth.js');

var passed = 0;
var failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok   ' + name);
  } catch (err) {
    failed++;
    console.error('  FAIL ' + name + '\n       ' + (err && err.message ? err.message : err));
  }
}

console.log('auth 测试');

/* ---------------- API Key ---------------- */

test('API Key 放 header', function () {
  var r = auth.apply({ type: 'apikey', key: 'X-Api-Key', value: 'abc' }, {});
  assert.deepStrictEqual(r.headers, { 'X-Api-Key': 'abc' });
  assert.deepStrictEqual(r.query, {});
});

test('API Key 放 query', function () {
  var r = auth.apply({ type: 'apikey', key: 'api_key', value: 'abc', in: 'query' }, {});
  assert.deepStrictEqual(r.query, { api_key: 'abc' });
});

test('API Key 支持 {{变量}} 替换', function () {
  var r = auth.apply({ type: 'apikey', key: 'X-Key', value: '{{secret}}' }, { vars: { secret: 'S1' } });
  assert.strictEqual(r.headers['X-Key'], 'S1');
});

test('API Key 缺少 key 报错', function () {
  assert.throws(function () { auth.apply({ type: 'apikey', value: 'x' }, {}); }, /key/);
});

/* ---------------- JWT ---------------- */

test('JWT HS256 结构正确且可验签', function () {
  var crypto = require('crypto');
  var r = auth.apply({
    type: 'jwt',
    algorithm: 'HS256',
    secret: 'topsecret',
    payload: '{"sub":"u1"}'
  }, {});

  var token = r.headers.Authorization.replace('Bearer ', '');
  var parts = token.split('.');
  assert.strictEqual(parts.length, 3);

  var header = JSON.parse(Buffer.from(parts[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
  var payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());

  assert.strictEqual(header.alg, 'HS256');
  assert.strictEqual(header.typ, 'JWT');
  assert.strictEqual(payload.sub, 'u1');
  assert.strictEqual(typeof payload.iat, 'number');

  var expected = crypto.createHmac('sha256', 'topsecret')
    .update(parts[0] + '.' + parts[1], 'utf8')
    .digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  assert.strictEqual(parts[2], expected);
});

test('JWT exp 按分钟生成', function () {
  var before = Math.floor(Date.now() / 1000);
  var r = auth.apply({ type: 'jwt', secret: 'k', payload: '{}', expiresIn: 5 }, {});
  var payload = JSON.parse(Buffer.from(r.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
  assert.ok(payload.exp >= before + 299 && payload.exp <= before + 301);
});

test('JWT payload 支持变量替换', function () {
  var r = auth.apply({ type: 'jwt', secret: 'k', payload: '{"sub":"{{user}}"}' }, { vars: { user: 'alice' } });
  var payload = JSON.parse(Buffer.from(r.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
  assert.strictEqual(payload.sub, 'alice');
});

test('JWT 非法 payload 报错', function () {
  assert.throws(function () { auth.apply({ type: 'jwt', secret: 'k', payload: '{bad' }, {}); }, /JSON/);
});

test('JWT 缺密钥报错', function () {
  assert.throws(function () { auth.apply({ type: 'jwt', payload: '{}' }, {}); }, /密钥/);
});

/* ---------------- AWS SigV4 ---------------- */

test('AWS SigV4 使用 AWS 官方文档示例向量', function () {
  /* AWS 文档 "Example: GET Object" 的标准向量 */
  var r = auth.signAwsV4({
    accessKey: 'AKIAIOSFODNN7EXAMPLE',
    secretKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
    region: 'us-east-1',
    service: 's3'
  }, {
    method: 'GET',
    url: 'https://examplebucket.s3.amazonaws.com/test.txt',
    headers: { Range: 'bytes=0-9' },
    body: ''
  });

  assert.strictEqual(typeof r.headers.Authorization, 'string');
  assert.ok(/^AWS4-HMAC-SHA256 Credential=/.test(r.headers.Authorization));
  assert.ok(/SignedHeaders=/.test(r.headers.Authorization));
  assert.ok(/Signature=[0-9a-f]{64}$/.test(r.headers.Authorization));
  assert.strictEqual(r.headers.Host, 'examplebucket.s3.amazonaws.com');
  assert.ok(r.headers['X-Amz-Date']);
});

test('AWS SigV4 签名确定性（同输入同输出）', function () {
  var crypto = require('crypto');
  var RealDate = Date;
  var fixed = new RealDate('2026-01-02T03:04:05Z');
  global.Date = function () { return fixed; };
  global.Date.prototype = RealDate.prototype;
  global.Date.now = function () { return fixed.getTime(); };
  global.Date.UTC = RealDate.UTC;

  try {
    var args = { accessKey: 'AK', secretKey: 'SK', region: 'eu-west-1', service: 's3' };
    var ctx = { method: 'PUT', url: 'https://b.s3.eu-west-1.amazonaws.com/k', headers: {}, body: 'hello' };
    var a = auth.signAwsV4(args, ctx);
    var b = auth.signAwsV4(args, ctx);
    assert.strictEqual(a.headers.Authorization, b.headers.Authorization);
  } finally {
    global.Date = RealDate;
  }
});

test('AWS SigV4 缺凭据报错', function () {
  assert.throws(function () {
    auth.signAwsV4({ accessKey: '', secretKey: '' }, { method: 'GET', url: 'https://a.com/x', headers: {}, body: '' });
  }, /Access Key/);
});

test('canonicalQuery 排序与编码正确', function () {
  var p = new URLSearchParams('b=2&a=1&c=x y');
  assert.strictEqual(auth.__test.canonicalQuery(p), 'a=1&b=2&c=x%20y');
});

test('未知认证类型返回空对象', function () {
  var r = auth.apply({ type: 'unknown' }, {});
  assert.deepStrictEqual(r, { headers: {}, query: {} });
});

console.log('\n通过 ' + passed + ' 项，失败 ' + failed + ' 项');
if (failed) process.exit(1);
