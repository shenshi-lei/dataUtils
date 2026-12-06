/* =========================================================
 * 工具：npm 命令速查
 * 数据在 npm-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'npm',
    group: '命令参考',
    title: 'npm 命令',
    desc: '常用 npm / npx 命令速查：安装、脚本、发布、配置与依赖排查',
    icon: 'i-npm',
    keywords: ['npm', 'npx', 'node', 'package.json', '依赖', 'scripts', '前端'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-npm',
        title: 'npm 命令速查',
        desc: '常用 npm / npx 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'npm 命令在本地展示，仅供参考；执行前请确认 Node 与依赖版本。',
        searchPlaceholder: '搜索命令、用途或关键词，如 install / 脚本 / 发布…',
        searchAria: '搜索 npm 命令',
        data: window.NpmData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
