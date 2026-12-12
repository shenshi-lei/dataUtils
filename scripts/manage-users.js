/* =========================================================
 * 账号管理 CLI（零依赖）：
 *   node scripts/manage-users.js list
 *   node scripts/manage-users.js add <用户名>        # 交互输入密码
 *   node scripts/manage-users.js passwd <用户名>
 *   node scripts/manage-users.js remove <用户名>
 * 也可用环境变量 PASSWORD 传入密码，避免终端回显。
 * ========================================================= */
'use strict';

var store = require('./user-store.js');

function readHidden(prompt) {
  return new Promise(function (resolve) {
    if (process.env.PASSWORD !== undefined) return resolve(process.env.PASSWORD);
    if (!process.stdin.isTTY) {
      var readline = require('readline');
      var rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(prompt, function (answer) { rl.close(); resolve(answer); });
      return;
    }

    process.stdout.write(prompt);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    var input = '';
    process.stdin.on('data', function (ch) {
      if (ch === '\r' || ch === '\n') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdout.write('\n');
        resolve(input);
      } else if (ch === '\u0003') {
        process.stdout.write('\n');
        process.exit(1);
      } else if (ch === '\u007f' || ch === '\b') {
        input = input.slice(0, -1);
      } else {
        input += ch;
      }
    });
  });
}

function done(message) {
  console.log(message);
}

function fail(err) {
  console.error('失败：' + (err && err.message ? err.message : err));
  process.exitCode = 1;
}

var args = process.argv.slice(2);
var command = args[0];

if (command === 'list') {
  var names = store.listUsers();
  console.log(names.length ? names.join('\n') : '（暂无用户，请先 add）');
} else if (command === 'add' || command === 'passwd') {
  var username = args[1];
  if (!username) fail('缺少用户名');
  else {
    readHidden('密码（不会回显）：').then(function (password) {
      if (command === 'add') done('已添加用户：' + store.addUser(username, password));
      else done('已修改密码：' + store.changePassword(username, password));
    }).catch(fail);
  }
} else if (command === 'remove') {
  var target = args[1];
  if (!target) fail('缺少用户名');
  else {
    try { done('已删除用户：' + store.removeUser(target)); }
    catch (err) { fail(err); }
  }
} else {
  console.log('用法：node scripts/manage-users.js <list|add|passwd|remove> [用户名]');
  console.log('提示：设置 PASSWORD 环境变量可非交互传入密码。');
}
