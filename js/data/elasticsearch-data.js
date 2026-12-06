/* elasticsearch.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 elasticsearch.js 之前载入，挂到 window.ElasticsearchData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '集群与节点', '索引管理', '文档 CRUD', '查询 DSL', '聚合',
    '映射与分析器', '别名与模板', '快照与恢复', '安全与权限',
    '性能与排错', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'curl -X GET "localhost:9200"',
      title: '查看集群基本信息',
      cat: '集群与节点',
      desc: '访问根路径返回集群名、节点名、版本号和 Lucene 版本，是确认服务是否存活的第一个请求。',
      usage: 'curl -X GET "<host>:9200"',
      example: 'curl -X GET "localhost:9200"\n# 返回 name、cluster_name、version\n\ncurl -s "localhost:9200" | jq .\n# 用 jq 格式化输出',
      tags: ['9200', 'info', '版本', '存活', 'root']
    },
    {
      cmd: 'GET /_cluster/health',
      title: '查看集群健康状态',
      cat: '集群与节点',
      desc: '返回 green、yellow、red 三种状态及分片计数。level=indices 可下钻到每个索引，wait_for_status 可等待状态达标。',
      usage: 'GET /_cluster/health?level=<cluster|indices|shards>&pretty',
      example: 'curl -X GET "localhost:9200/_cluster/health?pretty"\n\n# 下钻到索引级别\ncurl -s "localhost:9200/_cluster/health?level=indices" | jq .\n\n# 等待恢复为 green，最多 30 秒\ncurl -X GET "localhost:9200/_cluster/health?wait_for_status=green&timeout=30s"',
      tags: ['health', 'green', 'yellow', 'red', '健康']
    },
    {
      cmd: 'GET /_cat/nodes',
      title: '列出节点',
      cat: '集群与节点',
      desc: '以表格形式显示节点角色、IP、堆内存、CPU 和负载。v 显示表头，h 只挑选需要的列。',
      usage: 'GET /_cat/nodes?v&h=<columns>',
      example: 'curl -X GET "localhost:9200/_cat/nodes?v"\n\n# 只看关键指标\ncurl -s "localhost:9200/_cat/nodes?v&h=name,ip,heap.percent,cpu,load_1m,master"\n\n# 按堆内存占用排序\ncurl -s "localhost:9200/_cat/nodes?v&s=heap.percent:desc"',
      tags: ['cat', 'nodes', '节点', 'heap', 'cpu']
    },
    {
      cmd: 'GET /_cat/health',
      title: '简洁健康信息',
      cat: '集群与节点',
      desc: '一行输出集群健康、节点数、分片数和未分配分片数，适合快速巡检或脚本采集。',
      usage: 'GET /_cat/health?v',
      example: 'curl -X GET "localhost:9200/_cat/health?v"\n\n# 关注 unassign 分片数\ncurl -s "localhost:9200/_cat/health?v&h=status,node.total,shards,unassign"',
      tags: ['cat', 'health', '巡检', '分片']
    },
    {
      cmd: 'GET /_cat/shards',
      title: '查看分片分布',
      cat: '集群与节点',
      desc: '列出每个索引的主分片和副本分片所在节点与状态。unassigned 分片会显示原因线索，是排错的第一步。',
      usage: 'GET /_cat/shards?v&h=<columns>',
      example: 'curl -X GET "localhost:9200/_cat/shards?v"\n\n# 只看未分配的分片\ncurl -s "localhost:9200/_cat/shards?v&h=index,shard,prirep,state,node&s=state" | grep UNASSIGNED\n\n# 只看某个索引\ncurl -s "localhost:9200/_cat/shards/logs-2026.12?v"',
      tags: ['cat', 'shards', '分片', 'unassigned', '副本']
    },
    {
      cmd: 'GET /_cat/allocation',
      title: '查看磁盘分配',
      cat: '集群与节点',
      desc: '显示各节点磁盘总量、已用、剩余和分片数。磁盘使用率超过水位线会触发分片迁移或只读。',
      usage: 'GET /_cat/allocation?v',
      example: 'curl -X GET "localhost:9200/_cat/allocation?v"\n\n# 按剩余空间排序\ncurl -s "localhost:9200/_cat/allocation?v&s=disk.avail:asc"\n# 关注 disk.percent 是否接近 85%',
      tags: ['cat', 'allocation', '磁盘', '水位', 'disk']
    },
    {
      cmd: 'GET /_nodes/stats',
      title: '节点运行统计',
      cat: '集群与节点',
      desc: '输出 JVM 堆、GC、线程池、索引与搜索吞吐等指标。可指定指标路径如 jvm、indices、thread_pool 缩小范围。',
      usage: 'GET /_nodes/stats/<metric>',
      example: 'curl -X GET "localhost:9200/_nodes/stats?pretty"\n\n# 只看 JVM 与线程池\ncurl -s "localhost:9200/_nodes/stats/jvm,thread_pool" | jq .\n\n# 查看 GC 次数与耗时\ncurl -s "localhost:9200/_nodes/stats/jvm?pretty" | jq ".nodes[].jvm.gc"',
      tags: ['nodes', 'stats', 'jvm', 'gc', '线程池']
    },
    {
      cmd: 'GET /_cluster/stats',
      title: '集群整体统计',
      cat: '集群与节点',
      desc: '汇总整个集群的节点、索引、文档、存储和查询缓存数据，适合做容量评估与监控上报。',
      usage: 'GET /_cluster/stats',
      example: 'curl -X GET "localhost:9200/_cluster/stats?pretty"\n\n# 只取文档数与存储大小\ncurl -s "localhost:9200/_cluster/stats" | jq "{docs: .indices.docs.count, size: .indices.store.size_in_bytes}"',
      tags: ['cluster', 'stats', '容量', '文档数', '存储']
    },
    {
      cmd: 'GET /_cat/indices',
      title: '列出全部索引',
      cat: '索引管理',
      desc: '显示索引健康、状态、主分片/副本数、文档数和存储大小。支持按名称通配和按列排序。',
      usage: 'GET /_cat/indices/<pattern>?v&h=<columns>&s=<sort>',
      example: 'curl -X GET "localhost:9200/_cat/indices?v"\n\n# 只看日志索引并按大小排序\ncurl -s "localhost:9200/_cat/indices/logs-*?v&h=index,docs.count,store.size&s=store.size:desc"\n\n# 统计索引总数\ncurl -s "localhost:9200/_cat/indices?h=index" | wc -l',
      tags: ['cat', 'indices', '索引列表', '文档数', '大小']
    },
    {
      cmd: 'PUT /<index>',
      title: '创建索引',
      cat: '索引管理',
      desc: '显式创建索引并同时指定主分片数、副本数和映射。生产环境建议通过索引模板统一管理，而不是手工创建。',
      usage: 'PUT /<index> { "settings": {...}, "mappings": {...} }',
      example: 'curl -X PUT "localhost:9200/books" -H "Content-Type: application/json" -d \'{\n  "settings": { "number_of_shards": 3, "number_of_replicas": 1 },\n  "mappings": { "properties": { "title": { "type": "text" }, "isbn": { "type": "keyword" } } }\n}\'\n\n# 验证是否创建成功\ncurl -s "localhost:9200/_cat/indices/books?v"',
      tags: ['create', 'index', '创建索引', 'settings', 'mappings']
    },
    {
      cmd: 'DELETE /<index>',
      title: '删除索引',
      cat: '索引管理',
      desc: '删除索引及其中全部文档，操作不可恢复。支持逗号分隔多个索引和通配符，执行前务必确认名称。',
      usage: 'DELETE /<index>[,<index2>]',
      example: 'curl -X DELETE "localhost:9200/books"\n\n# 批量删除某一类索引\ncurl -X DELETE "localhost:9200/logs-2025.*"\n\n# 危险：删除全部索引前先列出来\ncurl -s "localhost:9200/_cat/indices?h=index"',
      tags: ['delete', '删除索引', '危险', '通配符']
    },
    {
      cmd: 'GET /<index>/_mapping',
      title: '查看索引映射',
      cat: '索引管理',
      desc: '返回字段类型、分词器、是否索引等定义，是排查字段类型冲突和 aggregatable 问题的主要依据。',
      usage: 'GET /<index>/_mapping',
      example: 'curl -X GET "localhost:9200/books/_mapping?pretty"\n\n# 只看字段名和类型\ncurl -s "localhost:9200/books/_mapping" | jq ".books.mappings.properties | map_values(.type)"',
      tags: ['mapping', '映射', '字段类型', '分词器']
    },
    {
      cmd: 'GET /<index>/_settings',
      title: '查看索引设置',
      cat: '索引管理',
      desc: '查看分片数、副本数、刷新间隔等配置。number_of_shards 创建后不可修改，副本数可动态调整。',
      usage: 'GET /<index>/_settings',
      example: 'curl -X GET "localhost:9200/books/_settings?pretty"\n\n# 只看副本数和刷新间隔\ncurl -s "localhost:9200/books/_settings" | jq ".books.settings.index | {number_of_replicas, refresh_interval}"',
      tags: ['settings', '设置', '副本', 'refresh_interval']
    },
    {
      cmd: 'PUT /<index>/_settings',
      title: '动态修改设置',
      cat: '索引管理',
      desc: '运行时调整副本数、刷新间隔等可动态参数。大批量导入前把 refresh_interval 设为 -1 可显著提升写入速度。',
      usage: 'PUT /<index>/_settings { "index": {...} }',
      example: 'curl -X PUT "localhost:9200/books/_settings" -H "Content-Type: application/json" -d \'{\n  "index.number_of_replicas": 2,\n  "index.refresh_interval": "30s"\n}\'\n\n# 导入期间关闭自动刷新\ncurl -X PUT "localhost:9200/books/_settings" -d \'{"index.refresh_interval": "-1"}\'',
      tags: ['settings', '动态', '副本', '刷新间隔', '导入']
    },
    {
      cmd: 'POST /<index>/_refresh',
      title: '手动刷新索引',
      cat: '索引管理',
      desc: '强制把内存中的写入落到可搜索段，使新文档立即可查。写入后立刻查询的场景才需要，平时由自动刷新处理。',
      usage: 'POST /<index>/_refresh',
      example: 'curl -X POST "localhost:9200/books/_refresh"\n\n# 刷新后立刻能搜到\ncurl -s "localhost:9200/books/_search?q=elasticsearch"',
      tags: ['refresh', '刷新', '实时', '可搜索']
    },
    {
      cmd: 'POST /<index>/_flush',
      title: '刷盘并清空事务日志',
      cat: '索引管理',
      desc: '把内存缓冲写入 Lucene 段并提交 translog，降低节点异常时的恢复时间。频繁调用会带来额外 IO 开销。',
      usage: 'POST /<index>/_flush',
      example: 'curl -X POST "localhost:9200/books/_flush"\n\n# 刷新全部索引\ncurl -X POST "localhost:9200/_flush"\n\n# 查看 translog 大小\ncurl -s "localhost:9200/books/_stats/translog?pretty" | jq ".indices.books.translog"',
      tags: ['flush', 'translog', '刷盘', '持久化']
    },
    {
      cmd: 'POST /<index>/_forcemerge',
      title: '合并段文件',
      cat: '索引管理',
      desc: '把多个 Lucene 段合并成更少的段，减少文件句柄并回收已删除文档空间。只读索引才适合合并，过程中 IO 很高。',
      usage: 'POST /<index>/_forcemerge?max_num_segments=<n>',
      example: 'curl -X POST "localhost:9200/books/_forcemerge?max_num_segments=1"\n\n# 只合并已删除文档较多的段\ncurl -X POST "localhost:9200/books/_forcemerge?only_expunge_deletes=true"\n\n# 合并前确认段数量\ncurl -s "localhost:9200/_cat/segments/books?v"',
      tags: ['forcemerge', '段合并', 'segment', '只读', 'IO']
    },
    {
      cmd: 'POST /<index>/_open',
      title: '打开与关闭索引',
      cat: '索引管理',
      desc: '关闭索引后释放内存和文件句柄但保留磁盘数据，不能读写；重新打开即可恢复。适合归档不再查询的索引。',
      usage: 'POST /<index>/_close | POST /<index>/_open',
      example: 'curl -X POST "localhost:9200/logs-2025.01/_close"\n\n# 恢复使用\ncurl -X POST "localhost:9200/logs-2025.01/_open"\n\n# 查看关闭状态的索引\ncurl -s "localhost:9200/_cat/indices?v&h=index,status" | grep close',
      tags: ['open', 'close', '关闭索引', '归档', '释放内存']
    },
    {
      cmd: 'PUT /<index>/_doc/<id>',
      title: '按 ID 写入文档',
      cat: '文档 CRUD',
      desc: '指定文档 ID 写入，ID 已存在时整体覆盖。返回 result 为 created 或 updated，版本号随之递增。',
      usage: 'PUT /<index>/_doc/<id>',
      example: 'curl -X PUT "localhost:9200/books/_doc/1" -H "Content-Type: application/json" -d \'{\n  "title": "Elasticsearch 实战",\n  "price": 89\n}\'\n\n# 覆盖同 ID 文档\ncurl -X PUT "localhost:9200/books/_doc/1" -d \'{"title": "Elasticsearch 实战 第2版", "price": 99}\'',
      tags: ['index', '写入', '文档', 'PUT', '覆盖']
    },
    {
      cmd: 'POST /<index>/_doc',
      title: '自动生成 ID 写入',
      cat: '文档 CRUD',
      desc: '不指定 ID 时由 ES 生成唯一 ID，适合日志类只追加的数据。用 POST 而非 PUT。',
      usage: 'POST /<index>/_doc',
      example: 'curl -X POST "localhost:9200/logs/_doc" -H "Content-Type: application/json" -d \'{\n  "level": "info",\n  "msg": "service started",\n  "@timestamp": "2026-12-05T10:00:00Z"\n}\'\n\n# 返回结果中的 _id 即自动生成的 ID',
      tags: ['create', '自动ID', '日志', '追加']
    },
    {
      cmd: 'GET /<index>/_doc/<id>',
      title: '按 ID 读取文档',
      cat: '文档 CRUD',
      desc: '实时读取单条文档，默认从 translog 取最新版本。加 _source=false 只看元数据，加 _source_includes 过滤字段。',
      usage: 'GET /<index>/_doc/<id>',
      example: 'curl -X GET "localhost:9200/books/_doc/1?pretty"\n\n# 只返回指定字段\ncurl -s "localhost:9200/books/_doc/1?_source_includes=title,price" | jq ._source\n\n# 不存在时返回 found:false',
      tags: ['get', '读取', '文档', '实时', '_source']
    },
    {
      cmd: 'POST /<index>/_update/<id>',
      title: '部分更新文档',
      cat: '文档 CRUD',
      desc: '用 doc 传入要修改的字段做局部更新，其余字段保持不变。脚本更新用 script，可做自增等计算。',
      usage: 'POST /<index>/_update/<id>',
      example: 'curl -X POST "localhost:9200/books/_update/1" -H "Content-Type: application/json" -d \'{\n  "doc": { "price": 79 }\n}\'\n\n# 用脚本让销量自增\ncurl -X POST "localhost:9200/books/_update/1" -d \'{"script": {"source": "ctx._source.sales += params.n", "params": {"n": 1}}}\'',
      tags: ['update', '部分更新', 'script', '脚本', '自增']
    },
    {
      cmd: 'DELETE /<index>/_doc/<id>',
      title: '删除文档',
      cat: '文档 CRUD',
      desc: '按 ID 删除单条文档，返回 result 为 deleted。重复删除返回 not_found，但版本号仍会增加。',
      usage: 'DELETE /<index>/_doc/<id>',
      example: 'curl -X DELETE "localhost:9200/books/_doc/1"\n\n# 确认已删除\ncurl -s "localhost:9200/books/_doc/1" | jq .found\n\n# 批量删除请用 _delete_by_query',
      tags: ['delete', '删除文档', 'not_found', '按ID']
    },
    {
      cmd: 'POST /_bulk',
      title: '批量写入与删除',
      cat: '文档 CRUD',
      desc: '一次请求执行多条 index、create、update、delete。请求体必须是 NDJSON，每行一个 JSON 且末尾要有换行。',
      usage: 'POST /_bulk  (NDJSON: action 行 + 数据行)',
      example: 'curl -X POST "localhost:9200/_bulk" -H "Content-Type: application/x-ndjson" --data-binary @bulk.ndjson\n\n# bulk.ndjson 内容示例\n# {"index":{"_index":"books","_id":"1"}}\n# {"title":"A"}\n# {"delete":{"_index":"books","_id":"2"}}',
      tags: ['bulk', '批量', 'NDJSON', '导入', '性能']
    },
    {
      cmd: 'GET /_mget',
      title: '批量按 ID 读取',
      cat: '文档 CRUD',
      desc: '一次请求读取多个文档，可跨索引。比循环单条 GET 少很多网络往返，适合详情页批量补数据。',
      usage: 'GET /_mget  { "docs": [ { "_index": ..., "_id": ... } ] }',
      example: 'curl -X GET "localhost:9200/_mget" -H "Content-Type: application/json" -d \'{\n  "docs": [\n    { "_index": "books", "_id": "1" },\n    { "_index": "books", "_id": "2" }\n  ]\n}\'\n# 一次读取多条文档\n\n# 同一索引可简写为 ids\ncurl -s "localhost:9200/books/_mget" -d \'{"ids": ["1", "2", "3"]}\'',
      tags: ['mget', '批量读取', '多文档', '跨索引']
    },
    {
      cmd: 'PUT /<index>/_create/<id>',
      title: '仅新建不覆盖',
      cat: '文档 CRUD',
      desc: '仅当 ID 不存在时才写入，已存在返回 409 version_conflict。适合需要防止重复写入的场景。',
      usage: 'PUT /<index>/_create/<id>',
      example: 'curl -X PUT "localhost:9200/books/_create/1" -H "Content-Type: application/json" -d \'{"title": "A"}\'\n\n# 再次执行会返回 409\ncurl -X PUT "localhost:9200/books/_create/1" -d \'{"title": "B"}\'',
      tags: ['create', '幂等', '防重复', '409', 'conflict']
    },
    {
      cmd: 'GET /<index>/_search',
      title: '基础搜索',
      cat: '查询 DSL',
      desc: '执行查询 DSL 的入口。q 参数用于简单查询字符串，请求体用于完整 DSL，生产环境推荐请求体写法。',
      usage: 'GET /<index>/_search  { "query": {...} }',
      example: 'curl -X GET "localhost:9200/books/_search?pretty" -H "Content-Type: application/json" -d \'{\n  "query": { "match_all": {} }\n}\'\n\n# URL 参数简写\ncurl -s "localhost:9200/books/_search?q=title:elasticsearch&size=5"',
      tags: ['search', '查询', 'DSL', 'match_all']
    },
    {
      cmd: '"query": { "match": {...} }',
      title: 'match 分词匹配',
      cat: '查询 DSL',
      desc: '对查询词分词后再匹配，是全文检索最常用的查询。operator=and 要求所有词都命中。',
      usage: '"query": { "match": { "<field>": { "query": "...", "operator": "and" } } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "match": { "title": "elasticsearch 实战" } }\n}\'\n\n# 要求两个词都出现\ncurl -s "localhost:9200/books/_search" -d \'{"query": {"match": {"title": {"query": "elasticsearch 实战", "operator": "and"}}}}\'',
      tags: ['match', '分词', '全文检索', 'operator']
    },
    {
      cmd: '"term": {...}',
      title: 'term 精确匹配',
      cat: '查询 DSL',
      desc: '不对查询词分词，直接匹配倒排索引中的词项。适合 keyword、数值、布尔等精确字段；text 字段慎用。',
      usage: '"query": { "term": { "<field>": "<value>" } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "term": { "status": "published" } }\n}\'\n\n# terms 可匹配多个值\ncurl -s "localhost:9200/books/_search" -d \'{"query": {"terms": {"status": ["published", "draft"]}}}\'',
      tags: ['term', '精确匹配', 'keyword', 'terms']
    },
    {
      cmd: '"range": {...}',
      title: 'range 范围查询',
      cat: '查询 DSL',
      desc: '按数值、日期或字符串区间过滤，支持 gt、gte、lt、lte。日期可用 now-7d 这类表达式。',
      usage: '"query": { "range": { "<field>": { "gte": ..., "lte": ... } } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "range": { "price": { "gte": 50, "lte": 100 } } }\n}\'\n\n# 最近 7 天的日志\ncurl -s "localhost:9200/logs/_search" -d \'{"query": {"range": {"@timestamp": {"gte": "now-7d/d"}}}}\'',
      tags: ['range', '范围', '日期', 'now-7d', '数值']
    },
    {
      cmd: '"bool": {...}',
      title: 'bool 组合查询',
      cat: '查询 DSL',
      desc: '用 must、should、must_not、filter 组合多个条件。filter 不参与打分，有缓存，过滤场景应优先使用。',
      usage: '"query": { "bool": { "must": [...], "filter": [...], "should": [...], "must_not": [...] } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "bool": {\n    "must": [{ "match": { "title": "elasticsearch" } }],\n    "filter": [{ "term": { "status": "published" } }],\n    "must_not": [{ "term": { "tags": "deprecated" } }]\n  } }\n}\'\n# must 参与打分，filter 只过滤且有缓存\n\n# 至少满足一个 should\ncurl -s "localhost:9200/books/_search" -d \'{"query": {"bool": {"should": [{"term": {"tags": "sale"}}, {"term": {"tags": "new"}}], "minimum_should_match": 1}}}\'',
      tags: ['bool', 'must', 'filter', 'should', 'must_not', '组合']
    },
    {
      cmd: '"wildcard": {...}',
      title: 'wildcard 通配查询',
      cat: '查询 DSL',
      desc: '支持 * 和 ? 的模式匹配，前缀固定时可走索引优化。前导通配符代价高，避免在大索引上滥用。',
      usage: '"query": { "wildcard": { "<field>": "<pattern>" } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "wildcard": { "isbn": "978-*" } }\n}\'\n\n# 单字符用 ?\ncurl -s "localhost:9200/books/_search" -d \'{"query": {"wildcard": {"code": "A?C"}}}\'',
      tags: ['wildcard', '通配符', '前缀', '模式']
    },
    {
      cmd: '"exists": {...}',
      title: 'exists 字段存在',
      cat: '查询 DSL',
      desc: '匹配指定字段存在且非 null 的文档。常用于补数据、排查缺失字段或统计完整度。',
      usage: '"query": { "exists": { "field": "<field>" } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "exists": { "field": "isbn" } }\n}\'\n\n# 反向：缺少 isbn 的文档\ncurl -s "localhost:9200/books/_search" -d \'{"query": {"bool": {"must_not": [{"exists": {"field": "isbn"}}]}}}\'',
      tags: ['exists', '字段存在', '缺失', 'null']
    },
    {
      cmd: '"prefix": {...}',
      title: 'prefix 前缀查询',
      cat: '查询 DSL',
      desc: '匹配以指定前缀开头的词项，不做分词。适合编号、用户名等 keyword 字段，比 wildcard 更高效。',
      usage: '"query": { "prefix": { "<field>": "<prefix>" } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "query": { "prefix": { "isbn": "978-7" } }\n}\'\n\n# 自动补全场景也可用 completion suggester',
      tags: ['prefix', '前缀', 'keyword', '高效']
    },
    {
      cmd: '"_source": [...]',
      title: '过滤返回字段',
      cat: '查询 DSL',
      desc: '用 _source 指定返回哪些字段，减少网络传输。includes 与 excludes 可组合，也支持通配符。',
      usage: '"_source": { "includes": [...], "excludes": [...] }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "_source": ["title", "price"],\n  "query": { "match_all": {} }\n}\'\n\n# 排除大字段\ncurl -s "localhost:9200/books/_search" -d \'{"_source": {"excludes": ["content", "raw"]}, "query": {"match_all": {}}}\'',
      tags: ['_source', '字段过滤', 'includes', 'excludes', '带宽']
    },
    {
      cmd: '"from": 0, "size": 10',
      title: '分页查询',
      cat: '查询 DSL',
      desc: 'from 是偏移量，size 是每页条数，默认 0 和 10。深分页代价高，超过一万条应改用 search_after 或 scroll。',
      usage: '"_source": {...}, "from": <offset>, "size": <count>',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "from": 20,\n  "size": 10,\n  "query": { "match_all": {} }\n}\'\n\n# 深分页会受 index.max_result_window 限制',
      tags: ['from', 'size', '分页', '深分页', 'offset']
    },
    {
      cmd: '"sort": [...]',
      title: '排序',
      cat: '查询 DSL',
      desc: '按字段排序，可指定 asc/desc 和缺失值处理。text 字段不能直接排序，需用 keyword 子字段或 fielddata。',
      usage: '"_source": [...], "sort": [ { "<field>": { "order": "desc" } } ]',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "sort": [\n    { "price": { "order": "desc" } },\n    { "publish_date": "desc" }\n  ],\n  "query": { "match_all": {} }\n}\'\n# 多字段排序，前一个相同时按后一个\n\n# 缺失值排最后\ncurl -s "localhost:9200/books/_search" -d \'{"sort": [{"rating": {"order": "desc", "missing": "_last"}}], "query": {"match_all": {}}}\'',
      tags: ['sort', '排序', 'order', 'keyword', '多字段']
    },
    {
      cmd: '"track_total_hits": true',
      title: '精确统计命中总数',
      cat: '查询 DSL',
      desc: '默认只精确统计到 10000 条，超过则返回关系 gte。设为 true 可精确统计，设为整数则在该阈值内精确。',
      usage: '"track_total_hits": true | <number>',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "track_total_hits": true,\n  "size": 0,\n  "query": { "match_all": {} }\n}\'\n\n# 只关心是否超过 10 万\ncurl -s "localhost:9200/books/_search" -d \'{"track_total_hits": 100000, "size": 0}\'',
      tags: ['track_total_hits', '总数', '10000', 'hits.total']
    },
    {
      cmd: '"aggs": { "by_x": { "terms": {...} } }',
      title: 'terms 分组聚合',
      cat: '聚合',
      desc: '按字段值分组统计，类似 SQL 的 GROUP BY。size 控制返回桶数，order 可按 _count 或子聚合排序。',
      usage: '"aggs": { "<name>": { "terms": { "field": "<keyword>", "size": <n> } } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "size": 0,\n  "aggs": {\n    "by_status": { "terms": { "field": "status", "size": 10 } }\n  }\n}\'\n# size:0 只返回聚合结果\n\n# 按分组数量升序\ncurl -s "localhost:9200/books/_search" -d \'{"size": 0, "aggs": {"by_status": {"terms": {"field": "status", "order": {"_count": "asc"}}}}}\'',
      tags: ['aggs', 'terms', '分组', 'GROUP BY', '桶']
    },
    {
      cmd: '"date_histogram": {...}',
      title: '按时间分桶',
      cat: '聚合',
      desc: '按固定时间间隔（如 day、hour、1h）分桶，常用于趋势图和按天统计。需配合 date 类型字段。',
      usage: '"aggs": { "<name>": { "date_histogram": { "field": "<date>", "calendar_interval": "day" } } }',
      example: 'curl -s "localhost:9200/logs/_search" -d \'{\n  "size": 0,\n  "aggs": { "per_day": {\n    "date_histogram": { "field": "@timestamp", "calendar_interval": "day" },\n    "aggs": { "avg_latency": { "avg": { "field": "latency" } } }\n  } }\n}\'\n# 每天一个桶并计算平均延迟\n\n# 按小时统计\ncurl -s "localhost:9200/logs/_search" -d \'{"size": 0, "aggs": {"per_hour": {"date_histogram": {"field": "@timestamp", "fixed_interval": "1h"}}}}\'',
      tags: ['date_histogram', '时间分桶', '趋势', 'calendar_interval']
    },
    {
      cmd: '"avg": { "field": ... }',
      title: '平均值聚合',
      cat: '聚合',
      desc: '计算数值字段的平均值，返回 value 和文档数。字段缺失的文档会被忽略，可用 missing 指定默认值。',
      usage: '"aggs": { "<name>": { "avg": { "field": "<number>" } } }',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "size": 0,\n  "aggs": { "avg_price": { "avg": { "field": "price" } } }\n}\'\n\n# 缺失按 0 计算\ncurl -s "localhost:9200/books/_search" -d \'{"size":0,"aggs":{"avg_price":{"avg":{"field":"price","missing":0}}}}\'',
      tags: ['avg', '平均', '数值', 'missing']
    },
    {
      cmd: '"sum": { "field": ... }',
      title: '求和聚合',
      cat: '聚合',
      desc: '对数值字段求和，常与 terms、date_histogram 嵌套做分组小计。',
      usage: '"aggs": { "<name>": { "sum": { "field": "<number>" } } }',
      example: 'curl -s "localhost:9200/orders/_search" -H "Content-Type: application/json" -d \'{\n  "size": 0,\n  "aggs": {\n    "total_amount": { "sum": { "field": "amount" } }\n  }\n}\'\n# 全量求和\n\n# 按状态分组小计\ncurl -s "localhost:9200/orders/_search" -d \'{"size": 0, "aggs": {"by_status": {"terms": {"field": "status"}, "aggs": {"sum_amount": {"sum": {"field": "amount"}}}}}}\'',
      tags: ['sum', '求和', '小计', '数值']
    },
    {
      cmd: '"cardinality": { "field": ... }',
      title: '去重计数',
      cat: '聚合',
      desc: '估算不同值的数量，类似 COUNT(DISTINCT)。基于 HyperLogLog，结果是近似值，precision_threshold 可提高小基数精度。',
      usage: '"aggs": { "<name>": { "cardinality": { "field": "<field>", "precision_threshold": <n> } } }',
      example: 'curl -s "localhost:9200/logs/_search" -H "Content-Type: application/json" -d \'{\n  "size": 0,\n  "aggs": {\n    "unique_users": { "cardinality": { "field": "user_id", "precision_threshold": 1000 } }\n  }\n}\'\n# 估算 UV，结果可能有少量误差\n\n# 每个渠道的去重用户数\ncurl -s "localhost:9200/logs/_search" -d \'{"size": 0, "aggs": {"by_channel": {"terms": {"field": "channel"}, "aggs": {"uv": {"cardinality": {"field": "user_id"}}}}}}\'',
      tags: ['cardinality', '去重', 'distinct', '近似', 'UV']
    },
    {
      cmd: '"nested": {...}',
      title: '嵌套文档聚合',
      cat: '聚合',
      desc: '对 nested 类型字段聚合需先用 nested 聚合进入子文档，再用子聚合统计。否则会把整个数组当成一个文档。',
      usage: '"aggs": { "<name>": { "nested": { "path": "<nested_field>" }, "aggs": {...} } }',
      example: 'curl -s "localhost:9200/orders/_search" -d \'{\n  "size": 0,\n  "aggs": { "items": {\n    "nested": { "path": "items" },\n    "aggs": { "by_sku": { "terms": { "field": "items.sku" } } }\n  } }\n}\'\n# 直接对 items.sku 聚合会得到错误结果\n\n# 统计嵌套商品的平均价格\ncurl -s "localhost:9200/orders/_search" -d \'{"size": 0, "aggs": {"items": {"nested": {"path": "items"}, "aggs": {"avg_price": {"avg": {"field": "items.price"}}}}}}\'',
      tags: ['nested', '嵌套', '子文档', 'path', '聚合']
    },
    {
      cmd: '"percentiles": {...}',
      title: '百分位统计',
      cat: '聚合',
      desc: '统计 p50、p95、p99 等分位值，是分析延迟分布的关键。percents 可自定义需要的分位点。',
      usage: '"aggs": { "<name>": { "percentiles": { "field": "<number>", "percents": [50, 95, 99] } } }',
      example: 'curl -s "localhost:9200/logs/_search" -H "Content-Type: application/json" -d \'{\n  "size": 0,\n  "aggs": {\n    "latency_pct": { "percentiles": { "field": "latency", "percents": [50, 95, 99] } }\n  }\n}\'\n# 得到 p50/p95/p99 延迟\n\n# 按接口分别统计\ncurl -s "localhost:9200/logs/_search" -d \'{"size": 0, "aggs": {"by_api": {"terms": {"field": "api"}, "aggs": {"p99": {"percentiles": {"field": "latency", "percents": [99]}}}}}}\'',
      tags: ['percentiles', '百分位', 'p95', 'p99', '延迟']
    },
    {
      cmd: '"filter": {...} 聚合',
      title: '过滤后聚合',
      cat: '聚合',
      desc: '在聚合内部先按条件筛选再统计，等价于带 WHERE 的分组。多个 filter 分支可放进 filters 聚合一次算完。',
      usage: '"aggs": { "<name>": { "filter": { "term": {...} }, "aggs": {...} } }',
      example: 'curl -s "localhost:9200/orders/_search" -d \'{\n  "size": 0,\n  "aggs": { "paid": {\n    "filter": { "term": { "status": "paid" } },\n    "aggs": { "total": { "sum": { "field": "amount" } } }\n  } }\n}\'\n# 只统计已支付订单金额\n\n# filters 一次算多个分支\ncurl -s "localhost:9200/orders/_search" -d \'{"size": 0, "aggs": {"split": {"filters": {"filters": {"paid": {"term": {"status": "paid"}}, "refund": {"term": {"status": "refund"}}}}}}}\'',
      tags: ['filter', '过滤聚合', 'WHERE', 'filters', '条件']
    },
    {
      cmd: 'PUT /<index>/_mapping',
      title: '新增字段映射',
      cat: '映射与分析器',
      desc: '为已有索引增加新字段的类型定义。已有字段的类型不能修改，只能通过 reindex 重建索引。',
      usage: 'PUT /<index>/_mapping { "properties": { "<field>": { "type": ... } } }',
      example: 'curl -X PUT "localhost:9200/books/_mapping" -H "Content-Type: application/json" -d \'{\n  "properties": {\n    "rating": { "type": "float" },\n    "stock": { "type": "integer" }\n  }\n}\'\n# 只能新增字段，不能改已有字段类型\n\n# 新增后确认\ncurl -s "localhost:9200/books/_mapping" | jq ".books.mappings.properties.rating"',
      tags: ['mapping', '新增字段', 'type', '不可修改']
    },
    {
      cmd: '"type": "text" / "keyword"',
      title: 'text 与 keyword 区别',
      cat: '映射与分析器',
      desc: 'text 会分词用于全文检索，不能直接聚合排序；keyword 不分词，适合精确匹配、聚合和排序。可同时用 fields 保留两种。',
      usage: '"<field>": { "type": "text", "fields": { "keyword": { "type": "keyword" } } }',
      example: 'curl -X PUT "localhost:9200/books/_mapping" -H "Content-Type: application/json" -d \'{\n  "properties": {\n    "title": {\n      "type": "text",\n      "fields": { "keyword": { "type": "keyword", "ignore_above": 256 } }\n    }\n  }\n}\'\n\n# 聚合和排序用 title.keyword',
      tags: ['text', 'keyword', '分词', '聚合', 'multi-field']
    },
    {
      cmd: '"analyzer": "..."',
      title: '指定分析器',
      cat: '映射与分析器',
      desc: '为字段指定索引和搜索时使用的分析器。中文推荐 ik_max_word 建索引、ik_smart 搜索；英文常用 standard 或 english。',
      usage: '"<field>": { "type": "text", "analyzer": "<name>", "search_analyzer": "<name>" }',
      example: 'curl -X PUT "localhost:9200/books/_mapping" -d \'{\n  "properties": { "title": {\n    "type": "text",\n    "analyzer": "ik_max_word",\n    "search_analyzer": "ik_smart"\n  } }\n}\'\n# 建索引用细粒度，搜索用粗粒度\n\n# 验证分词结果\ncurl -s "localhost:9200/books/_analyze" -d \'{"field": "title", "text": "中文分词"}\'',
      tags: ['analyzer', '分析器', 'search_analyzer', 'ik', '分词']
    },
    {
      cmd: 'ik_max_word / ik_smart',
      title: 'IK 中文分词',
      cat: '映射与分析器',
      desc: 'IK 插件提供的中文分词器。ik_max_word 细粒度拆分覆盖更多召回，ik_smart 粗粒度更省索引空间。',
      usage: '"analyzer": "ik_max_word" | "ik_smart"',
      example: 'curl -X PUT "localhost:9200/books" -H "Content-Type: application/json" -d \'{\n  "mappings": {\n    "properties": {\n      "title": { "type": "text", "analyzer": "ik_max_word", "search_analyzer": "ik_smart" }\n    }\n  }\n}\'\n\n# 未安装插件时会报 analyzer [ik_max_word] not found',
      tags: ['ik', '中文分词', '插件', 'ik_max_word', 'ik_smart']
    },
    {
      cmd: 'GET /_analyze',
      title: '测试分词效果',
      cat: '映射与分析器',
      desc: '直接查看文本被分析器切分成哪些词项，用于验证分词器、自定义词典和搜索召回是否符合预期。',
      usage: 'GET /_analyze { "analyzer": "<name>", "text": "..." }',
      example: 'curl -X GET "localhost:9200/_analyze" -H "Content-Type: application/json" -d \'{\n  "analyzer": "ik_max_word",\n  "text": "Elasticsearch 中文分词测试"\n}\'\n\n# 也可指定索引和字段\ncurl -s "localhost:9200/books/_analyze" -d \'{"field": "title", "text": "全文检索"}\'',
      tags: ['_analyze', '分词', 'analyzer', '调试', '词典']
    },
    {
      cmd: '"dynamic": "strict"',
      title: '动态映射策略',
      cat: '映射与分析器',
      desc: 'dynamic 控制未定义字段的处理：true 自动加字段，false 忽略但保留在 _source，strict 直接拒绝写入。生产建议 strict。',
      usage: '"mappings": { "dynamic": "<true|false|strict>", "properties": {...} }',
      example: 'curl -X PUT "localhost:9200/books" -H "Content-Type: application/json" -d \'{\n  "mappings": {\n    "dynamic": "strict",\n    "properties": { "title": { "type": "text" } }\n  }\n}\'\n\n# 写入未定义字段会报 strict_dynamic_mapping_exception',
      tags: ['dynamic', '动态映射', 'strict', '自动字段', '防脏数据']
    },
    {
      cmd: '"fields": { "keyword": {...} }',
      title: '多字段 multi-field',
      cat: '映射与分析器',
      desc: '同一个原始值建立多种索引方式，例如 text 用于搜索、keyword 用于聚合排序。字段名以点号访问。',
      usage: '"<field>": { "type": "text", "fields": { "raw": { "type": "keyword" } } }',
      example: 'curl -X PUT "localhost:9200/books/_mapping" -H "Content-Type: application/json" -d \'{\n  "properties": {\n    "author": {\n      "type": "text",\n      "fields": { "raw": { "type": "keyword" } }\n    }\n  }\n}\'\n\n# 搜索用 author，聚合排序用 author.raw',
      tags: ['multi-field', 'fields', 'keyword', '聚合', '排序']
    },
    {
      cmd: 'POST /_aliases',
      title: '新增或删除别名',
      cat: '别名与模板',
      desc: '别名让应用只依赖固定名称，底层索引可随时重建切换。一个别名可指向多个索引，也能带 filter 做逻辑隔离。',
      usage: 'POST /_aliases { "actions": [ { "add": {...} }, { "remove": {...} } ] }',
      example: 'curl -X POST "localhost:9200/_aliases" -H "Content-Type: application/json" -d \'{\n  "actions": [\n    { "add": { "index": "books-v2", "alias": "books" } },\n    { "remove": { "index": "books-v1", "alias": "books" } }\n  ]\n}\'\n\n# 查看别名指向\ncurl -s "localhost:9200/_cat/aliases/books?v"',
      tags: ['alias', '别名', '原子切换', '零停机', '重建索引']
    },
    {
      cmd: 'PUT /<index>/_alias/<name>',
      title: '为单个索引加别名',
      cat: '别名与模板',
      desc: '给一个索引绑定别名，可带 routing 或 filter。适合按租户或环境做逻辑隔离，而不复制数据。',
      usage: 'PUT /<index>/_alias/<alias>',
      example: 'curl -X PUT "localhost:9200/books-v2/_alias/books"\n\n# 带过滤条件，只暴露已发布文档\ncurl -X PUT "localhost:9200/books/_alias/public_books" -H "Content-Type: application/json" -d \'{"filter": {"term": {"status": "published"}}}\'',
      tags: ['alias', '单索引', 'filter', 'routing', '逻辑隔离']
    },
    {
      cmd: 'GET /_cat/aliases',
      title: '查看全部别名',
      cat: '别名与模板',
      desc: '列出别名与索引的对应关系，切换索引后用于确认流量是否已指向新索引。',
      usage: 'GET /_cat/aliases/<alias>?v',
      example: 'curl -X GET "localhost:9200/_cat/aliases?v"\n\n# 只看某个别名\ncurl -s "localhost:9200/_cat/aliases/books?v&h=alias,index"\n\n# 检查是否存在写别名\ncurl -s "localhost:9200/_cat/aliases" | grep -w write',
      tags: ['cat', 'aliases', '别名列表', '指向']
    },
    {
      cmd: 'PUT /_index_template/<name>',
      title: '创建索引模板',
      cat: '别名与模板',
      desc: '按 index_patterns 匹配新建索引并自动套用 settings、mappings 和别名。新版本推荐用可组合的 index template。',
      usage: 'PUT /_index_template/<name> { "index_patterns": [...], "template": {...} }',
      example: 'curl -X PUT "localhost:9200/_index_template/logs" -d \'{\n  "index_patterns": ["logs-*"],\n  "template": {\n    "settings": { "number_of_shards": 2 },\n    "aliases": { "logs": {} }\n  }\n}\'\n# 新建 logs-* 索引会自动套用\n\n# 先模拟最终配置再创建\ncurl -s "localhost:9200/_index_template/_simulate_index/logs-2026.12.05" | jq .',
      tags: ['index_template', '索引模板', 'index_patterns', '自动套用']
    },
    {
      cmd: 'PUT /_component_template/<name>',
      title: '创建组件模板',
      cat: '别名与模板',
      desc: '组件模板存放可复用的 mappings 或 settings 片段，再由 index template 通过 composed_of 组合，减少重复配置。',
      usage: 'PUT /_component_template/<name> { "template": {...} }',
      example: 'curl -X PUT "localhost:9200/_component_template/base_mapping" -H "Content-Type: application/json" -d \'{\n  "template": {\n    "mappings": { "properties": { "tenant": { "type": "keyword" } } }\n  }\n}\'\n\n# 在索引模板中引用\ncurl -X PUT "localhost:9200/_index_template/logs" -d \'{"index_patterns":["logs-*"],"composed_of":["base_mapping"]}\'',
      tags: ['component_template', '组件模板', 'composed_of', '复用']
    },
    {
      cmd: 'PUT /_snapshot/<repo>',
      title: '注册快照仓库',
      cat: '快照与恢复',
      desc: '先注册共享文件系统、S3 等仓库，才能创建快照。path.repo 需在 elasticsearch.yml 中提前配置并重启节点。',
      usage: 'PUT /_snapshot/<repo> { "type": "fs", "settings": { "location": "..." } }',
      example: 'curl -X PUT "localhost:9200/_snapshot/backup" -H "Content-Type: application/json" -d \'{\n  "type": "fs",\n  "settings": { "location": "/mnt/backups/es", "compress": true }\n}\'\n\n# 验证仓库可用\ncurl -X POST "localhost:9200/_snapshot/backup/_verify"',
      tags: ['snapshot', '仓库', 'fs', 'path.repo', 'S3']
    },
    {
      cmd: 'PUT /_snapshot/<repo>/<snap>',
      title: '创建快照',
      cat: '快照与恢复',
      desc: '对指定索引做快照，省略 indices 表示全部。wait_for_completion=false 时返回任务 ID，可异步查询进度。',
      usage: 'PUT /_snapshot/<repo>/<snapshot>?wait_for_completion=<bool>',
      example: 'curl -X PUT "localhost:9200/_snapshot/backup/snap-20261205?wait_for_completion=true" -H "Content-Type: application/json" -d \'{\n  "indices": "books,logs-*",\n  "ignore_unavailable": true,\n  "include_global_state": false\n}\'\n# 同步执行，返回后即完成\n\n# 异步执行并拿任务 ID\ncurl -s "localhost:9200/_snapshot/backup/snap-async?wait_for_completion=false" -d \'{"indices": "books"}\'',
      tags: ['snapshot', '备份', 'indices', '异步', '全局状态']
    },
    {
      cmd: 'GET /_snapshot/<repo>/_all',
      title: '查看快照列表',
      cat: '快照与恢复',
      desc: '列出仓库中的快照及状态。状态为 SUCCESS 才可用于恢复，IN_PROGRESS 表示仍在执行。',
      usage: 'GET /_snapshot/<repo>/_all',
      example: 'curl -X GET "localhost:9200/_snapshot/backup/_all?pretty"\n\n# 只看名称和状态\ncurl -s "localhost:9200/_snapshot/backup/_all" | jq ".snapshots[] | {snapshot, state, start_time}"\n\n# 查看正在进行的快照\ncurl -s "localhost:9200/_snapshot/backup/_current"',
      tags: ['snapshot', '列表', 'SUCCESS', '状态', '进度']
    },
    {
      cmd: 'POST /_snapshot/<repo>/<snap>/_restore',
      title: '从快照恢复',
      cat: '快照与恢复',
      desc: '把快照恢复到集群。恢复到原索引名需先关闭或删除该索引；也可用 rename_pattern 恢复到新名字再切换别名。',
      usage: 'POST /_snapshot/<repo>/<snap>/_restore { "indices": ..., "rename_pattern": ... }',
      example: 'curl -X POST "localhost:9200/_snapshot/backup/snap-20261205/_restore" -H "Content-Type: application/json" -d \'{\n  "indices": "books",\n  "rename_pattern": "books",\n  "rename_replacement": "books-restored",\n  "include_global_state": false\n}\'\n\n# 恢复后确认文档数\ncurl -s "localhost:9200/_cat/indices/books-restored?v"',
      tags: ['restore', '恢复', 'rename_pattern', 'rename_replacement', '迁移']
    },
    {
      cmd: 'DELETE /_snapshot/<repo>/<snap>',
      title: '删除快照',
      cat: '快照与恢复',
      desc: '删除快照元数据并释放其独占的段文件。增量快照共享段，删除一个快照不一定释放全部空间。',
      usage: 'DELETE /_snapshot/<repo>/<snapshot>',
      example: 'curl -X DELETE "localhost:9200/_snapshot/backup/snap-20261101"\n\n# 删除前确认名称\ncurl -s "localhost:9200/_snapshot/backup/_all" | jq -r ".snapshots[].snapshot"\n\n# 删除整个仓库注册（不删数据文件）\ncurl -X DELETE "localhost:9200/_snapshot/backup"',
      tags: ['snapshot', '删除', '释放空间', '增量', '仓库']
    },
    {
      cmd: 'PUT /_security/user/<user>',
      title: '创建或修改用户',
      cat: '安全与权限',
      desc: '创建内置用户并指定密码、角色。需开启 X-Pack Security；密码可用 elasticsearch-reset-password 生成。',
      usage: 'PUT /_security/user/<user> { "password": ..., "roles": [...], "full_name": ... }',
      example: 'curl -X PUT "localhost:9200/_security/user/app_user" -u elastic:secret -H "Content-Type: application/json" -d \'{\n  "password": "Str0ngPass!",\n  "roles": ["app_read"],\n  "full_name": "App Readonly"\n}\'\n\n# 查看用户\ncurl -s "localhost:9200/_security/user/app_user" -u elastic:secret | jq .',
      tags: ['security', 'user', '用户', 'X-Pack', '密码', '角色']
    },
    {
      cmd: 'PUT /_security/role/<role>',
      title: '创建角色与权限',
      cat: '安全与权限',
      desc: '角色定义对索引的权限和集群权限。indices 中可用通配符和字段级、文档级限制，遵循最小权限原则。',
      usage: 'PUT /_security/role/<role> { "indices": [...], "cluster": [...] }',
      example: 'curl -X PUT "localhost:9200/_security/role/app_read" -u elastic:secret -H "Content-Type: application/json" -d \'{\n  "cluster": ["monitor"],\n  "indices": [\n    { "names": ["books*"], "privileges": ["read", "view_index_metadata"] }\n  ]\n}\'\n# 只读角色，遵循最小权限\n\n# 字段级权限限制敏感列\ncurl -X PUT "localhost:9200/_security/role/hr_view" -u elastic:secret -d \'{"indices": [{"names": ["employees"], "privileges": ["read"], "field_security": {"grant": ["name", "dept"]}}]}\'',
      tags: ['security', 'role', '角色', 'privileges', '最小权限', '索引权限']
    },
    {
      cmd: 'PUT /_security/role_mapping/<name>',
      title: '角色映射',
      cat: '安全与权限',
      desc: '把 LDAP、SAML、OIDC 等外部身份按规则映射到角色，实现单点登录后的自动授权。',
      usage: 'PUT /_security/role_mapping/<name> { "roles": [...], "rules": {...}, "enabled": true }',
      example: 'curl -X PUT "localhost:9200/_security/role_mapping/admins" -u elastic:secret -H "Content-Type: application/json" -d \'{\n  "roles": ["superuser"],\n  "rules": { "field": { "groups": "cn=es-admins,ou=groups,dc=example,dc=com" } },\n  "enabled": true\n}\'\n# LDAP 组自动映射为超管\n\n# 按用户名规则映射\ncurl -X PUT "localhost:9200/_security/role_mapping/readers" -u elastic:secret -d \'{"roles": ["viewer"], "rules": {"field": {"username": "reader_*"}}, "enabled": true}\'',
      tags: ['role_mapping', '角色映射', 'LDAP', 'SAML', 'OIDC', 'SSO']
    },
    {
      cmd: 'curl -u <user>:<pass>',
      title: '带认证访问',
      cat: '安全与权限',
      desc: '开启安全后所有请求需认证。可用 Basic Auth、API Key 或 Bearer Token；API Key 更适合程序调用。',
      usage: 'curl -u <user>:<password> https://<host>:9200/...',
      example: 'curl -u elastic:secret -X GET "https://localhost:9200/_cluster/health?pretty" -k\n\n# 使用 API Key\ncurl -H "Authorization: ApiKey <base64_id:key>" "https://localhost:9200/_cat/indices?v"\n\n# 查看当前身份\ncurl -s -u elastic:secret "https://localhost:9200/_security/_authenticate" -k | jq .username',
      tags: ['认证', 'basic auth', 'api key', 'TLS', '安全']
    },
    {
      cmd: 'PUT /_cluster/settings',
      title: '调整分片分配',
      cat: '性能与排错',
      desc: '控制分片分配与再平衡。磁盘水位、节点下线维护、恢复限速等都通过 cluster.routing.allocation 调整。',
      usage: 'PUT /_cluster/settings { "persistent"|"transient": { "cluster.routing.allocation...": ... } }',
      example: 'curl -X PUT "localhost:9200/_cluster/settings" -H "Content-Type: application/json" -d \'{\n  "persistent": {\n    "cluster.routing.allocation.disk.watermark.low": "85%",\n    "cluster.routing.allocation.disk.watermark.high": "90%",\n    "cluster.routing.allocation.enable": "all"\n  }\n}\'\n\n# 临时禁止分配以做维护\ncurl -X PUT "localhost:9200/_cluster/settings" -d \'{"transient": {"cluster.routing.allocation.enable": "none"}}\'',
      tags: ['cluster.settings', '分配', '水位', '再平衡', '维护']
    },
    {
      cmd: 'GET /_cluster/allocation/explain',
      title: '诊断未分配分片',
      cat: '性能与排错',
      desc: '解释某个未分配分片为什么无法分配，常见原因有磁盘水位、分配规则不满足、节点数不足和分片损坏。',
      usage: 'GET /_cluster/allocation/explain { "index": ..., "shard": ..., "primary": <bool> }',
      example: 'curl -s "localhost:9200/_cluster/allocation/explain?pretty" -H "Content-Type: application/json" -d \'{\n  "index": "logs-2026.12",\n  "shard": 0,\n  "primary": true\n}\'\n\n# 先找出未分配分片\ncurl -s "localhost:9200/_cat/shards?v&h=index,shard,prirep,state" | grep UNASSIGNED',
      tags: ['unassigned', '未分配', 'allocation', 'explain', '排错']
    },
    {
      cmd: 'GET /_cat/recovery',
      title: '查看恢复与迁移进度',
      cat: '性能与排错',
      desc: '显示分片从快照、对等节点或本地恢复的进度和速率。集群重启后用它判断何时恢复完成。',
      usage: 'GET /_cat/recovery?v&active_only=true',
      example: 'curl -s "localhost:9200/_cat/recovery?v&active_only=true"\n\n# 关注 bytes_percent 是否到 100%\ncurl -s "localhost:9200/_cat/recovery?v&h=index,shard,stage,bytes_percent,files_percent"\n\n# 恢复完成前集群可能一直是 yellow',
      tags: ['recovery', '恢复进度', '迁移', '重启', 'yellow']
    },
    {
      cmd: 'GET /_tasks',
      title: '查看运行中的任务',
      cat: '性能与排错',
      desc: '列出当前执行的 reindex、forcemerge、快照等任务及耗时。可用 _tasks/<id>/_cancel 取消长任务。',
      usage: 'GET /_tasks?detailed=true&actions=<action>',
      example: 'curl -s "localhost:9200/_tasks?detailed=true&pretty" | jq ".nodes[].tasks | to_entries[] | {id: .key, action: .value.action, ms: .value.running_time_in_nanos}"\n\n# 取消指定任务\ncurl -X POST "localhost:9200/_tasks/<task_id>/_cancel"\n\n# 只放在某节点执行，避免全集群开销\ncurl -s "localhost:9200/_tasks?nodes=node-1"',
      tags: ['tasks', '任务', '取消', 'reindex', '长任务']
    },
    {
      cmd: 'GET /_nodes/hot_threads',
      title: '热点线程分析',
      cat: '性能与排错',
      desc: '抓取 CPU 占用最高的线程栈，用于定位慢查询、GC 或写入阻塞。可指定节点和采样间隔。',
      usage: 'GET /_nodes/hot_threads?threads=<n>&interval=<time>',
      example: 'curl -s "localhost:9200/_nodes/hot_threads?threads=5&interval=5s"\n\n# 只分析某个节点\ncurl -s "localhost:9200/_nodes/node-1/hot_threads"\n\n# 关注 search、write、merge 线程栈',
      tags: ['hot_threads', '热点线程', 'CPU', '线程栈', '性能']
    },
    {
      cmd: 'GET /_cat/thread_pool',
      title: '线程池队列',
      cat: '性能与排错',
      desc: '查看 search、write、bulk 等线程池的活跃数、队列和拒绝数。rejected 持续增长说明资源不足或请求过猛。',
      usage: 'GET /_cat/thread_pool?v&h=<columns>',
      example: 'curl -s "localhost:9200/_cat/thread_pool?v&h=node_name,name,active,queue,rejected"\n\n# 按拒绝数排序\ncurl -s "localhost:9200/_cat/thread_pool?v&s=rejected:desc"\n\n# 只看写线程池\ncurl -s "localhost:9200/_cat/thread_pool/write?v"',
      tags: ['thread_pool', '线程池', 'rejected', '队列', 'bulk']
    },
    {
      cmd: 'PUT /_ilm/policy/<name>',
      title: '创建生命周期策略',
      cat: '性能与排错',
      desc: '定义 hot、warm、cold、delete 各阶段动作，自动 rollover、迁移和删除索引，控制存储成本。',
      usage: 'PUT /_ilm/policy/<name> { "policy": { "phases": {...} } }',
      example: 'curl -X PUT "localhost:9200/_ilm/policy/logs_policy" -H "Content-Type: application/json" -d \'{\n  "policy": {\n    "phases": {\n      "hot": { "actions": { "rollover": { "max_size": "50gb", "max_age": "7d" } } },\n      "delete": { "min_age": "30d", "actions": { "delete": {} } }\n    }\n  }\n}\'\n\n# 查看策略执行状态\ncurl -s "localhost:9200/_ilm/explain" | jq .',
      tags: ['ilm', '生命周期', 'rollover', 'delete', '冷热']
    },
    {
      cmd: 'POST /_reindex',
      title: '重建索引迁移数据',
      cat: '常用片段',
      desc: '把数据从一个或多个索引复制到新索引，改映射、换分片数、跨集群迁移都靠它。大数据量请异步执行并限速。',
      usage: 'POST /_reindex { "source": {...}, "dest": {...} }',
      example: 'curl -X POST "localhost:9200/_reindex?wait_for_completion=false" -H "Content-Type: application/json" -d \'{\n  "source": { "index": "books-v1" },\n  "dest": { "index": "books-v2" }\n}\'\n\n# 只迁移满足条件的文档并改字段\ncurl -s "localhost:9200/_reindex" -d \'{"source":{"index":"books","query":{"term":{"status":"published"}}},"dest":{"index":"books_pub"},"script":{"source":"ctx._source.migrated = true"}}\'',
      tags: ['reindex', '重建', '迁移', '改映射', '异步']
    },
    {
      cmd: 'POST /<index>/_update_by_query',
      title: '按条件批量更新',
      cat: '常用片段',
      desc: '对查询命中的文档执行脚本更新，无需取出再写回。冲突时可设 conflicts=proceed，注意大事务对集群的压力。',
      usage: 'POST /<index>/_update_by_query?conflicts=proceed',
      example: 'curl -X POST "localhost:9200/books/_update_by_query?conflicts=proceed" -H "Content-Type: application/json" -d \'{\n  "query": { "term": { "status": "draft" } },\n  "script": { "source": "ctx._source.status = params.s", "params": { "s": "archived" } }\n}\'\n\n# 先 dry run 统计数量\ncurl -s "localhost:9200/books/_count" -d \'{"query": {"term": {"status": "draft"}}}\'',
      tags: ['update_by_query', '批量更新', '脚本', 'conflicts', '条件']
    },
    {
      cmd: 'POST /<index>/_delete_by_query',
      title: '按条件批量删除',
      cat: '常用片段',
      desc: '删除查询命中的所有文档，只删文档不删索引。先用 _count 确认范围，必要时加 max_docs 限制。',
      usage: 'POST /<index>/_delete_by_query',
      example: 'curl -X POST "localhost:9200/logs/_delete_by_query?conflicts=proceed" -H "Content-Type: application/json" -d \'{\n  "query": { "range": { "@timestamp": { "lt": "now-90d" } } }\n}\'\n\n# 限制本次最多删 1000 条\ncurl -s "localhost:9200/logs/_delete_by_query?max_docs=1000" -d \'{"query":{"term":{"level":"debug"}}}\'',
      tags: ['delete_by_query', '批量删除', 'max_docs', '清理', '过期数据']
    },
    {
      cmd: 'GET /<index>/_search/scroll',
      title: 'scroll 遍历大量数据',
      cat: '常用片段',
      desc: '用游标批量拉取全部结果，适合导出和离线处理。scroll 会占用资源，用完必须 clear，且不适合实时分页。',
      usage: 'POST /<index>/_search?scroll=1m  →  GET /_search/scroll',
      example: 'curl -X POST "localhost:9200/books/_search?scroll=1m" -H "Content-Type: application/json" -d \'{\n  "size": 1000,\n  "query": { "match_all": {} }\n}\'\n\n# 用返回的 _scroll_id 继续\ncurl -X POST "localhost:9200/_search/scroll" -d \'{"scroll": "1m", "scroll_id": "<id>"}\'\n\n# 结束后释放\ncurl -X DELETE "localhost:9200/_search/scroll" -d \'{"scroll_id": ["<id>"]}\'',
      tags: ['scroll', '游标', '导出', '遍历', '大数据']
    },
    {
      cmd: 'POST /<index>/_search/point_in_time',
      title: 'PIT 一致性快照',
      cat: '常用片段',
      desc: '开启时间点视图，在一次查询会话中保持索引状态一致，配合 search_after 做深分页，比 scroll 更适合实时场景。',
      usage: 'POST /<index>/_search/point_in_time?keep_alive=1m',
      example: 'curl -X POST "localhost:9200/books/_search/point_in_time?keep_alive=1m"\n# 返回 pit_id\n\n# 查询时带上 pit\ncurl -s "localhost:9200/_search" -d \'{"size":10,"pit":{"id":"<pit_id>","keep_alive":"1m"},"sort":[{"price":"asc"}]}\'\n\n# 用完关闭\ncurl -X DELETE "localhost:9200/_search/point_in_time" -d \'{"id":"<pit_id>"}\'',
      tags: ['pit', 'point_in_time', '一致性', '深分页', 'search_after']
    },
    {
      cmd: '"search_after": [...]',
      title: 'search_after 深分页',
      cat: '常用片段',
      desc: '用上一页最后一个排序值作为下一页起点，避免 from+size 的深度开销。排序字段组合必须唯一稳定。',
      usage: '"search_after": [<last_sort_values>], "sort": [...]',
      example: 'curl -s "localhost:9200/books/_search" -H "Content-Type: application/json" -d \'{\n  "size": 10,\n  "sort": [{ "publish_date": "desc" }, { "_id": "asc" }],\n  "search_after": ["2026-12-01", "book-100"],\n  "query": { "match_all": {} }\n}\'\n\n# 下一页取上一页最后一个 sort 值即可',
      tags: ['search_after', '深分页', '游标', 'sort', '性能']
    },
    {
      cmd: 'GET /_cat/count',
      title: '快速统计文档数',
      cat: '常用片段',
      desc: '秒级返回整个集群或指定索引的文档总数，比 _count 查询更轻量，适合巡检和监控采集。',
      usage: 'GET /_cat/count/<index>?v',
      example: 'curl -s "localhost:9200/_cat/count?v"\n\n# 指定索引\ncurl -s "localhost:9200/_cat/count/books?v"\n\n# 只要数字\ncurl -s "localhost:9200/_cat/count/books?h=count"',
      tags: ['cat', 'count', '文档数', '巡检', '轻量']
    },
    {
      cmd: 'GET /_cat/segments',
      title: '查看段文件',
      cat: '常用片段',
      desc: '列出每个分片的段数量、大小和删除文档数。段过多或 deleted.docs 占比高时考虑 forcemerge。',
      usage: 'GET /_cat/segments/<index>?v',
      example: 'curl -s "localhost:9200/_cat/segments/books?v&h=index,shard,segment,docs.count,size,deleted.docs"\n\n# 统计每个索引的段数\ncurl -s "localhost:9200/_cat/segments?h=index" | sort | uniq -c | sort -rn',
      tags: ['segments', '段', 'forcemerge', 'deleted.docs', '文件句柄']
    },
    {
      cmd: 'GET /_cat/nodes?h=disk.avail',
      title: '磁盘水位巡检',
      cat: '常用片段',
      desc: '结合水位线判断哪些节点接近只读阈值。超过 high 水位会尝试迁移分片，超过 flood_stage 会把索引设为只读。',
      usage: 'GET /_cat/allocation?v&s=disk.percent:desc',
      example: 'curl -s "localhost:9200/_cat/allocation?v&s=disk.percent:desc"\n\n# 查看当前水位配置\ncurl -s "localhost:9200/_cluster/settings?include_defaults=true&flat_settings=true" | jq ".defaults" | grep watermark\n\n# 清理旧索引释放空间\ncurl -X DELETE "localhost:9200/logs-2025.06.*"',
      tags: ['磁盘', '水位', 'flood_stage', '只读', '巡检']
    },
    {
      cmd: 'GET /_cluster/pending_tasks',
      title: '查看待执行集群任务',
      cat: '常用片段',
      desc: '显示排队中的集群状态变更，如创建索引、改映射、分片分配。任务堆积说明 master 处理不过来。',
      usage: 'GET /_cluster/pending_tasks',
      example: 'curl -s "localhost:9200/_cluster/pending_tasks?pretty"\n\n# 任务多时关注 timeInQueue 和 source\ncurl -s "localhost:9200/_cluster/pending_tasks" | jq ".tasks[] | {source, timeInQueue, executing}"',
      tags: ['pending_tasks', 'master', '队列', '集群状态', '排错']
    },
    {
      cmd: 'GET /_nodes/usage',
      title: '查看功能使用情况',
      cat: '常用片段',
      desc: '统计聚合、搜索、reindex 等功能的使用次数，升级前评估特性依赖，也能发现异常高频调用。',
      usage: 'GET /_nodes/usage',
      example: 'curl -s "localhost:9200/_nodes/usage?pretty" | jq ".nodes[].aggregations"\n\n# 查看 REST 接口调用统计\ncurl -s "localhost:9200/_nodes/usage" | jq ".nodes[].rest_actions" | head -20',
      tags: ['usage', '功能统计', '升级评估', '聚合', 'rest']
    },
    {
      cmd: 'GET /_cat/plugins',
      title: '查看已安装插件',
      cat: '常用片段',
      desc: '列出节点的插件名称和版本，用于确认 IK、analysis-icu 等是否安装，以及各节点版本是否一致。',
      usage: 'GET /_cat/plugins?v',
      example: 'curl -s "localhost:9200/_cat/plugins?v"\n\n# 检查 IK 是否安装\ncurl -s "localhost:9200/_cat/plugins" | grep analysis-ik\n\n# 各节点版本不一致时升级需逐个滚动',
      tags: ['plugins', '插件', 'ik', '版本', '节点一致']
    },
    {
      cmd: 'GET /_cat/templates',
      title: '查看索引模板',
      cat: '常用片段',
      desc: '列出已注册的 index template 和 component template，确认模式匹配和优先级，排查新索引映射不符合预期的原因。',
      usage: 'GET /_cat/templates?v',
      example: 'curl -s "localhost:9200/_cat/templates?v"\n\n# 查看某个模板详情\ncurl -s "localhost:9200/_index_template/logs?pretty"\n\n# 模拟新索引会套用的最终配置\ncurl -s "localhost:9200/_index_template/_simulate_index/logs-2026.12.05" | jq .',
      tags: ['templates', '模板', '优先级', 'simulate', '映射']
    }
  ];

  window.ElasticsearchData = { CATS: CATS, COMMANDS: COMMANDS };
})();
