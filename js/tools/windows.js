/* =========================================================
 * 工具：Windows 命令速查
 * 数据在 windows-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'windows',
    group: '命令参考',
    title: 'Windows 命令',
    desc: '常用 Windows（CMD / PowerShell）命令速查：支持搜索并查看含义、用法与示例',
    icon: 'i-windows',
    keywords: ['windows', 'cmd', 'powershell', '命令', 'bat', '终端'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-windows',
        title: 'Windows 命令速查',
        desc: '常用 Windows（CMD / PowerShell）命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: '命令速查内容在本地展示，仅供参考；执行前请确认系统环境。',
        searchPlaceholder: '搜索命令、用途或关键词，如 dir / 端口 / 服务…',
        searchAria: '搜索 Windows 命令',
        data: window.WindowsData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
