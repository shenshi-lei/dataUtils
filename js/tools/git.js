/* =========================================================
 * 工具：Git 命令速查
 * 数据在 git-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'git',
    group: '命令参考',
    title: 'Git 命令',
    desc: '常用 Git 命令速查：支持搜索并查看含义、用法与示例',
    icon: 'i-git',
    keywords: ['git', '版本控制', 'commit', 'branch', 'merge', 'rebase'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-git',
        title: 'Git 命令速查',
        desc: '常用 Git 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Git 命令在本地展示，仅供参考；执行前请确认仓库状态和分支。',
        searchPlaceholder: '搜索命令、用途或关键词，如 clone / 回退 / 分支…',
        searchAria: '搜索 Git 命令',
        data: window.GitData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
