/* =========================================================
 * 工具：MongoDB 命令速查
 * 数据在 mongodb-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'mongodb',
    group: '命令参考',
    title: 'MongoDB 命令',
    desc: 'MongoDB 连接、CRUD、聚合管道、索引、事务、复制集分片与备份速查',
    icon: 'i-mongodb',
    keywords: ['mongodb', 'mongo', 'mongosh', '集合', '聚合', '索引', '复制集', '分片'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-mongodb',
        title: 'MongoDB 命令速查',
        desc: 'MongoDB 常用命令与 mongosh 操作参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'MongoDB 命令在本地展示，仅供参考；删除与索引操作请先在测试库验证。',
        searchPlaceholder: '搜索命令、操作符或关键词，如 聚合 / 索引 / 事务…',
        searchAria: '搜索 MongoDB 命令',
        data: window.MongodbData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
