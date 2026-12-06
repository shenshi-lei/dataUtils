/* =========================================================
 * 工具：Vim 快捷键速查
 * 数据在 vim-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'vim',
    group: '命令参考',
    title: 'Vim 快捷键',
    desc: 'Vim 模式切换、移动、编辑、搜索替换、分屏、宏与常用配置速查',
    icon: 'i-vim',
    keywords: ['vim', 'vi', 'neovim', '快捷键', '编辑器', 'normal', 'visual'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-vim',
        title: 'Vim 快捷键速查',
        desc: 'Vim 常用操作参考：支持按关键词搜索，查看按键含义、用法与示例。',
        note: 'Vim 操作在本地展示，仅供参考；不同发行版与插件可能略有差异。',
        searchPlaceholder: '搜索操作、模式或关键词，如 复制 / 替换 / 分屏…',
        searchAria: '搜索 Vim 快捷键',
        data: window.VimData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
