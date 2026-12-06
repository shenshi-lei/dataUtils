/* =========================================================
 * 工具：Elasticsearch 命令速查
 * 数据在 elasticsearch-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'elasticsearch',
    group: '命令参考',
    title: 'Elasticsearch',
    desc: 'ES 集群健康、索引管理、文档 CRUD、查询聚合、模板快照与排错速查',
    icon: 'i-elasticsearch',
    keywords: ['elasticsearch', 'es', '索引', '查询', 'dsl', '聚合', 'kibana'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-elasticsearch',
        title: 'Elasticsearch 命令速查',
        desc: 'Elasticsearch REST API 与运维参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'ES 请求在本地展示，仅供参考；生产集群删除索引前请确认快照。',
        searchPlaceholder: '搜索 API、DSL 或关键词，如 索引 / 聚合 / 快照…',
        searchAria: '搜索 Elasticsearch 命令',
        data: window.ElasticsearchData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
