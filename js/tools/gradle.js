/* =========================================================
 * 工具：Gradle 命令速查
 * 数据在 gradle-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'gradle',
    group: '命令参考',
    title: 'Gradle 命令',
    desc: '常用 Gradle 命令速查：构建、任务、依赖、多项目、发布与性能优化',
    icon: 'i-gradle',
    keywords: ['gradle', 'gradlew', 'java', 'kotlin', '构建', '依赖', '任务'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-gradle',
        title: 'Gradle 命令速查',
        desc: '常用 Gradle 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Gradle 命令在本地展示，仅供参考；执行前请确认 JDK 与构建脚本。',
        searchPlaceholder: '搜索命令、用途或关键词，如 build / 依赖 / 多模块…',
        searchAria: '搜索 Gradle 命令',
        data: window.GradleData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
