/* =========================================================
 * 工具：Helm 命令速查
 * 数据在 helm-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'helm',
    group: '命令参考',
    title: 'Helm 命令',
    desc: 'Helm 仓库、安装升级、回滚、模板渲染与依赖管理速查',
    icon: 'i-helm',
    keywords: ['helm', 'kubernetes', 'chart', 'k8s', '发布', '模板'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-helm',
        title: 'Helm 命令速查',
        desc: 'Helm 常用命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Helm 命令在本地展示，仅供参考；执行前请确认集群上下文与命名空间。',
        searchPlaceholder: '搜索命令、用途或关键词，如 install / 模板 / 仓库…',
        searchAria: '搜索 Helm 命令',
        data: window.HelmData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
