/* =========================================================
 * 工具：HTTP 状态码 / MIME 类型参考
 * 数据在 http-ref-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'http-ref',
    group: '命令参考',
    title: 'HTTP 状态 / MIME',
    desc: 'HTTP 状态码、请求方法、常用请求响应头与 MIME 类型参考',
    icon: 'i-http',
    keywords: ['http', 'status', 'mime', '状态码', 'header', 'content-type', '404'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-http',
        title: 'HTTP 状态 / MIME 参考',
        desc: 'HTTP 状态码、方法、请求响应头与 MIME 类型参考：支持按关键词搜索。',
        note: '参考内容在本地展示，仅供参考；以实际服务端实现与最新规范为准。',
        searchPlaceholder: '搜索状态码、Header 或 MIME，如 404 / CORS / json…',
        searchAria: '搜索 HTTP 状态码与 MIME 类型',
        data: window.HttpRefData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
