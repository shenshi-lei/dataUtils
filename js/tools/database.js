/* =========================================================
 * 工具：MySQL / PostgreSQL 命令速查
 * 数据在 database-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'database',
    group: '命令参考',
    title: 'MySQL / PostgreSQL',
    desc: 'MySQL 与 PostgreSQL 命令行速查：连接、库表、查询、权限、备份与诊断',
    icon: 'i-database',
    keywords: ['mysql', 'postgresql', 'psql', '数据库', 'sql', '备份', '权限'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-database',
        title: 'MySQL / PostgreSQL 速查',
        desc: 'MySQL 与 PostgreSQL 命令行参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: '数据库命令在本地展示，仅供参考；执行写操作前请先备份。',
        searchPlaceholder: '搜索命令、用途或关键词，如 连接 / 索引 / 备份…',
        searchAria: '搜索 MySQL 与 PostgreSQL 命令',
        data: window.DatabaseData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
