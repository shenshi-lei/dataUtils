/* =========================================================
 * 工具：SSH / SCP / rsync 命令速查
 * 数据在 ssh-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'ssh',
    group: '命令参考',
    title: 'SSH / SCP / rsync',
    desc: 'SSH 连接、密钥、端口转发、SCP 与 rsync 传输速查',
    icon: 'i-ssh',
    keywords: ['ssh', 'scp', 'rsync', '密钥', '端口转发', '远程', '免密'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-ssh',
        title: 'SSH / SCP / rsync 速查',
        desc: 'SSH、SCP 与 rsync 常用命令参考：支持按关键词搜索，查看含义、用法与示例。',
        note: '远程操作命令在本地展示，仅供参考；执行前请确认目标主机与权限。',
        searchPlaceholder: '搜索命令、用途或关键词，如 密钥 / 转发 / 同步…',
        searchAria: '搜索 SSH、SCP 与 rsync 命令',
        data: window.SshData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
