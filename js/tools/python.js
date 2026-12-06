/* =========================================================
 * 工具：Python / pip 命令速查
 * 数据在 python-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'python',
    group: '命令参考',
    title: 'Python / pip',
    desc: '常用 Python 与 pip 命令速查：虚拟环境、依赖管理、运行调试与语法片段',
    icon: 'i-python',
    keywords: ['python', 'pip', 'venv', 'conda', 'pytest', '虚拟环境', '依赖'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-python',
        title: 'Python / pip 速查',
        desc: '常用 Python 与 pip 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: '命令在本地展示，仅供参考；建议在虚拟环境中安装依赖。',
        searchPlaceholder: '搜索命令、用途或关键词，如 venv / install / pytest…',
        searchAria: '搜索 Python 与 pip 命令',
        data: window.PythonData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
