/* =========================================================
 * 工具：Linux 命令速查
 * 数据在 linux-data.js / linux-ext.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'linux',
    group: '命令参考',
    title: 'Linux 命令',
    desc: '常用 Linux Shell 命令速查：支持搜索并查看含义、用法与示例',
    icon: 'i-terminal',
    keywords: ['linux', 'shell', 'bash', '命令', '终端', 'ls', 'grep'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-terminal',
        title: 'Linux 命令速查',
        desc: '常用 Linux Shell 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: '命令速查内容在本地展示，仅供参考；执行前请确认系统环境。',
        searchPlaceholder: '搜索命令、用途或关键词，如 ls / 权限 / 端口…',
        searchAria: '搜索 Linux 命令',
        data: window.LinuxData || { CATS: [], COMMANDS: [], OPTS: {}, EX: {} }
      });
      host.appendChild(instance.root);
    }
  });
})();
