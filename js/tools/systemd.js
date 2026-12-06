/* =========================================================
 * 工具：systemd / journalctl 命令速查
 * 数据在 systemd-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'systemd',
    group: '命令参考',
    title: 'systemd / journalctl',
    desc: 'systemd 服务管理、单元文件、定时器与 journalctl 日志查询速查',
    icon: 'i-systemd',
    keywords: ['systemd', 'systemctl', 'journalctl', '服务', '单元', '日志', 'timer'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-systemd',
        title: 'systemd / journalctl 速查',
        desc: 'systemd 与 journalctl 常用命令参考：支持按关键词搜索，查看含义、用法与示例。',
        note: '服务操作通常需要 root 权限；修改单元文件后记得 daemon-reload。',
        searchPlaceholder: '搜索命令、用途或关键词，如 服务 / 日志 / 定时器…',
        searchAria: '搜索 systemd 与 journalctl 命令',
        data: window.SystemdData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
