/* =========================================================
 * 用户存储：scrypt 密码哈希 + 原子写入，零第三方依赖。
 * 由 server.js 与 scripts/manage-users.js 共用。
 * ========================================================= */
'use strict';

var crypto = require('crypto');
var fs = require('fs');
var path = require('path');

var DATA_DIR = path.join(__dirname, '..', 'data');
var USERS_FILE = path.join(DATA_DIR, 'users.json');
var USERNAME_RE = /^[A-Za-z0-9_.-]{1,32}$/;

function readUsers() {
  try {
    var data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    return Array.isArray(data && data.users) ? data.users : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function writeUsers(users) {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o750 });
  var tmp = USERS_FILE + '.' + process.pid + '.' + Date.now() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ version: 1, users: users }, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, USERS_FILE);
}

function hashPassword(password, saltHex) {
  var salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  var hash = crypto.scryptSync(String(password), salt, 64);
  return { salt: salt.toString('hex'), hash: hash.toString('hex') };
}

function verifyPassword(password, saltHex, hashHex) {
  var expected;
  try {
    expected = Buffer.from(hashHex, 'hex');
  } catch (err) {
    return false;
  }
  if (!expected.length) return false;
  var actual = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function findUser(username) {
  var name = String(username || '');
  var list = readUsers();
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].username === name) return list[i];
  }
  return null;
}

function validUsername(username) {
  return USERNAME_RE.test(String(username || ''));
}

function addUser(username, password) {
  if (!validUsername(username)) throw new Error('用户名只允许字母、数字、点、下划线与连字符，长度 1–32');
  if (findUser(username)) throw new Error('用户已存在：' + username);
  if (!password) throw new Error('密码不能为空');
  var list = readUsers();
  var hashed = hashPassword(password);
  list.push({ username: username, salt: hashed.salt, hash: hashed.hash });
  writeUsers(list);
  return username;
}

function changePassword(username, password) {
  if (!password) throw new Error('密码不能为空');
  var list = readUsers();
  var hashed = hashPassword(password);
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].username === String(username)) {
      list[i].salt = hashed.salt;
      list[i].hash = hashed.hash;
      writeUsers(list);
      return username;
    }
  }
  throw new Error('用户不存在：' + username);
}

function removeUser(username) {
  var list = readUsers();
  var next = list.filter(function (item) { return !item || item.username !== String(username); });
  if (next.length === list.length) throw new Error('用户不存在：' + username);
  writeUsers(next);
  return username;
}

function listUsers() {
  return readUsers().map(function (item) { return item && item.username; }).filter(Boolean);
}

module.exports = {
  USERS_FILE: USERS_FILE,
  validUsername: validUsername,
  findUser: findUser,
  verifyPassword: verifyPassword,
  addUser: addUser,
  changePassword: changePassword,
  removeUser: removeUser,
  listUsers: listUsers
};
