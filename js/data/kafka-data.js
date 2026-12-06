/* kafka.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 挂到 window.KafkaData，结构为 { CATS, COMMANDS }。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '启停与脚本', 'Topic 管理', '生产与消费',
    '消费组', '分区与偏移', '副本与 ISR', '性能与监控',
    '配置', 'KRaft 与集群', '排错', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'kafka-server-start.sh',
      title: '启动 Broker',
      cat: '启停与脚本',
      desc: '用指定的 server.properties 启动 Kafka Broker，脚本内部调用 kafka.Kafka 主类。生产环境通常交给 systemd 托管。',
      usage: 'kafka-server-start.sh [-daemon] <server.properties>',
      example: '$KAFKA_HOME/bin/kafka-server-start.sh $KAFKA_HOME/config/server.properties\n\n# 后台启动并指定堆内存\nKAFKA_HEAP_OPTS="-Xmx4G -Xms4G" \\\n  $KAFKA_HOME/bin/kafka-server-start.sh -daemon config/server.properties',
      tags: ['server-start', '启动', 'broker', 'properties']
    },
    {
      cmd: 'kafka-server-stop.sh',
      title: '停止 Broker',
      cat: '启停与脚本',
      desc: '向本机 Kafka 进程发送 TERM 信号，按进程名匹配，可能误杀同机其他集群实例。多实例部署时建议按 PID 精确停止。',
      usage: 'kafka-server-stop.sh',
      example: '$KAFKA_HOME/bin/kafka-server-stop.sh\n\n# 确认进程已退出\njps -l | grep kafka.Kafka\n\n# 多实例时按 PID 停止\nkill -TERM $(cat /var/run/kafka-1.pid)',
      tags: ['server-stop', '停止', '关闭', 'broker']
    },
    {
      cmd: 'systemd 托管 Broker',
      title: '用 systemd 管理 Broker',
      cat: '启停与脚本',
      desc: '生产环境推荐用 systemd 托管，实现开机自启、崩溃拉起与统一日志。Type=simple 时前台运行，不要加 -daemon。',
      usage: 'systemctl {start|stop|restart|status} kafka',
      example: '[Service]\nUser=kafka\nExecStart=/opt/kafka/bin/kafka-server-start.sh \\\n  /opt/kafka/config/server.properties\nRestart=on-failure # 前台运行，勿加 -daemon',
      tags: ['systemd', '托管', '自启', '服务']
    },
    {
      cmd: 'kafka-run-class.sh',
      title: '直接运行 Kafka 主类',
      cat: '启停与脚本',
      desc: '所有 bin 脚本的底层入口，可指定 JVM 参数与类名运行任意 Kafka 工具类。调试时能精确控制堆内存与 GC 参数。',
      usage: 'kafka-run-class.sh [-daemon] <class> [args]',
      example: 'kafka-run-class.sh kafka.Kafka config/server.properties\n# 所有 bin 脚本的底层入口\nKAFKA_HEAP_OPTS="-Xmx512m" kafka-run-class.sh \\\n  kafka.tools.GetOffsetShell --bootstrap-server localhost:9092 --topic orders',
      tags: ['run-class', '主类', 'jvm', '调试']
    },
    {
      cmd: 'kafka-topics.sh --create',
      title: '创建 Topic',
      cat: 'Topic 管理',
      desc: '创建主题并指定分区数与副本因子。副本因子不能超过可用 Broker 数，否则会报 InvalidReplicationFactorException。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --create --topic <t> --partitions <n> --replication-factor <r>',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic orders --partitions 6 --replication-factor 3\n# 副本数不能超过 broker 数量\n# 可加 --config 设置主题参数',
      tags: ['create', 'topic', '分区', '副本']
    },
    {
      cmd: 'kafka-topics.sh --list',
      title: '列出所有 Topic',
      cat: 'Topic 管理',
      desc: '打印集群内全部主题名，可配合 grep 过滤。内部主题以 __consumer_offsets 和 __transaction_state 开头。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --list',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 --list\n\n# 只看业务主题\nkafka-topics.sh --bootstrap-server localhost:9092 --list | grep -v "^__"\n\n# 统计主题数量\nkafka-topics.sh --bootstrap-server localhost:9092 --list | wc -l',
      tags: ['list', 'topic', '列表', '主题']
    },
    {
      cmd: 'kafka-topics.sh --describe',
      title: '查看 Topic 详情',
      cat: 'Topic 管理',
      desc: '显示分区数、副本因子、每个分区的 Leader、Replicas 与 Isr，以及覆盖的配置项。排查副本不同步时必用。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --describe --topic <t>',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders\n\n# 查看全部主题详情\nkafka-topics.sh --bootstrap-server localhost:9092 --describe\n\n# 只看副本不足的分区\nkafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions',
      tags: ['describe', 'topic', '详情', '分区', 'isr']
    },
    {
      cmd: 'kafka-topics.sh --delete',
      title: '删除 Topic',
      cat: 'Topic 管理',
      desc: '标记主题待删除，实际删除依赖 delete.topic.enable=true。删除是异步的，元数据与数据目录清理需要时间。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --delete --topic <t>',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 --delete --topic orders\n\n# 确认是否已删除\nkafka-topics.sh --bootstrap-server localhost:9092 --list | grep orders',
      tags: ['delete', 'topic', '删除', '清理', '删除topic']
    },
    {
      cmd: 'kafka-topics.sh --alter',
      title: '修改 Topic 分区与配置',
      cat: 'Topic 管理',
      desc: '增加分区数或修改主题级配置，分区只能增不能减。减少分区会破坏按 key 的哈希顺序，需要重建主题。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --alter --topic <t> [--partitions <n>] [--config k=v]',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --alter --topic orders --partitions 12\n\n# 修改保留时间\nkafka-topics.sh --bootstrap-server localhost:9092 \\\n  --alter --topic orders --config retention.ms=259200000',
      tags: ['alter', 'topic', '扩容', '分区', '配置']
    },
    {
      cmd: '--partitions / --replication-factor',
      title: '分区数与副本因子',
      cat: 'Topic 管理',
      desc: '分区数决定最大并行消费度，副本因子决定容错能力。副本因子一般设为 3，分区数建议为消费者的整数倍。',
      usage: '--partitions <n> --replication-factor <r>',
      example: '# 3 副本、12 分区，适合 4 个消费者并行\nkafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic events \\\n  --partitions 12 --replication-factor 3\n\n# 副本数不能大于 broker 数量',
      tags: ['partitions', 'replication-factor', '分区', '副本']
    },
    {
      cmd: 'kafka-topics.sh --config',
      title: '主题级配置覆盖',
      cat: 'Topic 管理',
      desc: '在创建或修改时覆盖 Broker 默认配置，如 retention.ms、cleanup.policy、max.message.bytes。只对该主题生效。',
      usage: '--config <key>=<value> [--config ...]',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic audit --partitions 3 --replication-factor 3 \\\n  --config cleanup.policy=compact --config retention.ms=-1\n# -1 表示永不按时间删除',
      tags: ['config', 'topic', '覆盖', 'retention', 'compact']
    },
    {
      cmd: 'kafka-topics.sh --describe --under-replicated-partitions',
      title: '查看副本不足分区',
      cat: '副本与 ISR',
      desc: '列出 ISR 数量小于副本数的分区，通常意味着 Broker 宕机、网络分区或磁盘故障。持续非空需要立即处理。',
      usage: 'kafka-topics.sh --bootstrap-server <b> --describe --under-replicated-partitions',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --under-replicated-partitions\n\n# 同时查看离线分区\nkafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --unavailable-partitions',
      tags: ['under-replicated', 'isr', '副本', '告警']
    },
    {
      cmd: 'kafka-console-producer.sh',
      title: '控制台生产消息',
      cat: '生产与消费',
      desc: '从标准输入逐行发送消息到主题。默认只发 value；开启 parse.key 后可发送 key:value 形式，用于验证分区路由。',
      usage: 'kafka-console-producer.sh --bootstrap-server <b> --topic <t>',
      example: 'kafka-console-producer.sh --bootstrap-server localhost:9092 --topic orders\n> {"id":1,"amount":100}\n# 从文件批量导入\ntail -n 100 access.log | kafka-console-producer.sh --bootstrap-server localhost:9092 --topic logs',
      tags: ['producer', '生产', 'console', '消息']
    },
    {
      cmd: '--property parse.key',
      title: '生产时携带 Key',
      cat: '生产与消费',
      desc: '允许输入 key:value 格式，相同 key 会落到同一分区从而保证局部有序。必须同时设置 key.separator。',
      usage: '--property parse.key=true --property key.separator=<sep>',
      example: 'kafka-console-producer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --property parse.key=true --property key.separator=:\n> user-1:{"amount":100}\n# 相同 key 落同一分区，保证局部有序\n> user-2:{"amount":200}',
      tags: ['parse.key', 'key', '分区', '顺序']
    },
    {
      cmd: 'kafka-console-consumer.sh',
      title: '控制台消费消息',
      cat: '生产与消费',
      desc: '从主题读取消息并打印到标准输出。指定 --group 后会提交偏移，不指定则从最新位置开始且不记录位点。',
      usage: 'kafka-console-consumer.sh --bootstrap-server <b> --topic <t> [--from-beginning]',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders\n\n# 显示 key 与分区信息\nkafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --from-beginning \\\n  --property print.key=true --property print.partition=true',
      tags: ['consumer', '消费', 'console', '读取']
    },
    {
      cmd: '--from-beginning',
      title: '从最早位点消费',
      cat: '生产与消费',
      desc: '从分区起始位置开始读取。注意只在没有已提交位点的消费组上生效，已有位点时会从上次位置继续。',
      usage: '--from-beginning',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --from-beginning --max-messages 100\n\n# 有 group 时需先重置位点\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --group debug --topic orders --reset-offsets --to-earliest --execute',
      tags: ['from-beginning', '最早', '位点', '消费']
    },
    {
      cmd: 'kafka-console-consumer.sh --group',
      title: '指定消费组消费',
      cat: '生产与消费',
      desc: '以消费组身份读取并自动提交位点，组内多个消费者会分摊分区。调试时建议使用独立的临时组名，避免影响线上组。',
      usage: '--group <group.id>',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --group debug-orders\n\n# 查看该组状态\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group debug-orders',
      tags: ['group', '消费组', '位点', '调试']
    },
    {
      cmd: '--max-messages',
      title: '限制消费条数',
      cat: '生产与消费',
      desc: '读到指定条数后自动退出，适合脚本采样或健康检查。配合 --timeout-ms 可避免空主题上长时间阻塞。',
      usage: '--max-messages <n> [--timeout-ms <ms>]',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --from-beginning --max-messages 10\n\n# 5 秒无消息则退出\nkafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --max-messages 1 --timeout-ms 5000',
      tags: ['max-messages', '条数', '采样', '超时']
    },
    {
      cmd: 'kafka-console-consumer.sh --partition',
      title: '只消费指定分区',
      cat: '分区与偏移',
      desc: '直接指定分区读取，此时不能使用消费组，必须配合 --offset 或 --from-beginning。用于定位单分区数据问题。',
      usage: '--partition <n> [--offset <n|earliest|latest>]',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --partition 0 --offset earliest --max-messages 20\n\n# 从指定偏移开始\nkafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --partition 0 --offset 1500 --max-messages 5',
      tags: ['partition', '分区', 'offset', '定位']
    },
    {
      cmd: 'kafka-consumer-groups.sh --list',
      title: '列出消费组（消费者组）',
      cat: '消费组',
      desc: '列出集群中所有消费组（消费者组，consumer group），包含控制台临时组。组信息存放在 __consumer_offsets 内部主题中。',
      usage: 'kafka-consumer-groups.sh --bootstrap-server <b> --list',
      example: 'kafka-consumer-groups.sh --bootstrap-server localhost:9092 --list\n\n# 过滤业务组\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 --list | grep -v console',
      tags: ['list', 'group', '消费组', '消费者组', 'consumer group', '列表']
    },
    {
      cmd: 'kafka-consumer-groups.sh --describe',
      title: '查看消费组详情（consumer group lag）',
      cat: '消费组',
      desc: '显示每个分区的 CURRENT-OFFSET、LOG-END-OFFSET、LAG 与消费者实例。LAG（消费积压）持续增长说明消费能力不足或消费者掉线。',
      usage: 'kafka-consumer-groups.sh --bootstrap-server <b> --describe --group <g>',
      example: 'kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group order-service\n\n# 只看有积压的分区\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group order-service | awk \'$6>0\'',
      tags: ['describe', 'group', 'lag', '积压', '消费者组', 'consumer group', 'offset']
    },
    {
      cmd: 'kafka-consumer-groups.sh --delete',
      title: '删除消费组（消费者组）',
      cat: '消费组',
      desc: '删除空消费组（消费者组）的位点信息，组内必须没有活跃成员，否则报 GroupNotEmptyException。删除后位点无法恢复。',
      usage: 'kafka-consumer-groups.sh --bootstrap-server <b> --delete --group <g>',
      example: 'kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --delete --group order-service\n# 组内有活跃成员会报 GroupNotEmptyException\n# 删除后位点无法恢复',
      tags: ['delete', 'group', '删除', '位点', '消费者组', 'consumer group']
    },
    {
      cmd: 'kafka-consumer-groups.sh --reset-offsets',
      title: '重置消费位点',
      cat: '分区与偏移',
      desc: '把消费组位点移动到指定位置，必须加 --execute 才真正生效。组必须处于不活跃状态，重置前建议先 --dry-run 预览。',
      usage: '--reset-offsets --group <g> [--topic <t>] --to-<target> [--execute]',
      example: 'kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --group order-service --topic orders --reset-offsets --to-earliest --dry-run\n# 组必须无活跃成员，先 dry-run 预览\n# 确认后把 --dry-run 换成 --execute',
      tags: ['reset-offsets', '位点', '重置', 'dry-run']
    },
    {
      cmd: '--to-earliest / --to-latest',
      title: '重置到最早或最新',
      cat: '分区与偏移',
      desc: 'to-earliest 回到分区起始，to-latest 跳到末尾即丢弃积压。重放数据用 earliest，跳过脏数据用 latest。',
      usage: '--to-earliest | --to-latest',
      example: '# 重放全部历史\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --group replay --topic orders --reset-offsets --to-earliest --execute\n# 跳过积压则用 --to-latest',
      tags: ['to-earliest', 'to-latest', '重放', '跳过']
    },
    {
      cmd: '--to-datetime / --shift-by',
      title: '按时间或位移重置',
      cat: '分区与偏移',
      desc: 'to-datetime 按时间戳找位点，格式为 yyyy-MM-ddTHH:mm:ss.SSS；shift-by 相对当前位点前后移动，负数表示回退。',
      usage: '--to-datetime <ts> | --shift-by <n>',
      example: '# 回到 2 小时前\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --group g1 --topic orders --reset-offsets \\\n  --to-datetime 2026-12-05T08:00:00.000 --execute\n# 相对回退 1000 条用 --shift-by -1000',
      tags: ['to-datetime', 'shift-by', '时间', '回退']
    },
    {
      cmd: 'kafka-get-offsets.sh',
      title: '查询分区位点范围',
      cat: '分区与偏移',
      desc: '读取主题各分区的最早与最新偏移，不依赖消费组。用于估算消息总量与消费进度，输出为 topic:partition:offset 格式。',
      usage: 'kafka-get-offsets.sh --bootstrap-server <b> --topic <t> [--time -2|-1]',
      example: 'kafka-get-offsets.sh --bootstrap-server localhost:9092 --topic orders --time -1\n# -2 最早位点，-1 最新位点\n# 汇总消息总量\nkafka-get-offsets.sh --bootstrap-server localhost:9092 --topic orders --time -1 | awk -F: \'{s+=$3} END {print s}\'',
      tags: ['get-offsets', '位点', '总量', '分区']
    },
    {
      cmd: 'kafka-leader-election.sh',
      title: '触发 Leader 选举',
      cat: '副本与 ISR',
      desc: '对指定分区执行 Preferred 或 Unclean 选举。Unclean 会在 ISR 全挂时从副本中强选 Leader，可能丢数据，慎用。',
      usage: 'kafka-leader-election.sh --bootstrap-server <b> --election-type <PREFERRED|UNCLEAN> --all-topic-partitions',
      example: 'kafka-leader-election.sh --bootstrap-server localhost:9092 \\\n  --election-type PREFERRED --all-topic-partitions\n\n# 指定主题的分区\nkafka-leader-election.sh --bootstrap-server localhost:9092 \\\n  --election-type UNCLEAN --topic orders --partition 0',
      tags: ['leader-election', '选举', 'preferred', 'unclean']
    },
    {
      cmd: 'kafka-reassign-partitions.sh --generate',
      title: '生成分区迁移方案',
      cat: '副本与 ISR',
      desc: '根据主题列表与目标 Broker 生成 reassignment JSON，只输出方案不执行。--broker-list 为空时表示按现有 Broker 均衡。',
      usage: '--generate --topics-to-move-json-file <f> --broker-list <ids>',
      example: '# topics.json 里写 {"topics":[{"topic":"orders"}],"version":1}\nkafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\\n  --generate --topics-to-move-json-file topics.json \\\n  --broker-list "1,2,3" > reassignment.json\n# 只生成方案，不执行',
      tags: ['reassign', 'generate', '迁移', '均衡']
    },
    {
      cmd: 'kafka-reassign-partitions.sh --execute',
      title: '执行分区迁移',
      cat: '副本与 ISR',
      desc: '按方案开始迁移数据，会占用大量磁盘与网络带宽。可用 --throttle 限速，迁移期间副本同步会带来额外负载。',
      usage: '--execute --reassignment-json-file <f> [--throttle <bytes/s>]',
      example: 'kafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\\n  --execute --reassignment-json-file reassignment.json \\\n  --throttle 52428800\n\n# 50MB/s 限速，观察 under-replicated 是否可控',
      tags: ['reassign', 'execute', '迁移', '限速']
    },
    {
      cmd: 'kafka-reassign-partitions.sh --verify',
      title: '校验迁移进度',
      cat: '副本与 ISR',
      desc: '检查迁移是否完成，输出仍在进行中的分区。完成后应取消限速并清理 /admin/reassign_partitions 残留。',
      usage: '--verify --reassignment-json-file <f>',
      example: 'kafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\\n  --verify --reassignment-json-file reassignment.json\n# 完成后取消限速\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --alter --entity-type brokers --entity-name 1 --delete-config leader.replication.throttled.rate',
      tags: ['reassign', 'verify', '校验', '进度']
    },
    {
      cmd: 'kafka-configs.sh --describe',
      title: '查看动态配置',
      cat: '配置',
      desc: '查看 Broker、Topic、用户或客户端配额的动态配置，包含默认值与覆盖值。常用于确认限流与保留策略是否生效。',
      usage: 'kafka-configs.sh --bootstrap-server <b> --describe --entity-type <type> [--entity-name <n>]',
      example: 'kafka-configs.sh --bootstrap-server localhost:9092 \\\n  --describe --entity-type topics --entity-name orders\n# 也能查 broker 与客户端配额\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --describe --entity-type brokers --entity-name 1',
      tags: ['configs', 'describe', '动态配置', '配额']
    },
    {
      cmd: 'kafka-configs.sh --alter',
      title: '修改动态配置',
      cat: '配置',
      desc: '在线调整配置无需重启，--add-config 新增或覆盖，--delete-config 移除覆盖回落到默认值。部分 Broker 配置仍需重启。',
      usage: '--alter --entity-type <t> --entity-name <n> --add-config k=v',
      example: 'kafka-configs.sh --bootstrap-server localhost:9092 \\\n  --alter --entity-type topics --entity-name orders \\\n  --add-config retention.ms=86400000\n# 删除覆盖回落默认值\n# --delete-config retention.ms',
      tags: ['configs', 'alter', '动态', 'retention']
    },
    {
      cmd: 'server.properties',
      title: 'Broker 核心配置',
      cat: '配置',
      desc: 'Broker 主配置文件，关键项包括 broker.id、listeners、log.dirs、zookeeper.connect 或 controller.quorum.voters。修改后需重启。',
      usage: '$KAFKA_HOME/config/server.properties',
      example: 'broker.id=1\nlisteners=PLAINTEXT://0.0.0.0:9092\nadvertised.listeners=PLAINTEXT://kafka1:9092\nlog.dirs=/data/kafka # 多目录可逗号分隔\nmin.insync.replicas=2',
      tags: ['server.properties', '配置', 'broker', 'listeners']
    },
    {
      cmd: 'log.retention.*',
      title: '日志保留策略',
      cat: '配置',
      desc: '按时间或大小清理日志段，log.retention.hours/ms 与 log.retention.bytes 任一满足即删除。设为 -1 表示不限制。',
      usage: 'log.retention.hours=<h> / log.retention.bytes=<bytes>',
      example: 'log.retention.hours=168\nlog.retention.bytes=107374182400\nlog.segment.bytes=1073741824 # 段大小影响清理粒度\n# 任一条件满足即删除旧段\n# 主题级可用 --config retention.ms=604800000',
      tags: ['retention', '保留', '清理', '日志段']
    },
    {
      cmd: 'min.insync.replicas',
      title: '最小同步副本数',
      cat: '副本与 ISR',
      desc: '生产者 acks=all 时，ISR 数量低于该值写入会被拒绝，从而保证不丢数据。通常设为副本因子减一。',
      usage: 'min.insync.replicas=<n>',
      example: 'min.insync.replicas=2\n# 3 副本环境通常设为 2\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --alter --entity-type topics --entity-name orders --add-config min.insync.replicas=2',
      tags: ['min.insync.replicas', 'isr', 'acks', '可靠性']
    },
    {
      cmd: 'cleanup.policy',
      title: '清理策略：delete 与 compact',
      cat: '配置',
      desc: 'delete 按保留策略删除旧段，compact 按键保留最新值用于变更日志，compact,delete 两者并用。compact 主题不能依赖时间删除。',
      usage: 'cleanup.policy=delete|compact|"compact,delete"',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic user-state --partitions 6 --replication-factor 3 \\\n  --config cleanup.policy=compact\n# compact 按键保留最新值\n# compact,delete 可同时按时间清理',
      tags: ['cleanup.policy', 'compact', '压缩', 'delete']
    },
    {
      cmd: 'kafka-log-dirs.sh',
      title: '查看磁盘占用',
      cat: '性能与监控',
      desc: '按 Broker 与分区统计日志目录大小，用于定位磁盘热点和规划扩容。--topic-list 可只看指定主题。',
      usage: 'kafka-log-dirs.sh --bootstrap-server <b> [--topic-list <t>] [--describe]',
      example: 'kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe\n# 只看单主题\nkafka-log-dirs.sh --bootstrap-server localhost:9092 \\\n  --describe --topic-list orders\n# 输出含各分区 size 与 offsetLag',
      tags: ['log-dirs', '磁盘', '容量', '分区']
    },
    {
      cmd: 'kafka-dump-log.sh',
      title: '解析日志段内容',
      cat: '排错',
      desc: '直接读取 .log、.index、.timeindex 文件并打印记录，绕过消费端验证数据是否真的写入。--print-data-log 才会输出消息体。',
      usage: 'kafka-dump-log.sh --files <logfile> [--print-data-log] [--deep-iteration]',
      example: 'kafka-dump-log.sh --files /data/kafka/orders-0/00000000000000000000.log \\\n  --print-data-log --deep-iteration | head -n 20\n\n# 校验索引是否损坏\nkafka-dump-log.sh --files /data/kafka/orders-0/00000000000000000000.index --index-sanity-check',
      tags: ['dump-log', '日志段', '排错', '校验']
    },
    {
      cmd: 'kafka-broker-api-versions.sh',
      title: '查看 Broker API 版本',
      cat: '排错',
      desc: '列出每个 Broker 支持的请求类型与版本范围，用于判断客户端与集群版本是否兼容，以及确认是否支持某个新特性。',
      usage: 'kafka-broker-api-versions.sh --bootstrap-server <b>',
      example: 'kafka-broker-api-versions.sh --bootstrap-server localhost:9092\n\n# 只看某类 API\nkafka-broker-api-versions.sh --bootstrap-server localhost:9092 | grep -i DescribeGroups\n\n# 快速确认连通性\nkafka-broker-api-versions.sh --bootstrap-server localhost:9092 >/dev/null && echo ok',
      tags: ['api-versions', '兼容', '版本', '排错']
    },
    {
      cmd: 'JMX 指标',
      title: '关键 JMX 指标',
      cat: '性能与监控',
      desc: '通过 JMX 端口采集 Broker 指标，重点关注 BytesIn/OutPerSec、MessagesInPerSec、UnderReplicatedPartitions 与请求处理时间。',
      usage: 'KAFKA_JMX_OPTS 开启端口后用 jconsole 或 Prometheus JMX Exporter 采集',
      example: 'export KAFKA_JMX_OPTS="-Dcom.sun.management.jmxremote \\\n  -Dcom.sun.management.jmxremote.port=9999 \\\n  -Dcom.sun.management.jmxremote.authenticate=false"\n# 关键指标 BytesInPerSec、UnderReplicatedPartitions\n# 用 Prometheus JMX Exporter 采集更省事',
      tags: ['jmx', '监控', '指标', 'prometheus']
    },
    {
      cmd: 'consumer lag 监控',
      title: '计算消费积压',
      cat: '性能与监控',
      desc: 'LAG 等于 LOG-END-OFFSET 减 CURRENT-OFFSET，是判断消费健康度的核心指标。持续增长需扩容消费者或优化处理逻辑。',
      usage: 'kafka-consumer-groups.sh --describe --group <g> | 汇总 LAG',
      example: 'kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group order-service\n\n# 汇总所有分区 lag\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group order-service | awk \'NR>1 {s+=$6} END {print "total lag:", s}\'',
      tags: ['lag', '积压', '监控', '消费']
    },
    {
      cmd: 'offline partitions',
      title: '离线分区告警',
      cat: '性能与监控',
      desc: 'OfflinePartitionsCount 大于 0 表示分区没有可用 Leader，写入读取都会失败。通常由所有副本所在 Broker 同时不可用导致。',
      usage: 'kafka-topics.sh --describe --unavailable-partitions',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --unavailable-partitions\n\n# 对应 JMX\n# kafka.controller:type=KafkaController,name=OfflinePartitionsCount',
      tags: ['offline', '分区', '告警', 'leader']
    },
    {
      cmd: 'kafka-storage.sh format',
      title: '格式化 KRaft 存储目录',
      cat: 'KRaft 与集群',
      desc: 'KRaft 模式下初始化日志目录并写入集群 ID，必须在启动前执行。已有数据的目录不要重复格式化，否则元数据会被重置。',
      usage: 'kafka-storage.sh format -t <cluster-id> -c <server.properties>',
      example: 'KAFKA_CLUSTER_ID=$(kafka-storage.sh random-uuid)\nkafka-storage.sh format -t $KAFKA_CLUSTER_ID \\\n  -c config/kraft/server.properties\n# 已有数据的目录不要重复格式化\nkafka-storage.sh info -c config/kraft/server.properties',
      tags: ['storage', 'format', 'kraft', '初始化']
    },
    {
      cmd: 'kafka-storage.sh random-uuid',
      title: '生成集群 ID',
      cat: 'KRaft 与集群',
      desc: '生成一个 Base64 编码的集群 ID，所有节点格式化时必须使用同一个值，否则无法组成集群。',
      usage: 'kafka-storage.sh random-uuid',
      example: 'kafka-storage.sh random-uuid\n# 输出 Base64 集群 ID，所有节点必须一致\nUUID=$(kafka-storage.sh random-uuid)\necho $UUID > /etc/kafka/cluster-id',
      tags: ['random-uuid', 'cluster-id', 'kraft', '集群']
    },
    {
      cmd: 'kafka-metadata-quorum.sh',
      title: '查看 KRaft 元数据仲裁',
      cat: 'KRaft 与集群',
      desc: 'describe 显示 Controller 仲裁成员、当前 Leader 与提交位点，是排查 KRaft 集群选主异常的主要工具。',
      usage: 'kafka-metadata-quorum.sh --bootstrap-server <b> describe [--status]',
      example: 'kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status\n\nkafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --replication\n\n# 查看仲裁成员变化历史\nkafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status | head -n 5',
      tags: ['metadata-quorum', 'kraft', 'controller', '仲裁']
    },
    {
      cmd: 'kafka-features.sh',
      title: '管理特性版本',
      cat: 'KRaft 与集群',
      desc: '查看或升级集群元数据与内部主题版本，支持 describe、upgrade、downgrade。升级前需确认所有 Broker 已运行目标版本。',
      usage: 'kafka-features.sh --bootstrap-server <b> describe|upgrade|downgrade',
      example: 'kafka-features.sh --bootstrap-server localhost:9092 describe\n\n# 升级元数据版本\nkafka-features.sh --bootstrap-server localhost:9092 upgrade --metadata 3.6\n\nkafka-features.sh --bootstrap-server localhost:9092 downgrade --metadata 3.5 --release-version 3.6',
      tags: ['features', '升级', '版本', 'metadata']
    },
    {
      cmd: 'kafka-cluster.sh',
      title: '集群 ID 与成员',
      cat: 'KRaft 与集群',
      desc: 'cluster-id 显示集群唯一标识，用于确认节点是否属于同一集群；cluster 子命令在旧版本中用于注册 ZK 集群。',
      usage: 'kafka-cluster.sh cluster-id --bootstrap-server <b>',
      example: 'kafka-cluster.sh cluster-id --bootstrap-server localhost:9092\n\n# 对比多个节点返回的 ID 是否一致\nfor h in kafka1 kafka2 kafka3; do\n  kafka-cluster.sh cluster-id --bootstrap-server $h:9092\ndone',
      tags: ['cluster-id', '集群', 'kraft', '成员']
    },
    {
      cmd: 'NOT_LEADER_FOR_PARTITION',
      title: '不是分区 Leader',
      cat: '排错',
      desc: '客户端连接的 Broker 不再是该分区 Leader，通常在 Leader 切换或元数据过期时出现。新版客户端会自动刷新元数据重试。',
      usage: '查看分区 Leader 与客户端 metadata.max.age.ms',
      example: 'kafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --topic orders | grep Leader\n\n# 客户端侧调小元数据刷新间隔\n# metadata.max.age.ms=300000\n# 并确认 advertised.listeners 可被客户端访问',
      tags: ['not-leader', 'leader', '元数据', '重试']
    },
    {
      cmd: 'OFFSET_OUT_OF_RANGE',
      title: '偏移越界',
      cat: '排错',
      desc: '请求的位点已被保留策略清理或超出日志末尾。消费者 auto.offset.reset 决定恢复行为：earliest 重读、latest 跳过、none 直接报错。',
      usage: '设置 auto.offset.reset=earliest|latest 并重置位点',
      example: '# 位点被清理或超出末尾时触发\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --group g1 --topic orders --reset-offsets --to-earliest --execute\n# 或设置 auto.offset.reset=earliest\n# latest 则直接跳到末尾',
      tags: ['offset-out-of-range', '位点', '重置', 'retention']
    },
    {
      cmd: 'GroupCoordinator 不可用',
      title: '消费组协调器异常',
      cat: '排错',
      desc: '报 GroupCoordinatorNotAvailable 或 CoordinatorLoadInProgress 通常是 __consumer_offsets 分区未就绪或正在迁移。等待恢复后再重试。',
      usage: '检查 __consumer_offsets 与 coordinator 日志',
      example: '# 检查内部主题是否就绪\nkafka-topics.sh --bootstrap-server localhost:9092 \\\n  --describe --topic __consumer_offsets | head\n# 等待恢复后再重试，勿反复重建组\nkafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group g1 --state',
      tags: ['coordinator', 'consumer_offsets', '消费组', '排错']
    },
    {
      cmd: 'advertised.listeners',
      title: '客户端连不上 Broker',
      cat: '排错',
      desc: 'Broker 返回给客户端的地址由 advertised.listeners 决定，配置成内网或容器名会导致外部客户端连接失败。必须保证该地址对客户端可解析可访问。',
      usage: 'listeners / advertised.listeners',
      example: 'listeners=PLAINTEXT://0.0.0.0:9092\n# 客户端拿到的地址由此决定\nadvertised.listeners=PLAINTEXT://kafka1.example.com:9092\n# 配成内网或容器名会导致外部连不上\nkafka-broker-api-versions.sh --bootstrap-server kafka1.example.com:9092',
      tags: ['advertised.listeners', '连接', '网络', '排错']
    },
    {
      cmd: '磁盘写满与段清理',
      title: '磁盘满导致 Broker 异常',
      cat: '排错',
      desc: 'log.dirs 所在磁盘写满后 Broker 会拒绝写入甚至退出。先确认各目录占用，再调整保留策略或迁移分区。',
      usage: 'kafka-log-dirs.sh --describe + 清理与扩容',
      example: 'kafka-log-dirs.sh --bootstrap-server localhost:9092 --describe \\\n  | jq \'.brokers[].logDirs[].partitions[] | {partition, size}\'\n# 临时缩短保留时间释放空间\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --alter --entity-type topics --entity-name logs --add-config retention.ms=3600000',
      tags: ['磁盘', '写满', 'retention', '清理']
    },
    {
      cmd: '常用片段：健康检查',
      title: '集群健康巡检脚本',
      cat: '常用片段',
      desc: '一次性检查 Broker 连通、Topic 列表、副本不足与离线分区，适合放进巡检脚本或告警前置判断。',
      usage: '组合多条命令',
      example: 'BS=localhost:9092\nkafka-broker-api-versions.sh --bootstrap-server $BS >/dev/null\nkafka-topics.sh --bootstrap-server $BS --describe --under-replicated-partitions\n# 以下输出为空才健康\nkafka-topics.sh --bootstrap-server $BS --describe --unavailable-partitions',
      tags: ['健康检查', '巡检', '脚本', '告警']
    },
    {
      cmd: '常用片段：主题容量估算',
      title: '估算主题数据量',
      cat: '常用片段',
      desc: '结合各分区最早与最新位点、平均消息大小与副本数，估算磁盘占用，用于容量规划。',
      usage: 'kafka-get-offsets.sh + 平均消息大小',
      example: 'MSG=1024; REPL=3\ntotal=$(kafka-get-offsets.sh --bootstrap-server localhost:9092 \\\n  --topic orders --time -1 | awk -F: \'{s+=$3} END {print s}\')\n# 总字节数 = 消息数 x 平均大小 x 副本数\necho $((total * MSG * REPL / 1024 / 1024 / 1024))GB',
      tags: ['容量', '估算', '磁盘', '规划']
    },
    {
      cmd: '常用片段：批量创建主题',
      title: '按清单批量建 Topic',
      cat: '常用片段',
      desc: '用循环读取主题名并统一分区与副本参数，避免手工逐条创建导致配置不一致。',
      usage: 'for 循环 + kafka-topics.sh --create',
      example: 'BS=localhost:9092\nfor t in orders payments shipments; do\n  kafka-topics.sh --bootstrap-server $BS --create --topic $t \\\n    --partitions 6 --replication-factor 3 # 统一参数\ndone',
      tags: ['批量', '创建', '脚本', 'topic']
    },
    {
      cmd: '常用片段：导出消费组积压',
      title: '导出各消费组 LAG',
      cat: '常用片段',
      desc: '遍历所有消费组汇总 LAG 并排序，快速定位积压最严重的组，可接入监控做定时采集。',
      usage: 'kafka-consumer-groups.sh --list 循环 + awk 汇总',
      example: 'BS=localhost:9092\n# 汇总每个组合积压后降序排序\nfor g in $(kafka-consumer-groups.sh --bootstrap-server $BS --list); do\n  kafka-consumer-groups.sh --bootstrap-server $BS --describe --group $g | awk -v g=$g \'NR>1 {s+=$6} END {print s, g}\'\ndone | sort -rn | head -n 10',
      tags: ['lag', '导出', '监控', '排序']
    },
    {
      cmd: '常用片段：安全重启 Broker',
      title: '滚动重启 Broker',
      cat: '常用片段',
      desc: '逐个重启并等待副本同步恢复，避免同时下线多个 Broker 造成分区不可用。依赖 controlled.shutdown.enable=true。',
      usage: '停止 -> 等待 ISR 恢复 -> 启动',
      example: 'kafka-server-stop.sh\n# 等副本恢复，输出为空再继续\nkafka-topics.sh --bootstrap-server localhost:9092 --describe --under-replicated-partitions\n# 再启动\nkafka-server-start.sh -daemon config/server.properties',
      tags: ['重启', '滚动', '副本', '可控关停']
    },
    {
      cmd: 'kafka-console-consumer.sh --property print.*',
      title: '消费时输出元信息',
      cat: '常用片段',
      desc: 'print.key、print.partition、print.offset、print.timestamp 可把消息元数据一并打印，便于排查分区路由与延迟。',
      usage: '--property print.key=true --property print.partition=true',
      example: 'kafka-console-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic orders --from-beginning --max-messages 5 \\\n  --property print.key=true --property print.partition=true \\\n  --property print.offset=true\n# 还可加 print.timestamp=true',
      tags: ['print', '元信息', 'offset', 'timestamp']
    },
    {
      cmd: 'kafka-verifiable-producer.sh',
      title: '压测生产吞吐',
      cat: '性能与监控',
      desc: 'Kafka 自带的验证工具，按指定速率与条数写入并打印吞吐统计，用于快速验证集群写入能力。',
      usage: 'kafka-verifiable-producer.sh --bootstrap-server <b> --topic <t> --max-messages <n>',
      example: 'kafka-verifiable-producer.sh --bootstrap-server localhost:9092 \\\n  --topic perf-test --max-messages 100000 --throughput 10000  # 每秒 1 万条\n# 先创建单副本主题再压测\nkafka-topics.sh --bootstrap-server localhost:9092 \\\n  --create --topic perf-test --partitions 6 --replication-factor 1',
      tags: ['压测', '吞吐', 'producer', '性能']
    },
    {
      cmd: 'kafka-verifiable-consumer.sh',
      title: '压测消费吞吐',
      cat: '性能与监控',
      desc: '配合 verifiable-producer 使用，消费并统计吞吐与延迟，验证消费端是否能跟上生产速率。',
      usage: 'kafka-verifiable-consumer.sh --bootstrap-server <b> --topic <t> --group-id <g>',
      example: 'kafka-verifiable-consumer.sh --bootstrap-server localhost:9092 \\\n  --topic perf-test --group-id perf-group \\\n  --max-messages 100000\n\n# 观察输出中的 records/sec 与 rebalance 次数',
      tags: ['压测', '吞吐', 'consumer', '性能']
    },
    {
      cmd: 'num.network.threads / num.io.threads',
      title: '网络与 IO 线程数',
      cat: '性能与监控',
      desc: 'num.network.threads 处理网络收发，num.io.threads 处理磁盘请求，一般设为 CPU 核数的倍数。IO 线程打满时表现为请求延迟升高。',
      usage: 'server.properties 中调整线程数',
      example: 'num.network.threads=8\nnum.io.threads=16 # 一般为 CPU 核数的倍数\nqueued.max.requests=1000\n# IO 线程打满表现为请求延迟升高\n# 观察 RequestHandlerAvgIdlePercent',
      tags: ['threads', 'io', 'network', '性能']
    },
    {
      cmd: 'unclean.leader.election.enable',
      title: '是否允许非同步副本当选',
      cat: '副本与 ISR',
      desc: '设为 true 可在 ISR 全挂时用落后副本继续提供服务，代价是可能丢数据。金融等高可靠场景应保持 false。',
      usage: 'unclean.leader.election.enable=false',
      example: 'unclean.leader.election.enable=false\n\n# 确认当前 Broker 取值\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --describe --entity-type brokers --entity-name 1 \\\n  | grep unclean',
      tags: ['unclean', '选举', '可靠性', 'isr']
    },
    {
      cmd: 'replica.lag.time.max.ms',
      title: '副本同步超时阈值',
      cat: '副本与 ISR',
      desc: '副本超过该时间未追上 Leader 就会被移出 ISR。值过小易频繁抖动，过大则故障发现变慢，通常保持默认 30000。',
      usage: 'replica.lag.time.max.ms=<ms>',
      example: 'replica.lag.time.max.ms=30000\nreplica.fetch.max.bytes=1048576\nnum.replica.fetchers=4\n\n# ISR 频繁收缩时先查网络与磁盘延迟',
      tags: ['replica', 'isr', '同步', '延迟']
    },
    {
      cmd: 'kafka-delete-records.sh',
      title: '按位点删除消息',
      cat: '分区与偏移',
      desc: '把分区位点推进到指定 offset，逻辑上删除此前消息，实际文件由清理线程回收。用于紧急清理敏感数据。',
      usage: 'kafka-delete-records.sh --bootstrap-server <b> --offset-json-file <f>',
      example: 'cat > delete.json <<EOF\n{"partitions":[{"topic":"orders","partition":0,"offset":1000}],"version":1}\nEOF\nkafka-delete-records.sh --bootstrap-server localhost:9092 \\\n  --offset-json-file delete.json # 位点前移，逻辑删除',
      tags: ['delete-records', '删除', '位点', '敏感数据']
    },
    {
      cmd: 'kafka-replica-verification.sh',
      title: '校验副本数据一致性',
      cat: '副本与 ISR',
      desc: '逐分区比较各副本的最大位点，发现不一致会输出警告。全量校验开销较大，建议在低峰期限定主题执行。',
      usage: 'kafka-replica-verification.sh --broker-list <host:port,...> [--topic-white-list <regex>]',
      example: 'kafka-replica-verification.sh \\\n  --broker-list kafka1:9092,kafka2:9092,kafka3:9092 \\\n  --topic-white-list "orders.*"\n\n# 输出 max lag 持续为 0 表示一致',
      tags: ['replica', '一致性', '校验', '位点']
    },
    {
      cmd: 'auto.create.topics.enable',
      title: '禁止自动建主题',
      cat: '配置',
      desc: '默认开启时，向不存在的主题生产会自动创建，容易产生分区数不合适的主题。生产环境建议关闭并显式创建。',
      usage: 'auto.create.topics.enable=false',
      example: 'auto.create.topics.enable=false\ndelete.topic.enable=true\nnum.partitions=6\ndefault.replication.factor=3\n\n# 关闭后误发会直接报 UNKNOWN_TOPIC_OR_PARTITION',
      tags: ['auto.create', '主题', '规范', '配置']
    },
    {
      cmd: 'kafka-reassign-partitions.sh --cancel',
      title: '取消进行中的迁移',
      cat: '副本与 ISR',
      desc: '停止正在执行的副本重分配，已迁移完成的部分不会回滚。取消后仍需 verify 确认集群状态。',
      usage: '--cancel --reassignment-json-file <f>',
      example: 'kafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\\n  --cancel --reassignment-json-file reassignment.json\n\n# 再确认无残留迁移\nkafka-reassign-partitions.sh --bootstrap-server localhost:9092 \\\n  --verify --reassignment-json-file reassignment.json',
      tags: ['cancel', '迁移', '停止', 'reassign']
    },
    {
      cmd: 'kafka-producer-perf-test.sh',
      title: '生产端性能测试',
      cat: '性能与监控',
      desc: '官方压测工具，可指定消息大小、条数、acks 与压缩方式，输出吞吐和延迟分位数，是容量评估的标准手段。',
      usage: 'kafka-producer-perf-test.sh --topic <t> --num-records <n> --record-size <b> --throughput <n>',
      example: 'kafka-producer-perf-test.sh --topic perf-test \\\n  --num-records 1000000 --record-size 1024 --throughput -1 \\\n  --producer-props bootstrap.servers=localhost:9092 acks=all \\\n  --compression.type lz4\n# 先建好 6 分区主题再压测',
      tags: ['perf-test', '压测', 'producer', '吞吐']
    },
    {
      cmd: 'kafka-consumer-perf-test.sh',
      title: '消费端性能测试',
      cat: '性能与监控',
      desc: '读取指定条数消息并统计吞吐与 MB/s，可对比不同分区数、消费者数下的消费能力。',
      usage: 'kafka-consumer-perf-test.sh --bootstrap-server <b> --topic <t> --messages <n>',
      example: 'kafka-consumer-perf-test.sh --bootstrap-server localhost:9092 \\\n  --topic perf-test --messages 1000000 --group perf-consumer\n# 对比不同分区数下的吞吐\n# 关注 MB/s 与 rebalance 次数',
      tags: ['perf-test', '压测', 'consumer', '吞吐']
    },
    {
      cmd: 'zookeeper 模式与 KRaft 差异',
      title: '迁移前确认元数据模式',
      cat: 'KRaft 与集群',
      desc: '旧集群用 ZooKeeper 存元数据，新版本用 KRaft 内置仲裁。升级前必须确认集群模式，两者的启动参数和管理命令不同。',
      usage: '查看 server.properties 中 zookeeper.connect 或 process.roles',
      example: '# ZK 模式\nzookeeper.connect=zk1:2181,zk2:2181\n# KRaft 模式\nprocess.roles=broker,controller\ncontroller.quorum.voters=1@kafka1:9093,2@kafka2:9093 # node.id 必填',
      tags: ['kraft', 'zookeeper', '迁移', '元数据']
    }
  ];

  window.KafkaData = { CATS: CATS, COMMANDS: COMMANDS };
})();