/* =========================================================
 * 工具：云 CLI（AWS / GCP / Azure）命令速查
 * 数据在 cloud-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'cloud',
    group: '命令参考',
    title: '云 CLI',
    desc: 'AWS / GCP / Azure 常用 CLI 命令速查：认证、存储、计算与权限',
    icon: 'i-cloud',
    keywords: ['aws', 'gcloud', 'azure', 'az', '云', 'cli', 's3', 'gcs', 'blob'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-cloud',
        title: '云 CLI 速查',
        desc: 'AWS / GCP / Azure 常用 CLI 命令参考：支持按关键词搜索，查看含义、用法与示例。',
        note: '云命令在本地展示，仅供参考；执行写操作前请确认账号、区域与权限。',
        searchPlaceholder: '搜索命令、用途或关键词，如 s3 / 实例 / 登录…',
        searchAria: '搜索云 CLI 命令',
        data: window.CloudData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
