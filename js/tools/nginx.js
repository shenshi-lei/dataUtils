/* =========================================================
 * 工具：Nginx 命令速查
 * 数据在 nginx-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'nginx',
    group: '命令参考',
    title: 'Nginx 命令',
    desc: 'Nginx 启停重载、配置检查、反向代理、负载均衡、缓存与 HTTPS 速查',
    icon: 'i-nginx',
    keywords: ['nginx', '反向代理', '负载均衡', 'https', '配置', 'web'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-nginx',
        title: 'Nginx 命令速查',
        desc: 'Nginx 常用命令与配置参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'Nginx 配置在本地展示，仅供参考；修改后先用 nginx -t 检查。',
        searchPlaceholder: '搜索命令、配置或关键词，如 reload / 代理 / gzip…',
        searchAria: '搜索 Nginx 命令与配置',
        data: window.NginxData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
