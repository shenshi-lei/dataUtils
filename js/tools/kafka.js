/* =========================================================
 * 工具：Kafka 命令速查
 * 数据在 kafka-data.js，通用构建逻辑在 js/lib/cmdref.js。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var instance = null;

  TB.register({
    id: 'kafka',
    group: '命令参考',
    title: 'Kafka 命令',
    desc: 'Kafka Topic、生产消费、消费组、分区副本、KRaft 与排错速查',
    icon: 'i-kafka',
    keywords: ['kafka', 'topic', 'producer', 'consumer', 'partition', 'consumer group', '消息队列'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = window.CmdRef.build({
        icon: 'i-kafka',
        title: 'Kafka 命令速查',
        desc: 'Kafka 常用脚本与命令参考：支持按关键词搜索，查看含义、用法与示例。',
        note: 'Kafka 命令在本地展示，仅供参考；生产环境执行删除/重置偏移前请谨慎确认。',
        searchPlaceholder: '搜索命令、用途或关键词，如 topic / 消费者组 / 偏移…',
        searchAria: '搜索 Kafka 命令',
        data: window.KafkaData || { CATS: [], COMMANDS: [] }
      });
      host.appendChild(instance.root);
    }
  });
})();
