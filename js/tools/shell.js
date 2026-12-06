/* =========================================================
 * 工具：Shell 脚本速查
 * 数据在 shell-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * 兼顾 Bash/Zsh 脚本语法与常用 Shell 命令。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'shell',
    group: '命令参考',
    title: 'Shell 脚本',
    desc: 'Bash / Zsh 脚本语法与常用 Shell 命令速查：变量、条件、循环、函数、重定向等',
    icon: 'i-shell',
    keywords: ['shell', 'bash', 'zsh', '脚本', 'sh', '语法', '变量', '循环', '函数'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-shell',
        title: 'Shell 脚本速查',
        desc: 'Bash / Zsh 脚本语法与常用 Shell 命令参考：支持按关键词搜索，查看含义、用法与示例。',
        note: '脚本语法以 Bash / Zsh 为主；执行前请确认目标 shell 与系统环境。',
        searchPlaceholder: '搜索语法、命令或关键词，如 变量 / 循环 / grep…',
        searchAria: '搜索 Shell 脚本语法与命令',
        data: window.ShellData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
