/* =========================================================
 * 工具：Maven 命令速查
 * 数据在 maven-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'maven',
    group: '命令参考',
    title: 'Maven 命令',
    desc: '常用 Maven 命令速查：生命周期、依赖分析、多模块、发布与调试',
    icon: 'i-maven',
    keywords: ['maven', 'mvn', 'java', 'pom', '构建', '依赖', 'jar'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-maven',
        title: 'Maven 命令速查',
        desc: '常用 Maven 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Maven 命令在本地展示，仅供参考；执行前请确认 JDK 与 pom 配置。',
        searchPlaceholder: '搜索命令、用途或关键词，如 package / 依赖 / 发布…',
        searchAria: '搜索 Maven 命令',
        data: window.MavenData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
