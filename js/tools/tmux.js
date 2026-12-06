/* =========================================================
 * 工具：tmux 命令速查
 * 数据在 tmux-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'tmux',
    group: '命令参考',
    title: 'tmux 命令',
    desc: 'tmux 会话、窗口、面板、复制模式与常用配置速查',
    icon: 'i-tmux',
    keywords: ['tmux', '终端', '会话', '分屏', 'session', 'window', 'pane'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-tmux',
        title: 'tmux 命令速查',
        desc: 'tmux 常用命令与快捷键参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'tmux 命令在本地展示，仅供参考；默认前缀键为 Ctrl+b。',
        searchPlaceholder: '搜索命令、用途或关键词，如 会话 / 分屏 / 复制…',
        searchAria: '搜索 tmux 命令',
        data: window.TmuxData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
