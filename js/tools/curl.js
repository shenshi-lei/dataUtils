/* =========================================================
 * 工具：curl 命令速查
 * 数据在 curl-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'curl',
    group: '命令参考',
    title: 'curl 命令',
    desc: '常用 curl 命令速查：请求方法、请求头、认证、上传下载与调试',
    icon: 'i-curl',
    keywords: ['curl', 'http', 'https', 'api', '请求', 'header', '下载'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-curl',
        title: 'curl 命令速查',
        desc: '常用 curl 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'curl 命令在本地展示，仅供参考；执行前请确认目标地址与凭据。',
        searchPlaceholder: '搜索命令、用途或关键词，如 POST / header / 下载…',
        searchAria: '搜索 curl 命令',
        data: window.CurlData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
