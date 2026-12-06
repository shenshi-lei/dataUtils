/* =========================================================
 * 工具：Makefile 速查
 * 数据在 make-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'make',
    group: '命令参考',
    title: 'Makefile',
    desc: 'make 用法与 Makefile 语法：变量、规则、自动变量、函数与常用片段',
    icon: 'i-make',
    keywords: ['make', 'makefile', '构建', '变量', '规则', 'phony'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-make',
        title: 'Makefile 速查',
        desc: 'make 与 Makefile 常用语法参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'Makefile 语法在本地展示，仅供参考；注意使用 Tab 缩进命令行。',
        searchPlaceholder: '搜索语法、用途或关键词，如 变量 / 规则 / 函数…',
        searchAria: '搜索 Makefile 语法',
        data: window.MakeData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
