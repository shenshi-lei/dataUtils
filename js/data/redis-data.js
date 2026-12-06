/* redis.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 redis.js 之前载入，挂到 window.RedisData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '连接与信息', '字符串', '哈希', '列表', '集合', '有序集合',
    '键管理', '过期与TTL', '发布订阅', '事务与脚本', '持久化与运维',
    '集群与主从', 'Stream', 'Bitmap', 'HyperLogLog', 'Geo',
    'ACL 与安全', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'redis-cli -h <host> -p <port>',
      title: '连接远程实例',
      cat: '连接与信息',
      desc: '指定主机和端口进入交互式命令行。默认连接 127.0.0.1:6379；加 -n 可直接选择数据库。',
      usage: 'redis-cli -h <host> -p <port> [-n <db>]',
      example: 'redis-cli -h 127.0.0.1 -p 6379\nredis-cli -h 10.0.0.8 -p 6380 -n 2\n\n# 连接后先探活\n127.0.0.1:6379> PING',
      tags: ['redis-cli', '连接', 'host', 'port']
    },
    {
      cmd: 'redis-cli -u <url>',
      title: '用 URI 连接',
      cat: '连接与信息',
      desc: '用 redis:// 或 rediss://（TLS）URL 一次性传入地址、密码和库号，适合脚本和云服务商给的连接串。',
      usage: 'redis-cli -u redis://[[user]:pass@]host:port/db',
      example: 'redis-cli -u redis://127.0.0.1:6379/0\nredis-cli -u redis://:secret@10.0.0.8:6379/1\nredis-cli -u rediss://user:pass@example.com:6380/0',
      tags: ['uri', 'url', 'rediss', 'TLS', '连接']
    },
    {
      cmd: 'redis-cli -a <password> --no-auth-warning',
      title: '密码认证连接',
      cat: '连接与信息',
      desc: '启动时用 -a 传入密码，--no-auth-warning 关闭明文密码告警。生产环境更推荐通过环境变量或 ACL 用户连接。',
      usage: 'redis-cli -h <host> -p <port> -a <password> [--no-auth-warning]',
      example: 'redis-cli -h 127.0.0.1 -p 6379 -a secret --no-auth-warning\n\n# 已连接时手动认证\n127.0.0.1:6379> AUTH secret\nOK',
      tags: ['auth', '密码', '认证', 'ACL']
    },
    {
      cmd: 'PING',
      title: '心跳探活',
      cat: '连接与信息',
      desc: '返回 PONG 表示连接与实例正常。可用于健康检查和延迟探测；带参数时原样回显。',
      usage: 'PING [message]',
      example: '127.0.0.1:6379> PING\nPONG\n\n127.0.0.1:6379> PING hello\n"hello"',
      tags: ['ping', '探活', '健康检查', '延迟']
    },
    {
      cmd: 'INFO [section]',
      title: '查看运行信息',
      cat: '连接与信息',
      desc: '输出服务器、客户端、内存、持久化、统计、复制、CPU、集群等分节信息。指定 section 可只看关心的部分。',
      usage: 'INFO [server|clients|memory|persistence|stats|replication|keyspace]',
      example: '127.0.0.1:6379> INFO server\nredis_version:7.2.4\n\n127.0.0.1:6379> INFO memory\nused_memory_human:1.02M\n\n127.0.0.1:6379> INFO replication',
      tags: ['info', '监控', '内存', '版本', '状态']
    },
    {
      cmd: 'SELECT <db>',
      title: '切换数据库',
      cat: '连接与信息',
      desc: 'Redis 默认有 16 个逻辑库（0-15），用 SELECT 切换。集群模式只有 db 0，不支持多库。',
      usage: 'SELECT <db>',
      example: '127.0.0.1:6379> SELECT 1\nOK\n127.0.0.1:6379[1]> DBSIZE\n(integer) 12\n\n# 连接时直接指定\nredis-cli -n 1',
      tags: ['select', 'db', '数据库', '切换']
    },
    {
      cmd: 'DBSIZE',
      title: '当前库键数量',
      cat: '连接与信息',
      desc: '返回当前数据库的键总数，是 O(1) 的估算值，不会遍历全部键，适合快速观察数据规模。',
      usage: 'DBSIZE',
      example: '127.0.0.1:6379> SELECT 0\nOK\n127.0.0.1:6379> DBSIZE\n(integer) 1024\n\n127.0.0.1:6379> INFO keyspace\ndb0:keys=1024,expires=200,avg_ttl=0',
      tags: ['dbsize', '键数量', '规模', 'keyspace']
    },
    {
      cmd: 'CLIENT LIST',
      title: '查看客户端连接',
      cat: '连接与信息',
      desc: '列出当前所有客户端连接的地址、空闲时间、命令等，排查连接泄漏和长连接占用时常用。',
      usage: 'CLIENT LIST [TYPE normal|master|replica|pubsub]',
      example: '127.0.0.1:6379> CLIENT LIST\nid=3 addr=127.0.0.1:52114 fd=8 name= age=12 idle=0 ...\n\n# 只看普通客户端\n127.0.0.1:6379> CLIENT LIST TYPE normal\n\n# 关闭指定连接\n127.0.0.1:6379> CLIENT KILL ID 3',
      tags: ['client', '连接数', '排查', 'kill']
    },
    {
      cmd: 'SET key value [EX seconds] [NX|XX]',
      title: '设置字符串',
      cat: '字符串',
      desc: '写入字符串值。EX/PX 设置过期秒/毫秒，NX 仅键不存在时写入，XX 仅键存在时写入，GET 返回旧值。',
      usage: 'SET <key> <value> [EX <seconds>] [NX|XX] [GET]',
      example: 'SET user:1:name "Alice"\nSET session:abc token123 EX 3600\nSET lock:job 1 NX EX 30\nSET counter 0 XX GET\n\n# 保留原 TTL\nSET user:1:name "Bob" KEEPTTL',
      tags: ['set', '写入', 'EX', 'NX', 'XX', '锁']
    },
    {
      cmd: 'GET key',
      title: '读取字符串',
      cat: '字符串',
      desc: '返回键的字符串值；键不存在返回 nil，类型不是字符串会报 WRONGTYPE。',
      usage: 'GET <key>',
      example: 'SET user:1:name "Alice"\nGET user:1:name\n"Alice"\n\nGET not:exists\n(nil)\n\n# 类型错误\nGET user:1\n(error) WRONGTYPE Operation against a key holding the wrong kind of value',
      tags: ['get', '读取', '字符串', 'nil']
    },
    {
      cmd: 'SETEX key seconds value',
      title: '设置并带过期',
      cat: '字符串',
      desc: '原子地写入值并设置秒级过期时间，等价于 SET key value EX seconds。常用于缓存和验证码。',
      usage: 'SETEX <key> <seconds> <value>',
      example: 'SETEX captcha:13800138000 300 "4821"\nTTL captcha:13800138000\n(integer) 300\n\n# 毫秒级\nPSETEX tmp:token 1500 "abc"\nPTTL tmp:token',
      tags: ['setex', '过期', '缓存', '验证码', 'PSETEX']
    },
    {
      cmd: 'SETNX key value',
      title: '仅当键不存在时写入',
      cat: '字符串',
      desc: '键不存在才设置并返回 1，已存在返回 0。经典用法是简易分布式锁，但更推荐 SET NX EX 保证原子过期。',
      usage: 'SETNX <key> <value>',
      example: 'SETNX lock:order:1001 "worker-1"\n(integer) 1\nSETNX lock:order:1001 "worker-2"\n(integer) 0\n\n# 推荐写法：加锁同时带过期\nSET lock:order:1001 "worker-1" NX EX 30',
      tags: ['setnx', '锁', '幂等', '不存在']
    },
    {
      cmd: 'GETSET key value',
      title: '取旧值并写新值',
      cat: '字符串',
      desc: '原子地返回旧值并写入新值，键不存在时返回 nil。会清除原 TTL，需要保留过期请改用 SET ... GET KEEPTTL。',
      usage: 'GETSET <key> <value>',
      example: 'SET counter 10\nGETSET counter 20\n"10"\nGET counter\n"20"\n\n# 等价且可保留 TTL\nSET counter 30 GET KEEPTTL',
      tags: ['getset', '旧值', '原子', '计数']
    },
    {
      cmd: 'MSET / MGET',
      title: '批量读写字符串',
      cat: '字符串',
      desc: 'MSET 一次写入多个键值对，MGET 一次读取多个键，减少往返次数。MGET 对不存在的键返回 nil。',
      usage: 'MSET <key> <value> [<key> <value> ...]\nMGET <key> [<key> ...]',
      example: 'MSET user:1:name "Alice" user:1:age 30 user:1:city "Beijing"\nMGET user:1:name user:1:age user:1:city\n1) "Alice"\n2) "30"\n3) "Beijing"\n\nMGET user:1:name not:exists\n1) "Alice"\n2) (nil)',
      tags: ['mset', 'mget', '批量', '往返']
    },
    {
      cmd: 'INCR / DECR',
      title: '原子自增自减',
      cat: '字符串',
      desc: '对整数字符串加一或减一，原子操作，适合计数器和限流。键不存在按 0 处理；非整数会报错。',
      usage: 'INCR <key>\nDECR <key>\nINCRBY <key> <n>\nDECRBY <key> <n>',
      example: 'SET page:views 100\nINCR page:views\n(integer) 101\nINCRBY page:views 10\n(integer) 111\nDECRBY page:views 5\n(integer) 106\n\nINCRBYFLOAT price 0.5\n"10.5"',
      tags: ['incr', 'decr', '计数', '原子', '限流']
    },
    {
      cmd: 'APPEND / STRLEN',
      title: '追加与取长度',
      cat: '字符串',
      desc: 'APPEND 在值末尾追加内容并返回新长度，STRLEN 返回字节长度。注意长度按字节计，中文占多个字节。',
      usage: 'APPEND <key> <value>\nSTRLEN <key>',
      example: 'SET log "line1"\nAPPEND log "\\nline2"\n(integer) 11\nGET log\n"line1\\nline2"\n\nSTRLEN log\n(integer) 11\nSTRLEN user:1:name',
      tags: ['append', 'strlen', '追加', '长度', '字节']
    },
    {
      cmd: 'HSET key field value',
      title: '写入哈希字段',
      cat: '哈希',
      desc: '设置哈希中一个或多个字段。返回新增字段数量（已存在字段更新不计入）。适合存对象的多个属性。',
      usage: 'HSET <key> <field> <value> [<field> <value> ...]',
      example: 'HSET user:1 name "Alice" age 30 city "Beijing"\n(integer) 3\n\nHSET user:1 age 31\n(integer) 0\n\nHSETNX user:1 email "a@example.com"\n(integer) 1',
      tags: ['hset', '哈希', '对象', '字段', 'hsetnx']
    },
    {
      cmd: 'HGET key field',
      title: '读取哈希字段',
      cat: '哈希',
      desc: '返回指定字段的值，字段或键不存在返回 nil。批量读取用 HMGET，取全部用 HGETALL。',
      usage: 'HGET <key> <field>\nHMGET <key> <field> ...',
      example: 'HGET user:1 name\n"Alice"\n\nHMGET user:1 name age city\n1) "Alice"\n2) "31"\n3) "Beijing"\n\nHGET user:1 notfield\n(nil)',
      tags: ['hget', 'hmget', '字段', '读取']
    },
    {
      cmd: 'HGETALL key',
      title: '读取整个哈希',
      cat: '哈希',
      desc: '返回哈希的全部字段和值，字段多时注意阻塞风险，大哈希建议用 HSCAN 渐进遍历。',
      usage: 'HGETALL <key>',
      example: 'HGETALL user:1\n1) "name"\n2) "Alice"\n3) "age"\n4) "31"\n5) "city"\n6) "Beijing"\n\n# 大哈希用游标遍历\nHSCAN user:1 0 MATCH "a*" COUNT 100',
      tags: ['hgetall', '全量', 'hscan', '大哈希']
    },
    {
      cmd: 'HDEL key field',
      title: '删除哈希字段',
      cat: '哈希',
      desc: '删除一个或多个字段，返回实际删除数量。字段删空后键会自动消失。',
      usage: 'HDEL <key> <field> [<field> ...]',
      example: 'HDEL user:1 city\n(integer) 1\n\nHDEL user:1 age email\n(integer) 2\n\n# 字段全部删除后键不存在\nEXISTS user:1',
      tags: ['hdel', '删除', '字段']
    },
    {
      cmd: 'HINCRBY key field increment',
      title: '哈希字段计数',
      cat: '哈希',
      desc: '对哈希中某个整数字段做原子增减，字段不存在按 0 处理。适合按对象维度做统计。',
      usage: 'HINCRBY <key> <field> <increment>\nHINCRBYFLOAT <key> <field> <increment>',
      example: 'HSET stats:2024 views 100 likes 20\nHINCRBY stats:2024 views 1\n(integer) 101\nHINCRBY stats:2024 likes -2\n(integer) 18\n\nHINCRBYFLOAT stats:2024 rate 0.25\n"0.25"',
      tags: ['hincrby', '计数', '统计', '原子']
    },
    {
      cmd: 'LPUSH / RPUSH',
      title: '列表头尾插入',
      cat: '列表',
      desc: 'LPUSH 从左侧插入，RPUSH 从右侧插入，可一次插入多个值。常用来实现队列（RPUSH + LPOP）和栈（LPUSH + LPOP）。',
      usage: 'LPUSH <key> <value> [<value> ...]\nRPUSH <key> <value> [<value> ...]',
      example: 'RPUSH queue:mail "m1" "m2" "m3"\n(integer) 3\n\nLPUSH stack:undo "u1" "u2"\n(integer) 2\n\nLRANGE queue:mail 0 -1\n1) "m1"\n2) "m2"\n3) "m3"',
      tags: ['lpush', 'rpush', '队列', '栈', '列表']
    },
    {
      cmd: 'LPOP / RPOP',
      title: '列表头尾弹出',
      cat: '列表',
      desc: '从列表左/右端弹出一个或多个元素并返回。可配合 BLPOP/BRPOP 实现阻塞消费。',
      usage: 'LPOP <key> [count]\nRPOP <key> [count]\nBLPOP <key> <timeout>',
      example: 'LPOP queue:mail\n"m1"\n\nRPOP queue:mail 2\n1) "m3"\n2) "m2"\n\n# 阻塞等待最多 5 秒\nBLPOP queue:mail 5',
      tags: ['lpop', 'rpop', 'blpop', '出队', '阻塞']
    },
    {
      cmd: 'LRANGE key start stop',
      title: '按范围取列表',
      cat: '列表',
      desc: '返回区间内元素，下标从 0 开始，-1 表示最后一个。0 -1 即取全部，注意大列表会一次性返回。',
      usage: 'LRANGE <key> <start> <stop>',
      example: 'LRANGE queue:mail 0 -1\nLRANGE queue:mail 0 9\nLRANGE queue:mail -3 -1\n\n# 只保留前 100 条\nLTRIM queue:mail 0 99',
      tags: ['lrange', '范围', '分页', 'ltrim']
    },
    {
      cmd: 'LLEN key',
      title: '列表长度',
      cat: '列表',
      desc: '返回列表元素个数，键不存在返回 0。可用来监控队列积压。',
      usage: 'LLEN <key>',
      example: 'LLEN queue:mail\n(integer) 3\n\nLLEN not:exists\n(integer) 0\n\n# 监控积压\nINFO commandstats',
      tags: ['llen', '长度', '积压', '队列']
    },
    {
      cmd: 'LREM key count value',
      title: '删除列表元素',
      cat: '列表',
      desc: '从列表中删除与 value 相等的元素。count 为正从头删，为负从尾删，为 0 删除全部匹配项。',
      usage: 'LREM <key> <count> <value>',
      example: 'RPUSH tasks "a" "b" "a" "c" "a"\nLREM tasks 1 "a"\n(integer) 1\n\nLREM tasks -1 "a"\n(integer) 1\n\nLREM tasks 0 "a"\n(integer) 1',
      tags: ['lrem', '删除', '元素', 'count']
    },
    {
      cmd: 'SADD key member',
      title: '添加集合成员',
      cat: '集合',
      desc: '向集合添加一个或多个成员，返回新增数量，重复成员自动去重。适合标签、去重、共同好友等场景。',
      usage: 'SADD <key> <member> [<member> ...]',
      example: 'SADD article:1:tags "redis" "cache" "db"\n(integer) 3\n\nSADD article:1:tags "redis"\n(integer) 0\n\nSCARD article:1:tags\n(integer) 3',
      tags: ['sadd', '集合', '去重', '标签']
    },
    {
      cmd: 'SMEMBERS key',
      title: '查看集合成员',
      cat: '集合',
      desc: '返回集合全部成员，顺序不保证。成员很多时用 SSCAN 渐进遍历，避免单次返回过大。',
      usage: 'SMEMBERS <key>',
      example: 'SMEMBERS article:1:tags\n1) "redis"\n2) "cache"\n3) "db"\n\n# 大集合用游标\nSSCAN article:1:tags 0 COUNT 100',
      tags: ['smembers', '成员', 'sscan', '全量']
    },
    {
      cmd: 'SREM key member',
      title: '移除集合成员',
      cat: '集合',
      desc: '删除一个或多个成员，返回实际删除数量。成员删空后键自动删除。',
      usage: 'SREM <key> <member> [<member> ...]',
      example: 'SREM article:1:tags "cache"\n(integer) 1\n\nSREM article:1:tags "redis" "db"\n(integer) 2\n\nEXISTS article:1:tags\n(integer) 0',
      tags: ['srem', '移除', '成员']
    },
    {
      cmd: 'SISMEMBER key member',
      title: '判断成员是否存在',
      cat: '集合',
      desc: '成员存在返回 1，不存在返回 0，时间复杂度 O(1)。适合做黑名单、白名单和去重判断。',
      usage: 'SISMEMBER <key> <member>',
      example: 'SADD blacklist:ip "10.0.0.9"\nSISMEMBER blacklist:ip "10.0.0.9"\n(integer) 1\n\nSISMEMBER blacklist:ip "10.0.0.1"\n(integer) 0',
      tags: ['sismember', '判断', '存在', '黑名单']
    },
    {
      cmd: 'SINTER / SUNION',
      title: '集合交并差',
      cat: '集合',
      desc: 'SINTER 求交集，SUNION 求并集，SDIFF 求差集，可一次传入多个集合。常用于共同关注、标签筛选。',
      usage: 'SINTER <key> [<key> ...]\nSUNION <key> [<key> ...]\nSDIFF <key> [<key> ...]',
      example: 'SADD user:1:follow "a" "b" "c"\nSADD user:2:follow "b" "c" "d"\n\nSINTER user:1:follow user:2:follow\n1) "b"\n2) "c"\n\nSUNION user:1:follow user:2:follow\nSDIFF user:1:follow user:2:follow',
      tags: ['sinter', 'sunion', 'sdiff', '交集', '并集']
    },
    {
      cmd: 'ZADD key score member',
      title: '添加有序集合成员',
      cat: '有序集合',
      desc: '按 score 排序存储成员，score 相同按成员字典序。支持 NX/XX/GT/LT/CH/INCR 等选项，排行榜的核心命令。',
      usage: 'ZADD <key> [NX|XX] [GT|LT] [CH] [INCR] <score> <member> ...',
      example: 'ZADD rank:score 100 "alice" 90 "bob" 80 "carol"\n(integer) 3\n\nZADD rank:score GT CH 95 "bob"\n(integer) 1\n\nZADD rank:score INCR 5 "alice"\n"105"',
      tags: ['zadd', '排行榜', 'score', '有序集合']
    },
    {
      cmd: 'ZRANGE key start stop [WITHSCORES]',
      title: '按排名取成员',
      cat: '有序集合',
      desc: '按 score 升序返回区间成员，0 -1 取全部，WITHSCORES 同时返回分数。ZREVRANGE 为降序。',
      usage: 'ZRANGE <key> <start> <stop> [WITHSCORES]\nZREVRANGE <key> <start> <stop> [WITHSCORES]',
      example: 'ZRANGE rank:score 0 -1 WITHSCORES\n1) "carol"\n2) "80"\n3) "bob"\n4) "95"\n5) "alice"\n6) "105"\n\n# 前三名（降序）\nZREVRANGE rank:score 0 2 WITHSCORES\n\n# 取成员排名\nZRANK rank:score "bob"',
      tags: ['zrange', 'zrevrange', '排名', '排行榜', 'withscores']
    },
    {
      cmd: 'ZRANGEBYSCORE key min max',
      title: '按分数区间查询',
      cat: '有序集合',
      desc: '返回 score 在 min 到 max 之间的成员，支持 ( 开区间、+inf/-inf 和 LIMIT 分页。常用于时间窗口和分数筛选。',
      usage: 'ZRANGEBYSCORE <key> <min> <max> [WITHSCORES] [LIMIT <offset> <count>]',
      example: 'ZRANGEBYSCORE rank:score 80 100 WITHSCORES\nZRANGEBYSCORE rank:score "(80" "+inf"\n\n# 分页取前 10 个\nZRANGEBYSCORE rank:score "-inf" "+inf" LIMIT 0 10\n\n# 统计区间数量\nZCOUNT rank:score 80 100',
      tags: ['zrangebyscore', '分数', '区间', '分页', 'zcount']
    },
    {
      cmd: 'ZINCRBY key increment member',
      title: '成员分数自增',
      cat: '有序集合',
      desc: '给成员的 score 加上增量并返回新分数，成员不存在则从 0 开始。适合实时累加积分和热度。',
      usage: 'ZINCRBY <key> <increment> <member>',
      example: 'ZADD hot:news 10 "n1"\nZINCRBY hot:news 5 "n1"\n"15"\n\nZINCRBY hot:news 1 "n2"\n"1"\n\nZREVRANGE hot:news 0 9 WITHSCORES',
      tags: ['zincrby', '积分', '热度', '累加']
    },
    {
      cmd: 'ZREM key member',
      title: '删除有序集合成员',
      cat: '有序集合',
      desc: '删除一个或多个成员，返回删除数量。也可用 ZREMRANGEBYSCORE / ZREMRANGEBYRANK 按分数或排名批量清理。',
      usage: 'ZREM <key> <member> [<member> ...]',
      example: 'ZREM rank:score "carol"\n(integer) 1\n\n# 按分数区间删除\nZREMRANGEBYSCORE rank:score "-inf" 50\n\n# 按排名删除前 3 名\nZREMRANGEBYRANK rank:score 0 2',
      tags: ['zrem', '删除', '区间', '清理']
    },
    {
      cmd: 'KEYS pattern',
      title: '按模式查键',
      cat: '键管理',
      desc: '返回匹配模式的所有键，支持 * ? [] 通配。O(N) 全量扫描，生产大库应改用 SCAN，避免阻塞。',
      usage: 'KEYS <pattern>',
      example: 'KEYS user:*\nKEYS session:????\nKEYS *\n\n# 生产环境改用 SCAN\nSCAN 0 MATCH "user:*" COUNT 100',
      tags: ['keys', '通配', '模式', '阻塞', 'scan']
    },
    {
      cmd: 'SCAN cursor [MATCH pattern] [COUNT n]',
      title: '游标渐进遍历',
      cat: '键管理',
      desc: '以游标分批遍历键空间，每次返回少量键和下一个游标，游标回到 0 表示结束。不阻塞，适合生产环境。',
      usage: 'SCAN <cursor> [MATCH <pattern>] [COUNT <n>] [TYPE <type>]',
      example: 'SCAN 0 MATCH "user:*" COUNT 100\n1) "17"\n2) 1) "user:1"\n   2) "user:2"\n\n# 继续直到游标为 0\nSCAN 17 MATCH "user:*" COUNT 100\n\n# 只看 hash 类型\nSCAN 0 TYPE hash COUNT 100',
      tags: ['scan', '游标', '遍历', '不阻塞', 'type']
    },
    {
      cmd: 'TYPE key',
      title: '查看键类型',
      cat: '键管理',
      desc: '返回键的数据类型：string、list、set、zset、hash、stream 等；键不存在返回 none。',
      usage: 'TYPE <key>',
      example: 'SET s "v"\nTYPE s\nstring\n\nRPUSH l "a"\nTYPE l\nlist\n\nTYPE not:exists\nnone',
      tags: ['type', '类型', '排查']
    },
    {
      cmd: 'EXISTS key',
      title: '判断键是否存在',
      cat: '键管理',
      desc: '键存在返回 1，不存在返回 0。可一次传入多个键，返回存在的个数。',
      usage: 'EXISTS <key> [<key> ...]',
      example: 'EXISTS user:1\n(integer) 1\n\nEXISTS user:1 user:2 not:exists\n(integer) 2\n\n# 与 SETNX 配合做幂等\nSETNX order:1001:done 1',
      tags: ['exists', '存在', '判断', '幂等']
    },
    {
      cmd: 'DEL key',
      title: '删除键',
      cat: '键管理',
      desc: '删除一个或多个键并返回删除数量。大键删除会阻塞主线程，生产环境优先用 UNLINK 异步释放。',
      usage: 'DEL <key> [<key> ...]',
      example: 'DEL user:1\n(integer) 1\n\nDEL user:2 user:3 not:exists\n(integer) 2\n\n# 大键异步删除\nUNLINK big:hash',
      tags: ['del', '删除', '阻塞', 'unlink']
    },
    {
      cmd: 'UNLINK key',
      title: '异步删除键',
      cat: '键管理',
      desc: '在键空间中立即移除键，但把内存释放放到后台线程，避免删除大键时阻塞。语义与 DEL 相同。',
      usage: 'UNLINK <key> [<key> ...]',
      example: 'UNLINK big:list\n(integer) 1\n\nUNLINK cache:1 cache:2 cache:3\n(integer) 3\n\n# 对比同步删除\nDEL big:list',
      tags: ['unlink', '异步', '大键', '释放']
    },
    {
      cmd: 'RENAME key newkey',
      title: '重命名键',
      cat: '键管理',
      desc: '把键改名为 newkey，newkey 已存在会被覆盖。RENAMENX 仅在 newkey 不存在时改名。',
      usage: 'RENAME <key> <newkey>\nRENAMENX <key> <newkey>',
      example: 'SET tmp:data "v"\nRENAME tmp:data data:2024\nOK\n\nRENAMENX data:2024 data:2025\n(integer) 0\n\n# 改名会保留 TTL\nTTL data:2024',
      tags: ['rename', '重命名', 'renamenx', '覆盖']
    },
    {
      cmd: 'MOVE key db',
      title: '移动键到其他库',
      cat: '键管理',
      desc: '把键从当前库移动到目标库，目标库已有同名键则失败。集群模式不支持。',
      usage: 'MOVE <key> <db>',
      example: 'SELECT 0\nSET tmp:key "v"\nMOVE tmp:key 1\n(integer) 1\n\nSELECT 1\nGET tmp:key\n"v"\n\n# 目标库已存在则失败\nMOVE tmp:key 1',
      tags: ['move', '数据库', '迁移', '多库']
    },
    {
      cmd: 'EXPIRE key seconds',
      title: '设置过期时间',
      cat: '过期与TTL',
      desc: '给键设置秒级存活时间，成功返回 1。Redis 7 支持 NX/XX/GT/LT 条件；PEXPIRE 为毫秒级。',
      usage: 'EXPIRE <key> <seconds> [NX|XX|GT|LT]',
      example: 'SET session:abc "token"\nEXPIRE session:abc 3600\n(integer) 1\n\n# 只在没有过期时间时设置\nEXPIRE session:abc 7200 NX\n\n# 毫秒级\nPEXPIRE session:abc 1500',
      tags: ['expire', '过期', 'NX', '毫秒', 'pexpire']
    },
    {
      cmd: 'TTL key',
      title: '查看剩余存活时间',
      cat: '过期与TTL',
      desc: '返回剩余秒数：-1 表示存在但无过期时间，-2 表示键不存在。PTTL 返回毫秒。',
      usage: 'TTL <key>\nPTTL <key>',
      example: 'SET k "v" EX 60\nTTL k\n(integer) 60\n\nSET persist:key "v"\nTTL persist:key\n(integer) -1\n\nTTL not:exists\n(integer) -2',
      tags: ['ttl', 'pttl', '剩余时间', '过期']
    },
    {
      cmd: 'PERSIST key',
      title: '移除过期时间',
      cat: '过期与TTL',
      desc: '去掉键的过期时间使其永久存在，成功返回 1；键不存在或本来就没有 TTL 返回 0。',
      usage: 'PERSIST <key>',
      example: 'SET k "v" EX 60\nTTL k\n(integer) 60\nPERSIST k\n(integer) 1\nTTL k\n(integer) -1\n\nPERSIST k\n(integer) 0',
      tags: ['persist', '永久', '移除过期', 'ttl']
    },
    {
      cmd: 'EXPIREAT key timestamp',
      title: '按时间点过期',
      cat: '过期与TTL',
      desc: '在指定的 Unix 时间戳（秒）过期，PEXPIREAT 为毫秒。适合按业务截止时间清理数据。',
      usage: 'EXPIREAT <key> <unix-seconds>\nPEXPIREAT <key> <unix-millis>',
      example: 'SET coupon:1001 "unused"\nEXPIREAT coupon:1001 1767225600\n(integer) 1\nTTL coupon:1001\n\n# 查看键的绝对过期时间\nEXPIRETIME coupon:1001',
      tags: ['expireat', '时间戳', '截止', '过期']
    },
    {
      cmd: 'PUBLISH channel message',
      title: '发布消息',
      cat: '发布订阅',
      desc: '向频道发布消息，返回收到消息的订阅者数量。消息不持久化，没有订阅者时直接丢弃。',
      usage: 'PUBLISH <channel> <message>',
      example: 'PUBLISH news:tech "hello"\n(integer) 2\n\n# 查看活跃频道\nPUBSUB CHANNELS "news:*"\n\n# 查看订阅数\nPUBSUB NUMSUB news:tech',
      tags: ['publish', '发布', '频道', 'pubsub']
    },
    {
      cmd: 'SUBSCRIBE channel',
      title: '订阅频道',
      cat: '发布订阅',
      desc: '订阅一个或多个频道，进入订阅模式后只能执行订阅相关命令。UNSUBSCRIBE 取消订阅。',
      usage: 'SUBSCRIBE <channel> [<channel> ...]',
      example: 'SUBSCRIBE news:tech\nReading messages... (press Ctrl-C to quit)\n1) "subscribe"\n2) "news:tech"\n3) (integer) 1\n\n# 收到消息\n1) "message"\n2) "news:tech"\n3) "hello"\n\nUNSUBSCRIBE news:tech',
      tags: ['subscribe', '订阅', '频道', '消息']
    },
    {
      cmd: 'PSUBSCRIBE pattern',
      title: '按模式订阅',
      cat: '发布订阅',
      desc: '用通配模式订阅多个频道，如 news:*。收到的是 pmessage，PUNSUBSCRIBE 取消。',
      usage: 'PSUBSCRIBE <pattern> [<pattern> ...]',
      example: 'PSUBSCRIBE "news:*"\n1) "psubscribe"\n2) "news:*"\n3) (integer) 1\n\n# 匹配到 news:tech 的消息\n1) "pmessage"\n2) "news:*"\n3) "news:tech"\n4) "hello"\n\nPUNSUBSCRIBE "news:*"',
      tags: ['psubscribe', '模式', '通配', 'pmessage']
    },
    {
      cmd: 'MULTI / EXEC',
      title: '事务执行',
      cat: '事务与脚本',
      desc: 'MULTI 开启事务后命令入队，EXEC 一次性按顺序执行。注意 Redis 事务不支持回滚，某条失败其余仍会执行。',
      usage: 'MULTI\n<command> ...\nEXEC\nDISCARD',
      example: 'MULTI\nOK\nSET account:1 100\nQUEUED\nINCR account:1\nQUEUED\nEXEC\n1) OK\n2) (integer) 101\n\n# 放弃事务\nMULTI\nSET k v\nDISCARD',
      tags: ['multi', 'exec', '事务', 'discard', '队列']
    },
    {
      cmd: 'WATCH key',
      title: '乐观锁监视',
      cat: '事务与脚本',
      desc: '监视键，若在 EXEC 前被其他客户端修改，事务将放弃执行并返回 nil。配合 MULTI 实现 CAS。',
      usage: 'WATCH <key> [<key> ...]\nUNWATCH',
      example: 'WATCH stock:1001\nGET stock:1001\n"10"\nMULTI\nDECR stock:1001\nEXEC\n(integer) 9\n\n# 若期间被改动，EXEC 返回 nil，需要重试\nUNWATCH',
      tags: ['watch', '乐观锁', 'CAS', '重试', 'unwatch']
    },
    {
      cmd: 'EVAL script numkeys key [arg ...]',
      title: '执行 Lua 脚本',
      cat: '事务与脚本',
      desc: '在服务端原子执行 Lua 脚本，numkeys 之后的键会传入 KEYS 数组，其余进 ARGV。适合复杂原子逻辑。',
      usage: 'EVAL "<script>" <numkeys> <key> ... <arg> ...',
      example: 'EVAL "return redis.call(\'SET\', KEYS[1], ARGV[1])" 1 lock:1 "on"\nOK\n\n# 原子比较并删除\nEVAL "if redis.call(\'GET\', KEYS[1]) == ARGV[1] then return redis.call(\'DEL\', KEYS[1]) else return 0 end" 1 lock:1 "on"\n(integer) 1',
      tags: ['eval', 'lua', '原子', '脚本', 'KEYS']
    },
    {
      cmd: 'EVALSHA sha1 numkeys key [arg ...]',
      title: '按 SHA1 执行脚本',
      cat: '事务与脚本',
      desc: '执行已缓存的脚本，避免每次传输脚本体。先 SCRIPT LOAD 拿到 SHA1；缓存丢失会返回 NOSCRIPT。',
      usage: 'SCRIPT LOAD "<script>"\nEVALSHA <sha1> <numkeys> <key> ... <arg> ...',
      example: 'SCRIPT LOAD "return redis.call(\'INCR\', KEYS[1])"\n"e0e1f9fabfc9d4800c877a703b823ac0578ff831"\n\nEVALSHA e0e1f9fabfc9d4800c877a703b823ac0578ff831 1 counter\n(integer) 1\n\nSCRIPT EXISTS e0e1f9fabfc9d4800c877a703b823ac0578ff831',
      tags: ['evalsha', 'sha1', '脚本缓存', 'noscript']
    },
    {
      cmd: 'SAVE',
      title: '同步生成 RDB',
      cat: '持久化与运维',
      desc: '阻塞式把当前数据快照写入 dump.rdb，期间无法处理请求。线上应使用 BGSAVE。',
      usage: 'SAVE',
      example: 'SAVE\nOK\n\n# 查看最近一次成功保存时间\nLASTSAVE\n(integer) 1767225600\n\n# 确认 RDB 配置\nCONFIG GET save',
      tags: ['save', 'rdb', '快照', '阻塞']
    },
    {
      cmd: 'BGSAVE',
      title: '后台生成 RDB',
      cat: '持久化与运维',
      desc: 'fork 子进程异步生成快照，主进程继续服务。可通过 INFO persistence 查看 rdb_bgsave_in_progress 与结果。',
      usage: 'BGSAVE [SCHEDULE]',
      example: 'BGSAVE\nBackground saving started\n\nINFO persistence\nrdb_bgsave_in_progress:0\nrdb_last_bgsave_status:ok\n\n# 查看快照文件\nCONFIG GET dir\nCONFIG GET dbfilename',
      tags: ['bgsave', '后台', '快照', 'fork', 'rdb']
    },
    {
      cmd: 'LASTSAVE',
      title: '上次保存时间',
      cat: '持久化与运维',
      desc: '返回最近一次成功保存 RDB 的 Unix 时间戳，可用于监控备份是否正常。',
      usage: 'LASTSAVE',
      example: 'LASTSAVE\n(integer) 1767225600\n\n# 转成可读时间（Linux）\ndate -d @1767225600\n\nINFO persistence\nrdb_last_save_time:1767225600',
      tags: ['lastsave', '备份', '时间戳', '监控']
    },
    {
      cmd: 'CONFIG GET pattern',
      title: '读取配置项',
      cat: '持久化与运维',
      desc: '按模式读取运行配置，支持 * 通配。常用项有 maxmemory、maxmemory-policy、appendonly、save、dir。',
      usage: 'CONFIG GET <pattern>',
      example: 'CONFIG GET maxmemory\nCONFIG GET maxmemory-policy\nCONFIG GET appendonly\nCONFIG GET save\nCONFIG GET "client-output-buffer-limit*"',
      tags: ['config', 'get', '配置', 'maxmemory', 'appendonly']
    },
    {
      cmd: 'CONFIG SET parameter value',
      title: '动态修改配置',
      cat: '持久化与运维',
      desc: '运行时修改配置，立即生效但不写入配置文件，重启后失效。需要持久化时配合 CONFIG REWRITE。',
      usage: 'CONFIG SET <parameter> <value>\nCONFIG REWRITE',
      example: 'CONFIG SET maxmemory 2gb\nOK\nCONFIG SET maxmemory-policy allkeys-lru\nOK\nCONFIG SET appendonly yes\nOK\n\n# 写回 redis.conf\nCONFIG REWRITE',
      tags: ['config', 'set', '动态', 'rewrite', 'maxmemory']
    },
    {
      cmd: 'BGREWRITEAOF',
      title: '重写 AOF 文件',
      cat: '持久化与运维',
      desc: '后台重写 AOF，用最小命令集压缩文件体积。Redis 7 的多文件 AOF 由 auto-aof-rewrite 自动触发。',
      usage: 'BGREWRITEAOF',
      example: 'BGREWRITEAOF\nBackground append only file rewriting started\n\nINFO persistence\naof_rewrite_in_progress:0\naof_last_bgrewrite_status:ok\n\nCONFIG GET appendfsync',
      tags: ['bgrewriteaof', 'aof', '压缩', '重写']
    },
    {
      cmd: 'SLOWLOG GET [count]',
      title: '查看慢查询日志',
      cat: '持久化与运维',
      desc: '返回超过 slowlog-log-slower-than 阈值的命令记录，包含耗时、参数和时间。RESET 清空，LEN 看数量。',
      usage: 'SLOWLOG GET [<count>]\nSLOWLOG LEN\nSLOWLOG RESET',
      example: 'CONFIG SET slowlog-log-slower-than 10000\nSLOWLOG GET 10\n1) 1) (integer) 14\n   2) (integer) 1767225600\n   3) (integer) 15234\n   4) 1) "KEYS"\n      2) "*"\n\nSLOWLOG LEN\nSLOWLOG RESET',
      tags: ['slowlog', '慢查询', '性能', '阈值', '排查']
    },
    {
      cmd: 'MONITOR',
      title: '实时命令流',
      cat: '持久化与运维',
      desc: '实时打印服务端收到的所有命令，调试和定位热点时非常有用，但开销大，切勿长时间在生产开启。',
      usage: 'MONITOR',
      example: 'MONITOR\nOK\n1767225600.123456 [0 127.0.0.1:52114] "GET" "user:1"\n1767225600.234567 [0 127.0.0.1:52114] "SET" "k" "v"\n\n# 只抓某类命令（shell 侧过滤）\nredis-cli MONITOR | grep -i "keys"',
      tags: ['monitor', '实时', '调试', '热点', '开销']
    },
    {
      cmd: 'MEMORY USAGE key',
      title: '估算键内存占用',
      cat: '持久化与运维',
      desc: '返回键及其值占用的字节数，SAMPLES 控制采样数量（0 为全量精确计算）。排查大键和内存增长常用。',
      usage: 'MEMORY USAGE <key> [SAMPLES <count>]',
      example: 'MEMORY USAGE user:1\n(integer) 104\n\nMEMORY USAGE big:hash SAMPLES 0\n(integer) 5242880\n\nMEMORY STATS\nMEMORY DOCTOR',
      tags: ['memory', '内存', '大键', 'samples', '排查']
    },
    {
      cmd: 'CLUSTER INFO',
      title: '集群状态概览',
      cat: '集群与主从',
      desc: '查看集群是否可用、槽位分配、已知节点数和集群状态。cluster_state 为 ok 才表示可正常服务。',
      usage: 'CLUSTER INFO',
      example: 'CLUSTER INFO\ncluster_state:ok\ncluster_slots_assigned:16384\ncluster_known_nodes:6\ncluster_size:3\n\n# 查看槽位分布\nCLUSTER SLOTS',
      tags: ['cluster', 'info', '集群', '槽位', '状态']
    },
    {
      cmd: 'CLUSTER NODES',
      title: '集群节点列表',
      cat: '集群与主从',
      desc: '列出所有节点的 ID、地址、角色、槽位和连接状态，是排查集群拓扑和主从关系的第一手信息。',
      usage: 'CLUSTER NODES',
      example: 'CLUSTER NODES\n07c37... 10.0.0.1:6379@16379 myself,master - 0 0 1 connected 0-5460\n4a2b1... 10.0.0.2:6379@16379 slave 07c37... 0 0 1 connected\n\n# 在集群模式下用 -c 跟随重定向\nredis-cli -c -p 6379 GET user:1',
      tags: ['cluster', 'nodes', '拓扑', '主从', '重定向']
    },
    {
      cmd: 'REPLICAOF host port',
      title: '设置主从复制',
      cat: '集群与主从',
      desc: '让当前实例成为指定主节点的从库，立即全量同步并持续增量复制。REPLICAOF NO ONE 提升为主库。',
      usage: 'REPLICAOF <host> <port>\nREPLICAOF NO ONE',
      example: 'REPLICAOF 10.0.0.1 6379\nOK\n\nINFO replication\nrole:slave\nmaster_host:10.0.0.1\nmaster_link_status:up\n\n# 主库执行，查看从库\nINFO replication\nconnected_slaves:2',
      tags: ['replicaof', '主从', '复制', 'slaveof', '故障切换']
    },
    {
      cmd: 'redis-cli --scan --pattern',
      title: '命令行批量扫描键',
      cat: '常用片段',
      desc: '用 SCAN 在 shell 侧批量列出匹配的键，不阻塞实例。可接 xargs 做批量删除或导出。',
      usage: 'redis-cli --scan --pattern "<pattern>"',
      example: 'redis-cli --scan --pattern "session:*"\nredis-cli -h 10.0.0.1 -p 6379 --scan --pattern "cache:*"\n\n# 批量删除\nredis-cli --scan --pattern "session:*" | xargs -r -n 1 redis-cli DEL',
      tags: ['scan', '批量', 'xargs', '删除', 'shell']
    },
    {
      cmd: 'redis-cli --bigkeys',
      title: '扫描大键',
      cat: '常用片段',
      desc: '采样统计各类型最大的键，快速发现可能引发阻塞或内存倾斜的大键。会执行 SCAN，生产低峰期使用。',
      usage: 'redis-cli --bigkeys [-i 0.1]',
      example: 'redis-cli --bigkeys\n\n# 控制扫描频率，降低压力\nredis-cli --bigkeys -i 0.1\n\n# 单独确认某个键\nMEMORY USAGE big:list SAMPLES 0',
      tags: ['bigkeys', '大键', '采样', '内存', '排查']
    },
    {
      cmd: 'redis-cli --latency',
      title: '测量实例延迟',
      cat: '常用片段',
      desc: '持续采样 PING 往返延迟，输出最小/最大/平均延迟。--latency-history 按时间段展示变化。',
      usage: 'redis-cli --latency\nredis-cli --latency-history -i 5',
      example: 'redis-cli --latency\nmin: 0, max: 2, avg: 0.31 (1024 samples)\n\n# 每 5 秒一段历史\nredis-cli --latency-history -i 5\n\n# 持续统计\nredis-cli --stat',
      tags: ['latency', '延迟', 'ping', '性能', '监控']
    },
    {
      cmd: 'redis-cli --stat',
      title: '实时统计面板',
      cat: '常用片段',
      desc: '周期性输出键数、内存、连接数、命中率和每秒命令数，快速了解实例整体负载变化。',
      usage: 'redis-cli --stat [-i <seconds>]',
      example: 'redis-cli --stat\n------- data ------ --------------------- load --------------------\nkeys       mem      clients blocked requests            connections\n1024       1.02M    3       0       1523 (+0)            12\n\nredis-cli --stat -i 2',
      tags: ['stat', '统计', '监控', '命中率', '负载']
    },
    {
      cmd: 'redis-cli --rdb dump.rdb',
      title: '远程拉取 RDB 快照',
      cat: '常用片段',
      desc: '通过复制协议把远端实例的 RDB 快照传到本地文件，可用于备份或迁移到另一套环境。',
      usage: 'redis-cli -h <host> -p <port> --rdb <file>',
      example: 'redis-cli -h 10.0.0.1 -p 6379 --rdb backup.rdb\n\n# 校验文件\nls -lh backup.rdb\n\n# 恢复到新实例（放到 dir 后启动）\nCONFIG GET dir\nCONFIG GET dbfilename',
      tags: ['rdb', '备份', '迁移', '快照', '导出']
    },
    {
      cmd: 'XADD key * field value',
      title: '追加流消息',
      cat: 'Stream',
      desc: '向 Stream 追加一条消息，* 表示由服务端生成递增 ID，也可显式指定毫秒时间戳-ID。返回新消息 ID。',
      usage: 'XADD <key> [MAXLEN <n>] * <field> <value> [<field> <value> ...]',
      example: 'XADD orders * user_id 1001 amount 99.5\n"1767225600123-0"\n\n# 显式指定 ID\nXADD orders 1767225600000-0 user_id 1002\n\n# 写入时顺便裁剪长度\nXADD orders MAXLEN 1000 * user_id 1003\n\nXLEN orders',
      tags: ['xadd', 'stream', '消息', '追加', 'maxlen']
    },
    {
      cmd: 'XREAD COUNT <n> STREAMS key <id>',
      title: '读取流消息',
      cat: 'Stream',
      desc: '按 ID 从 Stream 读取消息，0 表示从头读，$ 表示只读新消息。BLOCK 可阻塞等待，适合轻量消费。',
      usage: 'XREAD [COUNT <n>] [BLOCK <ms>] STREAMS <key> [<key> ...] <id> [<id> ...]',
      example: 'XREAD COUNT 10 STREAMS orders 0\nXREAD COUNT 10 STREAMS orders $\n\n# 阻塞最多 5 秒等待新消息\nXREAD BLOCK 5000 COUNT 10 STREAMS orders $\n\n# 多个流\nXREAD STREAMS orders payments $ $',
      tags: ['xread', 'stream', '读取', 'block', '游标']
    },
    {
      cmd: 'XRANGE key - +',
      title: '按 ID 区间读取',
      cat: 'Stream',
      desc: '返回 ID 区间内的消息，- 与 + 表示最小和最大 ID，( 表示开区间。COUNT 限制条数，XREVRANGE 反向读取。',
      usage: 'XRANGE <key> <start> <end> [COUNT <n>]\nXREVRANGE <key> <end> <start> [COUNT <n>]',
      example: 'XRANGE orders - +\nXRANGE orders 1767225600000-0 1767225601000-0\n\n# 开区间并限制条数\nXRANGE orders (1767225600000-0 + COUNT 5\n\n# 倒序取最近 3 条\nXREVRANGE orders + - COUNT 3',
      tags: ['xrange', 'xrevrange', '区间', 'id', 'stream']
    },
    {
      cmd: 'XLEN key',
      title: '流长度',
      cat: 'Stream',
      desc: '返回 Stream 中的消息条数，键不存在返回 0。与 XTRIM 配合可监控消息积压。',
      usage: 'XLEN <key>',
      example: 'XLEN orders\n(integer) 1000\n\nXLEN not:exists\n(integer) 0\n\n# 查看流内部结构\nXINFO STREAM orders',
      tags: ['xlen', '长度', '积压', 'stream']
    },
    {
      cmd: 'XGROUP CREATE key group <id|$>',
      title: '创建消费者组',
      cat: 'Stream',
      desc: '为 Stream 创建消费者组，$ 表示只消费新消息，0 表示从头消费。MKSTREAM 可在流不存在时自动创建。',
      usage: 'XGROUP CREATE <key> <group> <id|$> [MKSTREAM]',
      example: 'XGROUP CREATE orders cg1 $ MKSTREAM\nOK\n\n# 从最早消息开始消费\nXGROUP CREATE orders cg2 0\n\n# 查看组状态\nXINFO GROUPS orders\n\n# 删除组\nXGROUP DESTROY orders cg2',
      tags: ['xgroup', '消费者组', 'mkstream', 'stream']
    },
    {
      cmd: 'XREADGROUP GROUP <group> <consumer> ...',
      title: '消费者组读取',
      cat: 'Stream',
      desc: '以消费者身份读取组内未分配的消息，> 表示取新消息。读取后消息进入待确认列表，处理完需 XACK。',
      usage: 'XREADGROUP GROUP <group> <consumer> [COUNT <n>] [BLOCK <ms>] STREAMS <key> <id>',
      example: 'XREADGROUP GROUP cg1 consumer1 COUNT 10 STREAMS orders >\n\n# 查看待确认消息\nXPENDING orders cg1\n\n# 处理完确认\nXACK orders cg1 1767225600123-0\n\n# 认领超时未确认的消息\nXAUTOCLAIM orders cg1 consumer2 60000 0',
      tags: ['xreadgroup', '消费者组', 'pending', 'xack', 'stream']
    },
    {
      cmd: 'XACK key group <id> ...',
      title: '确认消息已处理',
      cat: 'Stream',
      desc: '把消息从消费者组的待确认列表移除，返回成功确认数量。未确认的消息可用 XPENDING 查看并重新认领。',
      usage: 'XACK <key> <group> <id> [<id> ...]',
      example: 'XACK orders cg1 1767225600123-0\n(integer) 1\n\n# 批量确认\nXACK orders cg1 1767225600124-0 1767225600125-0\n(integer) 2\n\nXPENDING orders cg1',
      tags: ['xack', '确认', 'pending', '消费']
    },
    {
      cmd: 'XDEL key <id> ...',
      title: '删除流消息',
      cat: 'Stream',
      desc: '按 ID 删除一条或多条消息，返回实际删除数量。删除不会立即释放内存，可配合 XTRIM 控制体积。',
      usage: 'XDEL <key> <id> [<id> ...]',
      example: 'XDEL orders 1767225600123-0\n(integer) 1\n\n# 批量删除\nXDEL orders 1767225600124-0 1767225600125-0\n\nXLEN orders\n\n# 删除后可用 XTRIM 进一步压缩',
      tags: ['xdel', '删除', '消息', 'stream']
    },
    {
      cmd: 'XTRIM key MAXLEN <n>',
      title: '裁剪流长度',
      cat: 'Stream',
      desc: '按最大长度或最小 ID 裁剪 Stream，控制内存占用。加 ~ 为近似裁剪，性能更好但可能多留少量消息。',
      usage: 'XTRIM <key> MAXLEN [~] <n> [LIMIT <n>]\nXTRIM <key> MINID [~] <id>',
      example: 'XTRIM orders MAXLEN 1000\n(integer) 20\n\n# 近似裁剪\nXTRIM orders MAXLEN ~ 1000\n\n# 只保留指定 ID 之后的消息\nXTRIM orders MINID 1767225600000\n\nXLEN orders',
      tags: ['xtrim', '裁剪', 'maxlen', 'minid', '内存']
    },
    {
      cmd: 'XINFO STREAM key',
      title: '查看流元信息',
      cat: 'Stream',
      desc: '返回 Stream 的长度、首个和最后一个消息 ID、消费者组数量等。XINFO GROUPS / CONSUMERS 可继续下钻。',
      usage: 'XINFO STREAM <key> [FULL]\nXINFO GROUPS <key>\nXINFO CONSUMERS <key> <group>',
      example: 'XINFO STREAM orders\nlength: 1000\nfirst-entry: 1) "1767225600000-0"\nlast-entry: 1) "1767225609999-0"\n\nXINFO GROUPS orders\nXINFO CONSUMERS orders cg1\n\n# FULL 输出更详细\nXINFO STREAM orders FULL',
      tags: ['xinfo', 'stream', '元信息', '消费者组', '排查']
    },
    {
      cmd: 'SETBIT key offset value',
      title: '设置二进制位',
      cat: 'Bitmap',
      desc: '把字符串键指定偏移位的值设为 0 或 1，偏移从 0 开始。常用于签到、活跃用户标记等海量布尔状态。',
      usage: 'SETBIT <key> <offset> <0|1>',
      example: 'SETBIT sign:20241201 1001 1\n(integer) 0\n\n# 查询某天是否签到\nGETBIT sign:20241201 1001\n(integer) 1\n\n# 统计签到人数\nBITCOUNT sign:20241201',
      tags: ['setbit', 'bitmap', '位图', '签到', '布尔']
    },
    {
      cmd: 'GETBIT key offset',
      title: '读取二进制位',
      cat: 'Bitmap',
      desc: '返回指定偏移位的值，越界偏移按 0 返回。适合快速判断某个用户 ID 是否被标记。',
      usage: 'GETBIT <key> <offset>',
      example: 'GETBIT sign:20241201 1001\n(integer) 1\n\nGETBIT sign:20241201 1002\n(integer) 0\n\n# 越界不报错，返回 0\nGETBIT sign:20241201 999999',
      tags: ['getbit', 'bitmap', '读取', '位', '判断']
    },
    {
      cmd: 'BITCOUNT key [start end]',
      title: '统计置位数量',
      cat: 'Bitmap',
      desc: '统计字符串中值为 1 的位数，可指定字节区间或加 BIT 按位区间。常用于统计活跃总数。',
      usage: 'BITCOUNT <key> [<start> <end> [BYTE|BIT]]',
      example: 'BITCOUNT sign:20241201\n(integer) 1\n\n# 只统计第一个字节\nBITCOUNT sign:20241201 0 0\n\n# 按位区间（Redis 7+）\nBITCOUNT sign:20241201 0 7 BIT',
      tags: ['bitcount', '统计', '位图', '区间', '活跃']
    },
    {
      cmd: 'BITOP AND destkey key ...',
      title: '位图运算',
      cat: 'Bitmap',
      desc: '对多个位图做 AND/OR/XOR/NOT 运算并把结果存入目标键。可实现多日活跃交集、连续签到等统计。',
      usage: 'BITOP <AND|OR|XOR|NOT> <destkey> <key> [<key> ...]',
      example: 'BITOP AND active sign:20241201 sign:20241202\n(integer) 126\n\nBITOP OR any sign:20241201 sign:20241202\nBITOP NOT inverted sign:20241201\n\n# 连续两天都活跃的人数\nBITCOUNT active',
      tags: ['bitop', 'and', 'or', 'xor', '位图运算']
    },
    {
      cmd: 'BITPOS key bit [start end]',
      title: '查找首个置位',
      cat: 'Bitmap',
      desc: '返回第一个值为指定 bit 的位置，找不到返回 -1。可用于查找第一个空闲位或首个活跃用户。',
      usage: 'BITPOS <key> <0|1> [<start> <end> [BYTE|BIT]]',
      example: 'BITPOS sign:20241201 1\n(integer) 1001\n\n# 找第一个 0\nBITPOS sign:20241201 0 0\n\n# 指定字节范围\nBITPOS sign:20241201 1 0 -1\n\n# 未找到返回 -1\nBITPOS empty:key 1',
      tags: ['bitpos', '查找', '位图', '首个', 'offset']
    },
    {
      cmd: 'PFADD key element ...',
      title: '添加基数估算元素',
      cat: 'HyperLogLog',
      desc: '向 HyperLogLog 添加元素，内部用固定约 12KB 估算去重数量。返回值表示内部结构是否变化，不代表实际数量。',
      usage: 'PFADD <key> <element> [<element> ...]',
      example: 'PFADD uv:20241201 user1 user2 user3\n(integer) 1\n\nPFADD uv:20241201 user1\n(integer) 0\n\nPFCOUNT uv:20241201\n(integer) 3',
      tags: ['pfadd', 'hyperloglog', 'uv', '去重', '估算']
    },
    {
      cmd: 'PFCOUNT key ...',
      title: '估算独立基数',
      cat: 'HyperLogLog',
      desc: '返回一个或多个 HyperLogLog 的近似去重数量，多键时先合并再估算。标准误差约 0.81%，适合 UV 统计。',
      usage: 'PFCOUNT <key> [<key> ...]',
      example: 'PFCOUNT uv:20241201\n(integer) 3\n\n# 多天合并估算\nPFCOUNT uv:20241201 uv:20241202 uv:20241203\n\n# 结果只是近似值，不适合精确对账\nPFCOUNT uv:month',
      tags: ['pfcount', '基数', 'uv', '估算', '误差']
    },
    {
      cmd: 'PFMERGE destkey sourcekey ...',
      title: '合并 HyperLogLog',
      cat: 'HyperLogLog',
      desc: '把多个 HyperLogLog 合并到目标键，用于按天汇总成周/月 UV。目标键也可同时作为源键参与合并。',
      usage: 'PFMERGE <destkey> <sourcekey> [<sourcekey> ...]',
      example: 'PFMERGE uv:week uv:20241201 uv:20241202\nOK\n\nPFCOUNT uv:week\n(integer) 5\n\n# 增量合并\nPFMERGE uv:total uv:total uv:20241203',
      tags: ['pfmerge', '合并', 'uv', '汇总', 'hyperloglog']
    },
    {
      cmd: 'GEOADD key longitude latitude member',
      title: '添加地理坐标',
      cat: 'Geo',
      desc: '把成员的经纬度写入有序集合，底层用 GeoHash 编码。支持 NX/XX/CH，坐标范围经度 -180~180、纬度 -85~85。',
      usage: 'GEOADD <key> [NX|XX] [CH] <longitude> <latitude> <member> ...',
      example: 'GEOADD cities 116.397 39.909 "Beijing"\nGEOADD cities 121.473 31.230 "Shanghai"\n(integer) 2\n\nGEOADD cities NX 113.264 23.129 "Guangzhou"\n\nGEOPOS cities "Beijing"',
      tags: ['geoadd', 'geo', '经纬度', '位置', 'geohash']
    },
    {
      cmd: 'GEOPOS key member ...',
      title: '查询成员坐标',
      cat: 'Geo',
      desc: '返回成员的经纬度，由于 GeoHash 编码会有微小误差。成员不存在时对应位置返回 nil。',
      usage: 'GEOPOS <key> <member> [<member> ...]',
      example: 'GEOPOS cities "Beijing"\n1) 1) "116.397..."\n   2) "39.909..."\n\n# 不存在的成员返回 nil\nGEOPOS cities "Nowhere"\n\nGEOHASH cities "Beijing"',
      tags: ['geopos', '坐标', 'geo', '查询', '位置']
    },
    {
      cmd: 'GEODIST key member1 member2 [unit]',
      title: '计算两点距离',
      cat: 'Geo',
      desc: '返回两个成员之间的球面距离，单位可选 m/km/mi/ft，默认米。适合计算门店与用户的直线距离。',
      usage: 'GEODIST <key> <member1> <member2> [m|km|mi|ft]',
      example: 'GEODIST cities "Beijing" "Shanghai"\n"1067.3..."\n\nGEODIST cities "Beijing" "Shanghai" km\n"1067.3..."\n\nGEODIST cities "Beijing" "Shanghai" mi',
      tags: ['geodist', '距离', 'geo', 'km', '门店']
    },
    {
      cmd: 'GEOSEARCH key FROMMEMBER member BYRADIUS <r> <unit>',
      title: '按范围搜索附近',
      cat: 'Geo',
      desc: '以成员或坐标为中心，按半径或矩形范围查找附近成员，支持排序、距离和坐标输出。替代已弃用的 GEORADIUS。',
      usage: 'GEOSEARCH <key> FROMMEMBER <member>|FROMLONLAT <lon> <lat> BYRADIUS <r> <unit>|BYBOX <w> <h> <unit> [ASC|DESC] [COUNT <n>] [WITHDIST]',
      example: 'GEOSEARCH cities FROMMEMBER "Beijing" BYRADIUS 100 km ASC\n\n# 按坐标搜索矩形范围\nGEOSEARCH cities FROMLONLAT 116.397 39.909 BYBOX 50 50 km WITHDIST\n\n# 只要最近 5 个\nGEOSEARCH cities FROMMEMBER "Beijing" BYRADIUS 500 km ASC COUNT 5',
      tags: ['geosearch', '附近', '范围', '半径', 'geo']
    },
    {
      cmd: 'GEOHASH key member ...',
      title: '获取 GeoHash 编码',
      cat: 'Geo',
      desc: '返回成员的 GeoHash 字符串，可用于跨系统共享位置或做前缀匹配。只是编码展示，不改变存储。',
      usage: 'GEOHASH <key> <member> [<member> ...]',
      example: 'GEOHASH cities "Beijing" "Shanghai"\n1) "wx4g0b7xrt0"\n2) "wtw3sjq6qy0"\n\n# 用编码反查坐标\nGEOPOS cities "Beijing"\n\n# 同一前缀表示相邻区域',
      tags: ['geohash', '编码', 'geo', '位置', '前缀']
    },
    {
      cmd: 'SDIFF / SDIFFSTORE key ...',
      title: '集合差集与存储',
      cat: '集合',
      desc: 'SDIFF 返回第一个集合中不属于后续集合的成员；SDIFFSTORE 把结果存入目标键并返回数量。',
      usage: 'SDIFF <key> [<key> ...]\nSDIFFSTORE <destkey> <key> [<key> ...]',
      example: 'SADD a "1" "2" "3"\nSADD b "2" "3" "4"\n\nSDIFF a b\n1) "1"\n\nSDIFFSTORE diff:ab a b\n(integer) 1\n\nSMEMBERS diff:ab',
      tags: ['sdiff', 'sdiffstore', '差集', '集合', '存储']
    },
    {
      cmd: 'SINTERSTORE / SUNIONSTORE destkey key ...',
      title: '交集并集存储',
      cat: '集合',
      desc: '计算多个集合的交集或并集并写入目标键，返回结果元素数量。适合把共同关注、标签合并结果缓存下来。',
      usage: 'SINTERSTORE <destkey> <key> [<key> ...]\nSUNIONSTORE <destkey> <key> [<key> ...]',
      example: 'SINTERSTORE both:ab a b\n(integer) 2\nSUNIONSTORE all:ab a b\n(integer) 4\n\nSMEMBERS both:ab\nSMEMBERS all:ab\n\n# 目标键已存在会被覆盖',
      tags: ['sinterstore', 'sunionstore', '交集', '并集', '缓存']
    },
    {
      cmd: 'SRANDMEMBER key [count]',
      title: '随机取集合成员',
      cat: '集合',
      desc: '随机返回一个或多个成员，正数 count 不重复，负数允许重复。适合抽奖、随机推荐等场景。',
      usage: 'SRANDMEMBER <key> [<count>]',
      example: 'SRANDMEMBER tags\n"redis"\n\n# 随机取 3 个不重复成员\nSRANDMEMBER tags 3\n\n# 负数允许重复\nSRANDMEMBER tags -3\n\n# 成员不会被移除',
      tags: ['srandmember', '随机', '抽奖', '集合', '推荐']
    },
    {
      cmd: 'SPOP key [count]',
      title: '随机弹出集合成员',
      cat: '集合',
      desc: '随机移除并返回一个或多个成员，适合从任务池中随机领取任务。成员弹空后键自动删除。',
      usage: 'SPOP <key> [<count>]',
      example: 'SPOP tasks\n"task-1"\n\n# 一次弹 2 个\nSPOP tasks 2\n1) "task-3"\n2) "task-5"\n\nEXISTS tasks\n\n# 与 SRANDMEMBER 不同，SPOP 会删除',
      tags: ['spop', '弹出', '随机', '任务池', '集合']
    },
    {
      cmd: 'SMOVE source destination member',
      title: '移动集合成员',
      cat: '集合',
      desc: '把成员从源集合原子地移动到目标集合，成员已存在则忽略。返回 1 表示移动成功，源集合无该成员返回 0。',
      usage: 'SMOVE <source> <destination> <member>',
      example: 'SMOVE backlog doing "task-1"\n(integer) 1\n\n# 源集合没有该成员则返回 0\nSMOVE backlog doing "missing"\n(integer) 0\n\nSMEMBERS doing',
      tags: ['smove', '移动', '成员', '集合', '任务']
    },
    {
      cmd: 'ZREVRANGE key start stop [WITHSCORES]',
      title: '按排名降序取成员',
      cat: '有序集合',
      desc: '按 score 从高到低返回区间成员，0 -1 取全部。排行榜取 Top N 最常用的命令。',
      usage: 'ZREVRANGE <key> <start> <stop> [WITHSCORES]',
      example: 'ZREVRANGE rank:score 0 2 WITHSCORES\n1) "alice"\n2) "105"\n3) "bob"\n4) "95"\n5) "carol"\n6) "80"\n\n# 取全部降序\nZREVRANGE rank:score 0 -1\n\n# 倒数第一名\nZREVRANGE rank:score -1 -1',
      tags: ['zrevrange', '降序', '排行榜', 'top', 'withscores']
    },
    {
      cmd: 'ZRANK / ZREVRANK key member',
      title: '查询成员排名',
      cat: '有序集合',
      desc: '返回成员按 score 升序（ZRANK）或降序（ZREVRANK）的排名，从 0 开始。成员不存在返回 nil。',
      usage: 'ZRANK <key> <member>\nZREVRANK <key> <member>',
      example: 'ZRANK rank:score "bob"\n(integer) 1\n\n# 降序排名\nZREVRANK rank:score "bob"\n(integer) 1\n\n# 成员不存在\nZRANK rank:score "nobody"\n(nil)',
      tags: ['zrank', 'zrevrank', '排名', '有序集合', 'nil']
    },
    {
      cmd: 'ZCARD key',
      title: '有序集合成员数',
      cat: '有序集合',
      desc: '返回有序集合的成员总数，键不存在返回 0。统计分数区间数量用 ZCOUNT。',
      usage: 'ZCARD <key>',
      example: 'ZCARD rank:score\n(integer) 3\n\nZCARD not:exists\n(integer) 0\n\n# 统计 80~100 分的成员数\nZCOUNT rank:score 80 100',
      tags: ['zcard', '数量', '成员', '有序集合', 'zcount']
    },
    {
      cmd: 'ZCOUNT key min max',
      title: '统计分数区间成员数',
      cat: '有序集合',
      desc: '返回 score 在 min 到 max 之间的成员数量，支持开区间和正负无穷。适合统计分数段分布。',
      usage: 'ZCOUNT <key> <min> <max>',
      example: 'ZCOUNT rank:score 80 100\n(integer) 2\n\n# 开区间与无穷\nZCOUNT rank:score "(80" "+inf"\n\nZCOUNT rank:score "-inf" "+inf"\n\n# 分数段分布\nZCOUNT rank:score 0 59',
      tags: ['zcount', '统计', '分数', '区间', '分布']
    },
    {
      cmd: 'ZREMRANGEBYSCORE key min max',
      title: '按分数区间删除',
      cat: '有序集合',
      desc: '删除 score 在区间内的所有成员并返回数量，常用于清理过期排行榜数据。按排名删除用 ZREMRANGEBYRANK。',
      usage: 'ZREMRANGEBYSCORE <key> <min> <max>',
      example: 'ZREMRANGEBYSCORE rank:score "-inf" 50\n(integer) 1\n\n# 只删指定区间\nZREMRANGEBYSCORE rank:score 60 70\n\n# 按排名删除前 3 名\nZREMRANGEBYRANK rank:score 0 2\n\nZCARD rank:score',
      tags: ['zremrangebyscore', '删除', '区间', '清理', '排行榜']
    },
    {
      cmd: 'ZRANGEBYLEX key min max',
      title: '按字典序查询',
      cat: '有序集合',
      desc: '当所有成员 score 相同时，按成员字典序返回区间。用 [ 表示包含端点、( 表示不包含，- 和 + 表示最小最大。',
      usage: 'ZRANGEBYLEX <key> <min> <max> [LIMIT <offset> <count>]',
      example: 'ZADD words 0 "apple" "banana" "cherry"\n\nZRANGEBYLEX words "[a" "[c"\n1) "apple"\n2) "banana"\n\n# 不含端点\nZRANGEBYLEX words "(a" "(c"\n\n# 全部\nZRANGEBYLEX words "-" "+"',
      tags: ['zrangebylex', '字典序', 'lex', '区间', '有序集合']
    },
    {
      cmd: 'HMGET key field [field ...]',
      title: '批量读取哈希字段',
      cat: '哈希',
      desc: '一次返回多个字段的值，不存在的字段返回 nil。比多次 HGET 少很多往返，适合读取对象部分属性。',
      usage: 'HMGET <key> <field> [<field> ...]',
      example: 'HMGET user:1 name age city\n1) "Alice"\n2) "31"\n3) "Beijing"\n\n# 不存在的字段返回 nil\nHMGET user:1 name nope\n1) "Alice"\n2) (nil)',
      tags: ['hmget', '批量', '字段', '哈希', 'nil']
    },
    {
      cmd: 'HKEYS / HVALS key',
      title: '列出字段或值',
      cat: '哈希',
      desc: 'HKEYS 返回所有字段名，HVALS 返回所有值，HLEN 返回字段数量。大哈希遍历仍推荐 HSCAN。',
      usage: 'HKEYS <key>\nHVALS <key>\nHLEN <key>',
      example: 'HKEYS user:1\n1) "name"\n2) "age"\n3) "city"\n\nHVALS user:1\n1) "Alice"\n2) "31"\n3) "Beijing"\n\nHLEN user:1\n(integer) 3',
      tags: ['hkeys', 'hvals', 'hlen', '字段', '哈希']
    },
    {
      cmd: 'HEXISTS key field',
      title: '判断哈希字段存在',
      cat: '哈希',
      desc: '字段存在返回 1，否则返回 0。适合判断对象是否已设置某个属性，批量判断可结合 HMGET。',
      usage: 'HEXISTS <key> <field>',
      example: 'HEXISTS user:1 email\n(integer) 1\n\nHEXISTS user:1 phone\n(integer) 0\n\n# 哈希键不存在也返回 0\nHEXISTS not:exists name',
      tags: ['hexists', '存在', '字段', '哈希', '判断']
    },
    {
      cmd: 'HSCAN key cursor [MATCH pattern] [COUNT n]',
      title: '游标遍历哈希',
      cat: '哈希',
      desc: '分批遍历哈希字段，游标回到 0 表示结束，不阻塞实例。大哈希替代 HGETALL 的标准做法。',
      usage: 'HSCAN <key> <cursor> [MATCH <pattern>] [COUNT <n>] [NOVALUES]',
      example: 'HSCAN user:1 0\n1) "0"\n2) 1) "name"\n   2) "Alice"\n\n# 匹配字段并限制数量\nHSCAN user:1 0 MATCH "a*" COUNT 100\n\n# 只取字段名（Redis 7.4+）\nHSCAN user:1 0 NOVALUES',
      tags: ['hscan', '游标', '遍历', '大哈希', '不阻塞']
    },
    {
      cmd: 'LINDEX / LSET key index',
      title: '按下标读取或修改',
      cat: '列表',
      desc: 'LINDEX 返回指定下标元素，LSET 修改指定下标的值。负下标从尾部算，越界时 LSET 会报错。',
      usage: 'LINDEX <key> <index>\nLSET <key> <index> <element>',
      example: 'LINDEX queue:mail 0\n"m1"\n\n# 修改指定下标\nLSET queue:mail 0 "m1-new"\nOK\n\n# 负下标取最后一个\nLINDEX queue:mail -1\n\n# 越界报错\nLSET queue:mail 99 "x"',
      tags: ['lindex', 'lset', '下标', '列表', '修改']
    },
    {
      cmd: 'LTRIM key start stop',
      title: '裁剪列表区间',
      cat: '列表',
      desc: '只保留闭区间内的元素，其余删除。常用来保留最近 N 条日志或限制队列长度，0 -1 表示不裁剪。',
      usage: 'LTRIM <key> <start> <stop>',
      example: 'LTRIM queue:mail 0 99\nOK\n\n# 只保留最近 1000 条\nLTRIM logs:recent 0 999\n\nLLEN logs:recent\n\n# 清空列表\nLTRIM logs:recent 1 0',
      tags: ['ltrim', '裁剪', '保留', '列表', '队列']
    },
    {
      cmd: 'LINSERT key BEFORE|AFTER pivot element',
      title: '在指定元素前后插入',
      cat: '列表',
      desc: '在列表中第一个等于 pivot 的元素前或后插入新元素，返回插入后长度。找不到 pivot 返回 -1。',
      usage: 'LINSERT <key> <BEFORE|AFTER> <pivot> <element>',
      example: 'RPUSH tasks "a" "c"\nLINSERT tasks BEFORE "c" "b"\n(integer) 3\n\nLINSERT tasks AFTER "c" "d"\n(integer) 4\n\nLRANGE tasks 0 -1\n\n# pivot 不存在\nLINSERT tasks AFTER "zzz" "x"\n(integer) -1',
      tags: ['linsert', '插入', 'before', 'after', '列表']
    },
    {
      cmd: 'LMOVE / RPOPLPUSH source destination',
      title: '原子移动列表元素',
      cat: '列表',
      desc: '从一个列表的一端弹出元素并推入另一个列表，整个过程原子完成。适合实现可靠队列和任务转移。',
      usage: 'LMOVE <source> <destination> <LEFT|RIGHT> <LEFT|RIGHT>\nRPOPLPUSH <source> <destination>',
      example: 'LMOVE backlog doing LEFT RIGHT\n"job1"\n\n# 阻塞版本\nBLMOVE backlog doing LEFT RIGHT 5\n\n# 旧命令等价写法\nRPOPLPUSH backlog doing\n\nLRANGE doing 0 -1',
      tags: ['lmove', 'rpoplpush', '原子', '移动', '队列']
    },
    {
      cmd: 'BLPOP key [key ...] timeout',
      title: '阻塞式左弹出',
      cat: '列表',
      desc: '从多个列表左侧阻塞弹出元素，timeout 为秒，0 表示永久阻塞。返回 [键名, 元素]，适合消费者等待任务。',
      usage: 'BLPOP <key> [<key> ...] <timeout>',
      example: 'BLPOP queue:mail 5\n1) "queue:mail"\n2) "m1"\n\n# 同时监听高低优先级队列\nBLPOP queue:high queue:low 0\n\n# 超时返回 nil\nBLPOP empty:queue 1\n(nil)',
      tags: ['blpop', '阻塞', '弹出', '队列', '消费者']
    },
    {
      cmd: 'SETRANGE / GETRANGE key offset',
      title: '按偏移读写字符串',
      cat: '字符串',
      desc: 'SETRANGE 从指定偏移覆盖写入，长度不足会补零字节；GETRANGE 取子串，负下标从末尾算。',
      usage: 'SETRANGE <key> <offset> <value>\nGETRANGE <key> <start> <end>',
      example: 'SET greeting "Hello World"\nSETRANGE greeting 6 "Redis"\n(integer) 11\nGET greeting\n"Hello Redis"\n\nGETRANGE greeting 0 4\n"Hello"\nGETRANGE greeting -5 -1\n"Redis"',
      tags: ['setrange', 'getrange', '偏移', '子串', '字符串']
    },
    {
      cmd: 'INCRBY / DECRBY key increment',
      title: '按步长增减',
      cat: '字符串',
      desc: '对整数字符串原子加/减指定步长，键不存在按 0 处理。比先 GET 再 SET 安全，适合计数和库存扣减。',
      usage: 'INCRBY <key> <increment>\nDECRBY <key> <decrement>',
      example: 'SET counter 10\nINCRBY counter 5\n(integer) 15\nDECRBY counter 3\n(integer) 12\n\n# 键不存在按 0 处理\nINCRBY new:counter 7\n(integer) 7',
      tags: ['incrby', 'decrby', '步长', '原子', '计数']
    },
    {
      cmd: 'INCRBYFLOAT key increment',
      title: '浮点数原子增减',
      cat: '字符串',
      desc: '对浮点字符串原子加减，返回新值。存在二进制浮点误差，金额类场景建议用整数分存储。',
      usage: 'INCRBYFLOAT <key> <increment>',
      example: 'SET price 10.5\nINCRBYFLOAT price 0.5\n"11"\nINCRBYFLOAT price -1.25\n"9.75"\n\n# 金额建议以分为单位用 INCRBY\nSET price:cent 1050\nINCRBY price:cent 50',
      tags: ['incrbyfloat', '浮点', '原子', '金额', '误差']
    },
    {
      cmd: 'MSETNX key value ...',
      title: '批量写入且不覆盖',
      cat: '字符串',
      desc: '当所有给定键都不存在时，原子地写入全部键值；任一键已存在则全部不写入，返回 0。',
      usage: 'MSETNX <key> <value> [<key> <value> ...]',
      example: 'MSETNX k1 "v1" k2 "v2"\n(integer) 1\n\n# 任一键已存在则全部失败\nMSETNX k1 "x" k3 "v3"\n(integer) 0\n\nMGET k1 k3',
      tags: ['msetnx', '批量', '不覆盖', '原子', '字符串']
    },
    {
      cmd: 'RANDOMKEY',
      title: '随机返回一个键',
      cat: '键管理',
      desc: '从当前库随机返回一个键，空库返回 nil。适合抽样检查数据，不适合遍历全量键。',
      usage: 'RANDOMKEY',
      example: 'RANDOMKEY\n"user:1"\n\n# 空库返回 nil\nRANDOMKEY\n(nil)\n\n# 有键时可用于随机抽样\nTYPE $(RANDOMKEY)',
      tags: ['randomkey', '随机', '抽样', '键', 'nil']
    },
    {
      cmd: 'TOUCH key [key ...]',
      title: '更新键访问时间',
      cat: '键管理',
      desc: '更新一个或多个键的最后访问时间，返回存在的键数量。会影响 LRU/LFU 淘汰顺序，不改变值。',
      usage: 'TOUCH <key> [<key> ...]',
      example: 'TOUCH user:1 user:2\n(integer) 2\n\n# 查看空闲时间\nOBJECT IDLETIME user:1\n\n# 与 EXISTS 的区别：TOUCH 参与淘汰策略\nTOUCH hot:key',
      tags: ['touch', '访问时间', 'lru', 'lfu', '键管理']
    },
    {
      cmd: 'COPY source destination [DB db] [REPLACE]',
      title: '复制键',
      cat: '键管理',
      desc: '复制源键到目标键，可跨库复制。默认目标已存在时失败，REPLACE 覆盖。复制后两者相互独立。',
      usage: 'COPY <source> <destination> [DB <db>] [REPLACE]',
      example: 'COPY src dst\n(integer) 1\n\n# 覆盖已存在的目标\nCOPY src dst REPLACE\n\n# 复制到指定库\nCOPY src dst DB 1\n\n# 目标库中确认\nSELECT 1',
      tags: ['copy', '复制', '跨库', 'replace', '键管理']
    },
    {
      cmd: 'DUMP / RESTORE key',
      title: '序列化与恢复键',
      cat: '键管理',
      desc: 'DUMP 把键序列化为二进制字符串，RESTORE 用该字符串重建键。适合迁移单个键，跨版本需注意 RDB 格式兼容。',
      usage: 'DUMP <key>\nRESTORE <key> <ttl-ms> <serialized-value> [REPLACE]',
      example: 'DUMP user:1\n"\\x00\\x03..."\n\n# 恢复为新键，0 表示不过期\nRESTORE user:1:copy 0 "\\x00\\x03..."\nOK\n\n# 带过期并覆盖\nRESTORE user:1:copy 3600 "..." REPLACE',
      tags: ['dump', 'restore', '序列化', '迁移', '备份']
    },
    {
      cmd: 'OBJECT ENCODING key',
      title: '查看内部编码',
      cat: '键管理',
      desc: '返回键值底层编码，如 int、embstr、raw、listpack、quicklist、hashtable、skiplist。排查内存占用和类型优化时有用。',
      usage: 'OBJECT ENCODING <key>\nOBJECT REFCOUNT <key>\nOBJECT IDLETIME <key>',
      example: 'OBJECT ENCODING user:1\n"listpack"\n\nOBJECT ENCODING counter\n"int"\n\n# 引用计数与空闲时间\nOBJECT REFCOUNT user:1\nOBJECT IDLETIME user:1\n\nCONFIG GET "*-max-listpack-entries"',
      tags: ['object', 'encoding', '编码', '内存', '排查']
    },
    {
      cmd: 'PEXPIRETIME key',
      title: '查看绝对过期时间',
      cat: '键管理',
      desc: '返回键过期的 Unix 毫秒时间戳，EXPIRETIME 为秒。键无过期返回 -1，键不存在返回 -2。',
      usage: 'PEXPIRETIME <key>\nEXPIRETIME <key>',
      example: 'SET k "v" EX 60\nPEXPIRETIME k\n(integer) 1767225660000\n\n# 秒级\nEXPIRETIME k\n\n# 无过期 / 不存在\nSET persist:key "v"\nPEXPIRETIME persist:key\n(integer) -1',
      tags: ['pexpiretime', 'expiretime', '过期', '时间戳', '键管理']
    },
    {
      cmd: 'INFO memory',
      title: '查看内存专项信息',
      cat: '持久化与运维',
      desc: '只输出内存分节：使用量、RSS、峰值、碎片率和淘汰策略。排查内存增长与碎片问题的第一步。',
      usage: 'INFO memory',
      example: 'INFO memory\nused_memory_human:1.02M\nused_memory_rss_human:8.50M\nmaxmemory_human:0B\nmaxmemory_policy:noeviction\nmem_fragmentation_ratio:8.33\n\n# 只看碎片率\nredis-cli INFO memory | grep fragmentation',
      tags: ['info', 'memory', '内存', '碎片率', 'maxmemory']
    },
    {
      cmd: 'CONFIG REWRITE',
      title: '配置写回文件',
      cat: '持久化与运维',
      desc: '把当前运行配置写回启动时使用的 redis.conf，使 CONFIG SET 的修改在重启后仍然生效。',
      usage: 'CONFIG REWRITE',
      example: 'CONFIG SET maxmemory 2gb\nOK\nCONFIG REWRITE\nOK\n\n# 确认已写入\nCONFIG GET maxmemory\n\n# 配置文件路径\nCONFIG GET dir',
      tags: ['config', 'rewrite', '持久化', '配置文件', '运维']
    },
    {
      cmd: 'CLIENT KILL <filter>',
      title: '关闭客户端连接',
      cat: '持久化与运维',
      desc: '按 ID、地址、类型或空闲时间关闭连接，返回关闭数量。排查连接泄漏或强制下线异常客户端时使用。',
      usage: 'CLIENT KILL [ID <id>] [ADDR <ip:port>] [TYPE <type>] [SKIPME yes|no] [MAXAGE <seconds>]',
      example: 'CLIENT KILL ID 3\n(integer) 1\n\n# 按地址关闭\nCLIENT KILL ADDR 127.0.0.1:52114\n\n# 关闭空闲超过 600 秒的普通连接\nCLIENT KILL TYPE normal SKIPME yes MAXAGE 600\n\nCLIENT LIST',
      tags: ['client', 'kill', '连接', '泄漏', '运维']
    },
    {
      cmd: 'WAIT numreplicas timeout',
      title: '等待副本确认',
      cat: '持久化与运维',
      desc: '阻塞等待写命令同步到指定数量的副本，返回实际确认数。用于手动提升写一致性，timeout 为毫秒。',
      usage: 'WAIT <numreplicas> <timeout-ms>',
      example: 'SET k "v"\nWAIT 1 100\n(integer) 1\n\n# 等待至少 2 个副本，最多 500ms\nWAIT 2 500\n(integer) 2\n\n# 配合 WAITAOF 等待 AOF 落盘\nWAITAOF 1 1 100',
      tags: ['wait', '副本', '一致性', '同步', '阻塞']
    },
    {
      cmd: 'redis-benchmark -h <host> -p <port> -n <requests>',
      title: '基准压测',
      cat: '持久化与运维',
      desc: '对实例做吞吐和延迟压测，可指定命令、并发、数据量和管道。压测会写入数据，避免直接打生产主库。',
      usage: 'redis-benchmark -h <host> -p <port> -n <requests> -c <clients> [-t <tests>] [-P <pipeline>] [-q]',
      example: 'redis-benchmark -h 127.0.0.1 -p 6379 -n 100000 -c 50 -q\n\n# 只测 set/get\nredis-benchmark -h 127.0.0.1 -p 6379 -t set,get -n 100000 -q\n\n# 管道提升吞吐\nredis-benchmark -h 127.0.0.1 -p 6379 -n 1000000 -P 16 -q',
      tags: ['benchmark', '压测', '吞吐', '延迟', 'pipeline']
    },
    {
      cmd: 'ACL LIST',
      title: '列出 ACL 用户',
      cat: 'ACL 与安全',
      desc: '以规则形式列出所有用户及其开关、密码、键模式和命令权限。Redis 6+ 用 ACL 替代单一 requirepass。',
      usage: 'ACL LIST',
      example: 'ACL LIST\nuser default on nopass ~* &* +@all\nuser app on >pass ~app:* +@read +@write -@dangerous\n\n# 查看当前用户\nACL WHOAMI\n\n# 查看指定用户详情\nACL GETUSER app',
      tags: ['acl', 'list', '用户', '权限', '安全']
    },
    {
      cmd: 'ACL WHOAMI',
      title: '查看当前 ACL 用户',
      cat: 'ACL 与安全',
      desc: '返回当前连接认证的用户名。未开启 ACL 时通常为 default，排查权限问题时先确认身份。',
      usage: 'ACL WHOAMI',
      example: 'ACL WHOAMI\n"default"\n\n# 查看当前用户权限\nACL GETUSER default\n\n# 列出全部用户\nACL USERS\n\n# 切换用户\nAUTH app Str0ngPass!',
      tags: ['acl', 'whoami', '当前用户', '身份', '安全']
    },
    {
      cmd: 'ACL SETUSER <username> ...',
      title: '创建或修改 ACL 用户',
      cat: 'ACL 与安全',
      desc: '按规则创建或更新用户：on/off 开关、>password 设密码、~pattern 限定键、+/-@category 控制命令。最小权限原则。',
      usage: 'ACL SETUSER <username> [on|off] [>password] [~<keypattern>] [+<command>|-<command>|+@<category>|-@<category>]',
      example: 'ACL SETUSER app on >Str0ngPass! ~app:* +@read +@write -@dangerous\nOK\n\n# 只读缓存用户\nACL SETUSER readonly on >pass ~cache:* +@read\n\n# 保存 ACL 到文件\nACL SAVE\n\nACL GETUSER app',
      tags: ['acl', 'setuser', '用户', '最小权限', '安全']
    },
    {
      cmd: 'ACL CAT [category]',
      title: '查看命令类别',
      cat: 'ACL 与安全',
      desc: '不带参数列出所有 ACL 命令类别，指定类别则列出其中命令。用类别授权比逐条列命令更易维护。',
      usage: 'ACL CAT [<category>]',
      example: 'ACL CAT\nACL CAT read\nACL CAT write\nACL CAT dangerous\n\n# 查看某用户实际命令权限\nACL GETUSER app\n\n# 查看命令属于哪些类别\nACL CAT',
      tags: ['acl', 'cat', '命令类别', '授权', '安全']
    },
    {
      cmd: 'AUTH [username] password',
      title: '认证身份',
      cat: 'ACL 与安全',
      desc: '用密码认证，Redis 6+ 可带用户名。认证成功后连接继承该用户权限，失败会返回错误。',
      usage: 'AUTH <password>\nAUTH <username> <password>',
      example: 'AUTH default secret\nOK\n\n# Redis 6+ 用户名认证\nAUTH app Str0ngPass!\nOK\n\nACL WHOAMI\n"app"\n\n# 连接串方式\n# redis-cli -u redis://app:pass@127.0.0.1:6379/0',
      tags: ['auth', '认证', '密码', '用户', '安全']
    },
    {
      cmd: 'CONFIG SET requirepass <password>',
      title: '设置连接密码',
      cat: 'ACL 与安全',
      desc: '为 default 用户设置密码，之后客户端需 AUTH 才能执行命令。属于全局开关，建议配合 ACL 做细粒度授权。',
      usage: 'CONFIG SET requirepass "<password>"\nCONFIG REWRITE',
      example: 'CONFIG SET requirepass "Str0ngPass!"\nOK\n\n# 之后的命令需先认证\nAUTH Str0ngPass!\nOK\n\n# 持久化并确认\nCONFIG REWRITE\nCONFIG GET requirepass',
      tags: ['requirepass', '密码', '认证', '安全', 'config']
    },
    {
      cmd: 'redis-cli -p <port>',
      title: '指定端口连接',
      cat: '连接与信息',
      desc: '只指定端口，主机默认 127.0.0.1，适合本机多实例。生产环境通常再配合 -h 显式指定地址。',
      usage: 'redis-cli -p <port> [-h <host>]',
      example: 'redis-cli -p 6380\nredis-cli -h 10.0.0.8 -p 6380\n\n# 连接后确认实例端口\nredis-cli -p 6380 INFO server | grep tcp_port\ntcp_port:6380',
      tags: ['redis-cli', 'port', '端口', '连接', '多实例']
    },
    {
      cmd: 'redis-cli -s <socket>',
      title: 'Unix socket 连接',
      cat: '连接与信息',
      desc: '通过 Unix domain socket 连接本机实例，省去 TCP 开销，适合高并发本机访问。socket 路径由 unixsocket 配置决定。',
      usage: 'redis-cli -s <socket-path>',
      example: 'redis-cli -s /tmp/redis.sock\nredis-cli -s /var/run/redis/redis.sock PING\nPONG\n\n# 确认服务端已开启 socket\nCONFIG GET unixsocket\n1) "unixsocket"\n2) "/tmp/redis.sock"',
      tags: ['redis-cli', 'unixsocket', 'socket', '本机', '连接']
    },
    {
      cmd: 'redis-cli --pipe',
      title: '管道批量导入',
      cat: '常用片段',
      desc: '把 stdin 中按 RESP 协议格式组织的数据批量灌入实例，吞吐远高于逐条命令，常用于大批量导入和数据迁移。',
      usage: 'redis-cli -h <host> -p <port> --pipe < commands.txt',
      example: 'redis-cli --pipe < commands.txt\n\n# 生成 RESP 数据后通过管道导入\ncat data.txt | redis-cli -h 10.0.0.8 -p 6379 --pipe\n\n# 结束时输出错误数与回复数\nAll data transferred. Waiting for the last reply...\nerrors: 0, replies: 1000',
      tags: ['pipe', '批量导入', 'RESP', '迁移', '吞吐']
    },
    {
      cmd: 'redis-cli --cluster <subcommand>',
      title: '集群管理',
      cat: '集群与主从',
      desc: '封装集群运维子命令：create 建集群、check 体检、add-node 加节点、reshard 迁槽、rebalance 均衡、del-node 下线，是扩缩容的主要入口。',
      usage: 'redis-cli --cluster create <ip:port> ... --cluster-replicas <n>\nredis-cli --cluster check|add-node|reshard|rebalance|del-node ...',
      example: 'redis-cli --cluster create 10.0.0.1:6379 10.0.0.2:6379 10.0.0.3:6379 --cluster-replicas 1\n\n# 体检与新增节点\nredis-cli --cluster check 10.0.0.1:6379\nredis-cli --cluster add-node 10.0.0.4:6379 10.0.0.1:6379\n\n# 交互式迁移槽位\nredis-cli --cluster reshard 10.0.0.1:6379',
      tags: ['cluster', 'create', 'check', 'reshard', '扩缩容']
    },
    {
      cmd: 'redis-cli --version',
      title: '查看客户端版本',
      cat: '连接与信息',
      desc: '打印 redis-cli 自身版本，可与服务端 redis_version 对比，确认客户端是否过旧导致命令或参数不被支持。',
      usage: 'redis-cli --version',
      example: 'redis-cli --version\nredis-cli 7.2.4\n\n# 对比服务端版本\nredis-cli INFO server | grep redis_version\nredis_version:7.2.4',
      tags: ['version', '版本', 'redis-cli', '兼容性']
    },
    {
      cmd: 'redis-cli --tls',
      title: 'TLS 加密连接',
      cat: '连接与信息',
      desc: '通过 TLS 连接实例，用 --cacert 校验证书，双向认证再带 --cert/--key。也可用 rediss:// URL 达到同样效果。',
      usage: 'redis-cli --tls --cacert <ca.pem> [--cert <cert.pem> --key <key.pem>] -h <host> -p <port>',
      example: 'redis-cli --tls --cacert ./ca.crt -h redis.example.com -p 6380\n\n# 双向认证\nredis-cli --tls --cacert ca.crt --cert client.crt --key client.key -h redis.example.com -p 6380\n\n# 等价写法\nredis-cli -u rediss://redis.example.com:6380',
      tags: ['tls', 'ssl', '加密', 'cacert', 'rediss']
    },
    {
      cmd: 'redis-cli --user <username> --pass <password>',
      title: 'ACL 用户认证连接',
      cat: 'ACL 与安全',
      desc: 'Redis 6+ 支持用 ACL 用户名加密码连接，--user 指定用户、--pass 指定密码，避免把凭据写进 URL 或命令行历史。',
      usage: 'redis-cli --user <username> --pass <password> [-h <host> -p <port>]',
      example: 'redis-cli --user app --pass Str0ngPass! -h 127.0.0.1 -p 6379\n\n# 连接后确认身份\n127.0.0.1:6379> ACL WHOAMI\n"app"\n\n# 密码从环境变量读取\nredis-cli --user app --pass "$REDIS_PASS"',
      tags: ['acl', 'user', 'pass', '认证', '安全']
    },
    {
      cmd: 'DEBUG <subcommand>',
      title: '内部调试命令',
      cat: '持久化与运维',
      desc: 'DEBUG SLEEP 阻塞主线程、DEBUG SET-ACTIVE-EXPIRE 开关主动过期、DEBUG JMAP 查看内存映射、DEBUG OBJECT 看键编码。属内部命令，生产必须禁用。',
      usage: 'DEBUG SLEEP <seconds>\nDEBUG SET-ACTIVE-EXPIRE <0|1>\nDEBUG JMAP\nDEBUG OBJECT <key>',
      example: 'DEBUG SLEEP 1\nOK\n\n# 临时关闭主动过期，只保留惰性过期（排查用）\nDEBUG SET-ACTIVE-EXPIRE 0\nDEBUG SET-ACTIVE-EXPIRE 1\n\n# 查看键的内部信息\nDEBUG OBJECT user:1\n\n# 生产在 redis.conf 里屏蔽该命令\n# rename-command DEBUG ""',
      tags: ['debug', 'sleep', '调试', '生产禁用', '运维']
    },
    {
      cmd: 'CLUSTER MEET <ip> <port>',
      title: '节点加入集群',
      cat: '集群与主从',
      desc: '让当前节点与目标节点握手，把对方纳入同一集群并同步节点信息。加入后还需分配槽位或设为副本才真正可用。',
      usage: 'CLUSTER MEET <ip> <port> [<cluster-bus-port>]',
      example: 'CLUSTER MEET 10.0.0.4 6379\nOK\n\n# 确认新节点已出现\nCLUSTER NODES\n\n# 让新节点成为某主库的副本（node-id 取自 CLUSTER NODES）\nCLUSTER REPLICATE 07c37a1b2c3d4e5f60718293a4b5c6d7e8f90123',
      tags: ['cluster', 'meet', '加入集群', '握手', '节点']
    },
    {
      cmd: 'FAILOVER [TO <host> <port>]',
      title: '手动故障切换',
      cat: '集群与主从',
      desc: '受控切主：主从架构下可用 FAILOVER TO 指定新主库；集群中在副本上执行 CLUSTER FAILOVER 让主库让位，TAKEOVER 可在主库失联时强制提升。',
      usage: 'FAILOVER [TO <host> <port>] [ABORT|TIMEOUT <ms>]\nCLUSTER FAILOVER [FORCE|TAKEOVER]',
      example: 'CLUSTER FAILOVER\nOK\n\n# 主库失联时强制提升副本\nCLUSTER FAILOVER TAKEOVER\n\n# 主从架构受控切主到指定实例\nFAILOVER TO 10.0.0.2 6379\n\n# 切换后确认角色\nROLE',
      tags: ['failover', '故障切换', 'cluster', '主从', '提升']
    },
    {
      cmd: 'XCLAIM <key> <group> <consumer> <min-idle-time> <id> ...',
      title: '认领待确认消息',
      cat: 'Stream',
      desc: '把消费者组中空闲超过 min-idle-time 毫秒的消息转给另一个消费者，常用来接管宕机消费者遗留的 pending 消息。JUSTID 只返回 ID。',
      usage: 'XCLAIM <key> <group> <consumer> <min-idle-time> <id> [<id> ...] [IDLE <ms>] [RETRYCOUNT <n>] [JUSTID]',
      example: 'XPENDING orders cg1 - + 10\n1) "1767225600123-0"\n\n# 把空闲超过 60 秒的消息转给 consumer2\nXCLAIM orders cg1 consumer2 60000 1767225600123-0\n\n# 只取 ID，不改重试计数\nXCLAIM orders cg1 consumer2 60000 1767225600123-0 JUSTID\n\n# 处理完记得确认\nXACK orders cg1 1767225600123-0',
      tags: ['xclaim', 'stream', 'pending', '认领', '消费者组']
    },
    {
      cmd: 'BITFIELD <key> ...',
      title: '位域读写与自增',
      cat: 'Bitmap',
      desc: '把字符串当作位数组，按 1-64 位任意宽度读写有符号/无符号整数：GET/SET/INCRBY，OVERFLOW 控制回绕、饱和或失败。适合紧凑计数器。',
      usage: 'BITFIELD <key> [GET <type> <offset>] [SET <type> <offset> <value>] [INCRBY <type> <offset> <increment>] [OVERFLOW <WRAP|SAT|FAIL>]',
      example: '# 取偏移 0 的 8 位无符号数\nBITFIELD counters GET u8 0\n\n# u4 计数器加 1，饱和不溢出\nBITFIELD counters OVERFLOW SAT INCRBY u4 8 1\n\n# 写入有符号 16 位，可一次执行多个子命令\nBITFIELD counters SET i16 16 -100 GET u8 0',
      tags: ['bitfield', 'bitmap', '位域', '计数器', 'overflow']
    },
    {
      cmd: 'INFO stats',
      title: '查看统计专项信息',
      cat: '持久化与运维',
      desc: '只输出统计分节：每秒命令数、连接总数、keyspace 命中/未命中（可算命中率）、过期键与淘汰键数量，是评估缓存效果的核心指标。',
      usage: 'INFO stats',
      example: 'INFO stats\ninstantaneous_ops_per_sec:1200\nkeyspace_hits:9800\nkeyspace_misses:200\nevicted_keys:0\nexpired_keys:15\n\n# 只看关键指标\nredis-cli INFO stats | grep -E "ops_per_sec|keyspace_|evicted"\n\n# 命中率 = hits / (hits + misses)\nredis-cli INFO stats | grep keyspace_',
      tags: ['info', 'stats', '命中率', 'ops', 'evicted']
    }
  ];

  window.RedisData = { CATS: CATS, COMMANDS: COMMANDS };
})();
