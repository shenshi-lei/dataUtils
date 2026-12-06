/* =========================================================
 * 工具：kubectl 命令速查
 * 数据在 kubectl-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'kubectl',
    group: '命令参考',
    title: 'Kubernetes / kubectl',
    desc: '常用 kubectl 命令速查：资源查看、部署、日志排查、扩缩容与配置',
    icon: 'i-kubernetes',
    keywords: ['kubernetes', 'k8s', 'kubectl', 'pod', 'deploy', '容器', '集群'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-kubernetes',
        title: 'kubectl 命令速查',
        desc: '常用 kubectl 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'kubectl 命令在本地展示，仅供参考；执行前请确认当前上下文与命名空间。',
        searchPlaceholder: '搜索命令、用途或关键词，如 pod / logs / deploy…',
        searchAria: '搜索 kubectl 命令',
        data: window.KubectlData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
