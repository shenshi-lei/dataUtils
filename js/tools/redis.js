/* =========================================================
 * 工具：Redis CLI 命令速查
 * 数据在 redis-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'redis',
    group: '命令参考',
    title: 'Redis CLI',
    desc: '常用 Redis 命令速查：连接、数据类型、键管理、事务脚本与运维',
    icon: 'i-redis',
    keywords: ['redis', 'redis-cli', '缓存', 'key', 'hash', 'list', 'set', 'zset'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-redis',
        title: 'Redis CLI 速查',
        desc: '常用 Redis 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
        note: 'Redis 命令在本地展示，仅供参考；生产环境慎用 KEYS / FLUSHALL 等命令。',
        searchPlaceholder: '搜索命令、用途或关键词，如 GET / 过期 / 集群…',
        searchAria: '搜索 Redis 命令',
        data: window.RedisData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
