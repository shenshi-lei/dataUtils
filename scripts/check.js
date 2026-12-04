/* 无依赖自检：语法检查 + 工具清单完整性检查
 * 用法：npm run check   （或 node scripts/check.js）
 */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.resolve(__dirname, '..');
var errors = [];

function walk(dir, out) {
  out = out || [];
  fs.readdirSync(dir).forEach(function (name) {
    if (name === '.git' || name === 'node_modules' || name === '.ego-browser') return;
    var full = path.join(dir, name);
    var stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else out.push(full);
  });
  return out;
}

/* 1. 语法检查所有 JS */
var jsFiles = walk(root).filter(function (file) { return /\.js$/.test(file); });
jsFiles.forEach(function (file) {
  try {
    new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  } catch (err) {
    errors.push(path.relative(root, file) + ': ' + err.message);
  }
});

/* 2. 工具清单完整性 */
var manifestPath = path.join(root, 'js', 'tools-manifest.js');
var manifest = [];
try {
  var sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(manifestPath, 'utf8'), sandbox);
  manifest = sandbox.window.TOOLBOX_MANIFEST || [];
} catch (err) {
  errors.push('js/tools-manifest.js 无法读取: ' + err.message);
}

var ids = Object.create(null);
var manifestFiles = Object.create(null);
manifest.forEach(function (item) {
  if (!item || !item.id) {
    errors.push('清单条目缺少 id');
    return;
  }
  if (ids[item.id]) errors.push('清单 id 重复: ' + item.id);
  ids[item.id] = true;
  ['group', 'title', 'desc', 'file'].forEach(function (key) {
    if (!item[key]) errors.push('清单 ' + item.id + ' 缺少 ' + key);
  });
  [item.file].concat(item.extra || []).forEach(function (file) {
    if (file && !fs.existsSync(path.join(root, file))) {
      errors.push('清单 ' + item.id + ' 引用的文件不存在: ' + file);
    }
  });
  if (item.file) manifestFiles[path.basename(item.file)] = true;
});

/* 3. 所有工具脚本都应出现在清单里（linux-ext 是 linux 的附加数据） */
var toolDir = path.join(root, 'js', 'tools');
if (fs.existsSync(toolDir)) {
  fs.readdirSync(toolDir).filter(function (name) {
    return /\.js$/.test(name);
  }).forEach(function (name) {
    if (name === 'linux-ext.js') return;
    if (!manifestFiles[name]) errors.push('js/tools/' + name + ' 未加入 js/tools-manifest.js');
  });
}

/* 4. js/data 下的数据文件都应被某个工具引用 */
var dataDir = path.join(root, 'js', 'data');
if (fs.existsSync(dataDir)) {
  var referenced = Object.create(null);
  manifest.forEach(function (item) {
    [item.file].concat(item.extra || []).forEach(function (file) {
      if (file) referenced[path.normalize(file)] = true;
    });
  });
  fs.readdirSync(dataDir).filter(function (name) {
    return /\.js$/.test(name);
  }).forEach(function (name) {
    var rel = path.normalize('js/data/' + name);
    if (!referenced[rel]) errors.push('js/data/' + name + ' 未被任何工具的 extra 引用');
  });
}

/* 5. index.html 不应再直接引入工具脚本 */
var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (/<script[^>]+src=["']js\/tools\//.test(html)) {
  errors.push('index.html 仍在直接引入 js/tools/ 脚本，应改为清单按需加载');
}

if (errors.length) {
  console.error('检查失败 (' + errors.length + ')');
  errors.forEach(function (message) { console.error('  - ' + message); });
  process.exit(1);
}

console.log('检查通过：' + jsFiles.length + ' 个 JS 语法正常，工具清单 ' + manifest.length + ' 项完整。');
