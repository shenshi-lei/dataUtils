/* =========================================================
 * 工具：GitHub Actions 速查
 * 数据在 github-actions-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'github-actions',
    group: '命令参考',
    title: 'GitHub Actions',
    desc: '工作流语法、触发事件、矩阵、缓存产物、权限安全与常用 CI 片段速查',
    icon: 'i-github-actions',
    keywords: ['github actions', 'ci', 'cd', 'workflow', 'yaml', 'pipeline', '矩阵', '缓存'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-github-actions',
        title: 'GitHub Actions 速查',
        desc: 'GitHub Actions 工作流语法与常用片段：支持按关键词搜索，查看含义、用法与示例。',
        note: 'YAML 片段在本地展示，仅供参考；注意权限最小化与 action 版本固定。',
        searchPlaceholder: '搜索语法、事件或关键词，如 matrix / cache / secrets…',
        searchAria: '搜索 GitHub Actions 语法',
        data: window.GithubActionsData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
