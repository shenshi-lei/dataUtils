/* 零依赖测试：node scripts/pm-runtime.test.js */
'use strict';

var assert = require('assert');
var runtime = require('./pm-runtime.js');

var passed = 0;
var failed = 0;

function test(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(function () {
      passed++;
      console.log('  ok   ' + name);
    }, function (err) {
      failed++;
      console.error('  FAIL ' + name + '\n       ' + (err && err.message ? err.message : err));
    });
}

function basePayload(script, extra) {
  return Object.assign({
    script: script,
    phase: 'prerequest',
    variables: {
      local: {},
      environment: { baseUrl: 'https://api.test', secret: 's3cr3t' },
      globals: { shared: 'G' }
    },
    request: {
      url: 'https://api.test/login',
      method: 'GET',
      headers: { Accept: 'application/json' },
      body: ''
    }
  }, extra || {});
}

async function main() {
  console.log('pm-runtime 测试');

  await test('空脚本直接跳过', async function () {
    var r = await runtime.run({ script: '   ' });
    assert.strictEqual(r.skipped, true);
  });

  await test('pm.environment / pm.variables 读写', async function () {
    var r = await runtime.run(basePayload(
      'pm.environment.set("token", "abc"); pm.variables.set("local1", "x");'
    ));
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.variables.environment.token, 'abc');
    assert.strictEqual(r.variables.local.local1, 'x');
  });

  await test('pm.variables.get 优先级：local > environment > globals', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("env 命中", function(){ pm.expect(pm.variables.get("baseUrl")).to.eql("https://api.test"); });' +
      'pm.test("global 命中", function(){ pm.expect(pm.variables.get("shared")).to.eql("G"); });'
    ));
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.tests.length, 2);
    assert.strictEqual(r.tests.every(function (t) { return t.passed; }), true);
  });

  await test('pm.request.headers.add / upsert / remove', async function () {
    var r = await runtime.run(basePayload(
      'pm.request.headers.add({key:"X-Ts", value:"123"});' +
      'pm.request.headers.add({key:"X-Ts", value:"456"});' +
      'pm.request.headers.upsert({key:"Accept", value:"text/plain"});' +
      'pm.request.headers.remove("Nonexistent");'
    ));
    assert.strictEqual(r.request.headers['X-Ts'], '123, 456');
    assert.strictEqual(r.request.headers.Accept, 'text/plain');
  });

  await test('CryptoJS.MD5 / SHA256 / HmacSHA256 与 node crypto 一致', async function () {
    var crypto = require('crypto');
    var r = await runtime.run(basePayload(
      'pm.environment.set("md5", CryptoJS.MD5("hello").toString());' +
      'pm.environment.set("sha", CryptoJS.SHA256("hello").toString());' +
      'pm.environment.set("hmac", CryptoJS.HmacSHA256("data", "key").toString());' +
      'pm.environment.set("b64", CryptoJS.enc.Base64.stringify(CryptoJS.SHA256("hello")));'
    ));
    assert.strictEqual(r.variables.environment.md5, crypto.createHash('md5').update('hello').digest('hex'));
    assert.strictEqual(r.variables.environment.sha, crypto.createHash('sha256').update('hello').digest('hex'));
    assert.strictEqual(r.variables.environment.hmac, crypto.createHmac('sha256', 'key').update('data').digest('hex'));
  });

  await test('断言失败会被记录且不中断其它断言', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("会失败", function(){ pm.expect(1).to.eql(2); });' +
      'pm.test("会通过", function(){ pm.expect(1).to.eql(1); });'
    ));
    assert.strictEqual(r.tests.length, 2);
    assert.strictEqual(r.tests[0].passed, false);
    assert.strictEqual(r.tests[1].passed, true);
  });

  await test('pm.expect 链式 .not / .to.be.above', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("not eql", function(){ pm.expect(1).to.not.eql(2); });' +
      'pm.test("above", function(){ pm.expect(5).to.be.above(3); });' +
      'pm.test("property", function(){ pm.expect({a:1}).to.have.property("a", 1); });'
    ));
    assert.strictEqual(r.tests.every(function (t) { return t.passed; }), true, JSON.stringify(r.tests));
  });

  await test('响应断言：状态码 / JSON / 头部', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("200", function(){ pm.response.to.have.status(200); });' +
      'pm.test("ok", function(){ pm.response.to.be.ok; });' +
      'pm.test("code=0", function(){ pm.expect(pm.response.json().code).to.eql(0); });' +
      'pm.test("有 header", function(){ pm.response.to.have.header("Content-Type"); });' +
      'pm.test("jsonBody", function(){ pm.response.to.have.jsonBody("/data/id", 7); });',
      {
        phase: 'tests',
        response: {
          status: 200,
          statusText: 'OK',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: 0, data: { id: 7 } }),
          duration: 120
        }
      }
    ));
    assert.strictEqual(r.tests.every(function (t) { return t.passed; }), true, JSON.stringify(r.tests));
  });

  await test('非 JSON 响应调用 json() 抛错而不是崩溃', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("json 抛错", function(){ pm.response.json(); });',
      { phase: 'tests', response: { status: 200, body: 'not json', headers: {} } }
    ));
    assert.strictEqual(r.tests[0].passed, false);
    assert.ok(/JSON/.test(r.tests[0].error));
  });

  await test('死循环被超时中断', async function () {
    var started = Date.now();
    var r = await runtime.run(basePayload('while (true) {}'));
    assert.strictEqual(r.ok, false);
    assert.ok(/超时|timed out/i.test(r.error), r.error);
    assert.ok(Date.now() - started < 6000);
  });

  await test('沙箱内拿不到 require / process', async function () {
    var r = await runtime.run(basePayload(
      'pm.test("无 require", function(){ pm.expect(typeof require).to.eql("undefined"); });' +
      'pm.test("无 process", function(){ pm.expect(typeof process).to.eql("undefined"); });'
    ));
    assert.strictEqual(r.tests.every(function (t) { return t.passed; }), true, JSON.stringify(r.tests));
  });

  await test('console.log 被收集', async function () {
    var r = await runtime.run(basePayload('console.log("hi", {a:1});'));
    assert.strictEqual(r.logs.length, 1);
    assert.ok(/hi/.test(r.logs[0]));
  });

  await test('超长日志被截断', async function () {
    var r = await runtime.run(basePayload('console.log("x".repeat(5000));'));
    assert.ok(r.logs[0].length <= 2000);
  });

  await test('async 脚本正常等待', async function () {
    var r = await runtime.run(basePayload(
      'await Promise.resolve(); pm.environment.set("after", "ok");'
    ));
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.variables.environment.after, 'ok');
  });

  await test('脚本抛错返回 ok:false 与错误信息', async function () {
    var r = await runtime.run(basePayload('throw new Error("boom");'));
    assert.strictEqual(r.ok, false);
    assert.ok(/boom/.test(r.error));
  });

  await test('超长脚本被拒绝', async function () {
    var r = await runtime.run(basePayload('// ' + 'x'.repeat(70000)));
    assert.strictEqual(r.ok, false);
    assert.ok(/64 KB/.test(r.error));
  });

  console.log('\n通过 ' + passed + ' 项，失败 ' + failed + ' 项');
  if (failed) process.exit(1);
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
