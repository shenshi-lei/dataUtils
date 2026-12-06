/* mongodb.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 mongodb.js 之前载入，挂到 window.MongodbData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '连接与信息', '数据库与集合', '文档 CRUD', '查询与投影',
    '更新操作符', '聚合管道', '索引与性能', '事务', '复制集与分片',
    '备份恢复', '权限与用户', '工具与排查', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'mongosh',
      title: '启动交互式 Shell',
      cat: '连接与信息',
      desc: '不带参数时连接本地 27017 的 test 库。新版 Shell 支持语法高亮、命令历史和 Promise，旧版 mongo 已废弃。',
      usage: 'mongosh [<db-address>] [--port <port>]',
      example: 'mongosh\n# 默认连接 mongodb://127.0.0.1:27017\n\nmongosh --port 27018\n# 指定端口\n\nmongosh --nodb\n# 不连接任何实例，仅做本地计算',
      tags: ['mongosh', 'shell', '连接', '本地', '交互']
    },
    {
      cmd: 'mongosh "mongodb://<host>:<port>/<db>"',
      title: '用连接串连接',
      cat: '连接与信息',
      desc: '用标准 URI 一次性指定地址、认证库和参数，是应用与运维最常用的连接方式。副本集需带 replicaSet 参数。',
      usage: 'mongosh "mongodb://[user:pass@]host:port/db?<options>"',
      example: 'mongosh "mongodb://127.0.0.1:27017/app"\n\nmongosh "mongodb://app:secret@10.0.0.8:27017/app?authSource=admin"\n\n# 副本集\nmongosh "mongodb://h1:27017,h2:27017,h3:27017/app?replicaSet=rs0"',
      tags: ['uri', '连接串', 'replicaSet', 'authSource', '远程']
    },
    {
      cmd: 'mongosh --host <h> --port <p> -u <user> -p',
      title: '分离参数认证连接',
      cat: '连接与信息',
      desc: '分别传入主机、端口和账号，-p 不带值时会安全提示输入密码。务必指定 authenticationDatabase，否则默认连 test 库认证。',
      usage: 'mongosh --host <host> --port <port> -u <user> -p --authenticationDatabase <db>',
      example: 'mongosh --host 10.0.0.8 --port 27017 -u admin -p --authenticationDatabase admin\n\n# 密码直接写在命令里（会留在历史记录，慎用）\nmongosh --host 10.0.0.8 -u app -p secret --authenticationDatabase app',
      tags: ['host', 'port', 'authenticationDatabase', '认证', '密码']
    },
    {
      cmd: 'db.version()',
      title: '查看服务端版本',
      cat: '连接与信息',
      desc: '返回 MongoDB 服务端版本号。驱动、索引特性和聚合算子都受版本限制，排查兼容性问题先看它。',
      usage: 'db.version()',
      example: 'db.version()\n# 例如 7.0.5\n\n# 同时看驱动的 Shell 版本\nmongosh --version\n\n# 更完整的构建信息\ndb.serverBuildInfo()',
      tags: ['version', '版本', '兼容', 'serverBuildInfo']
    },
    {
      cmd: 'db.stats()',
      title: '查看当前库统计',
      cat: '连接与信息',
      desc: '返回当前数据库的集合数、文档数、数据大小和索引大小，用于快速评估单库容量。',
      usage: 'db.stats(<scale>)',
      example: 'db.stats()\n# 默认以字节为单位\n\ndb.stats(1024 * 1024)\n# 以 MB 为单位输出\n\n# 只看集合数量\nprint(db.stats().collections)',
      tags: ['stats', '统计', '容量', 'dbStats', '大小']
    },
    {
      cmd: 'db.serverStatus()',
      title: '查看实例运行状态',
      cat: '连接与信息',
      desc: '输出连接数、内存、opcounters、复制和 WiredTiger 缓存等核心指标，是监控与排错的主要数据源。',
      usage: 'db.serverStatus()',
      example: 'db.serverStatus().connections\n# 当前连接数与可用连接数\n\ndb.serverStatus().opcounters\n# insert/query/update/delete 计数\n\ndb.serverStatus().wiredTiger.cache\n# WT 缓存使用情况',
      tags: ['serverStatus', '连接数', 'opcounters', 'WiredTiger', '监控']
    },
    {
      cmd: 'show dbs',
      title: '列出数据库',
      cat: '数据库与集合',
      desc: '显示所有数据库及大小。空库不会出现在列表中，因为 MongoDB 是延迟创建数据库的。',
      usage: 'show dbs',
      example: 'show dbs\n\n# 以编程方式列出\n db.adminCommand({ listDatabases: 1 }).databases.forEach(d => print(d.name))\n\n# 只看名称\ndb.adminCommand({ listDatabases: 1, nameOnly: true }).databases',
      tags: ['show dbs', '数据库列表', 'listDatabases', '空库']
    },
    {
      cmd: 'use <db>',
      title: '切换数据库',
      cat: '数据库与集合',
      desc: '切换到指定库，库不存在时会在首次写入时自动创建。切换只影响 Shell 会话，不产生任何写入。',
      usage: 'use <db>',
      example: 'use app\n# switched to db app\n\n# 查看当前库\ndb\n\n# 切到 admin 执行管理命令\nuse admin',
      tags: ['use', '切换', 'db', '当前库', 'admin']
    },
    {
      cmd: 'show collections',
      title: '列出集合',
      cat: '数据库与集合',
      desc: '显示当前库的所有集合，包含视图。等价于 db.getCollectionNames()，可加过滤条件。',
      usage: 'show collections',
      example: 'show collections\n\n# 只列出以 log 开头的集合\ndb.getCollectionNames().filter(n => n.startsWith("log"))\n\n# 带选项查看\ndb.getCollectionInfos({ type: "collection" })',
      tags: ['show collections', '集合列表', 'getCollectionNames', '视图']
    },
    {
      cmd: 'db.createCollection("<name>")',
      title: '创建集合',
      cat: '数据库与集合',
      desc: '显式创建集合，可同时设置校验规则、上限集合或排序规则。普通集合也可在首次插入时自动创建。',
      usage: 'db.createCollection("<name>", { <options> })',
      example: 'db.createCollection("users")\n\n# 带 JSON Schema 校验\ndb.createCollection("orders", {\n  validator: { $jsonSchema: { bsonType: "object", required: ["amount"] } }\n})\n\n# 固定大小集合，写满后覆盖最旧文档\ndb.createCollection("logs", { capped: true, size: 10485760 })',
      tags: ['createCollection', '创建集合', 'validator', 'capped', 'collation']
    },
    {
      cmd: 'db.<coll>.drop()',
      title: '删除集合',
      cat: '数据库与集合',
      desc: '删除集合及其全部文档和索引，操作不可恢复。删除前确认集合名，生产环境建议先备份。',
      usage: 'db.<collection>.drop()',
      example: 'db.users.drop()\n# 成功返回 true，集合不存在返回 false\n\n# 确认是否还存在\ndb.getCollectionNames().includes("users")\n\n# 删除前看文档数\ndb.users.countDocuments()',
      tags: ['drop', '删除集合', '不可恢复', '备份']
    },
    {
      cmd: 'db.dropDatabase()',
      title: '删除当前数据库',
      cat: '数据库与集合',
      desc: '删除当前 use 选中的整个数据库，包括所有集合和索引。执行前务必确认 db 名称。',
      usage: 'db.dropDatabase()',
      example: 'use staging\ndb.dropDatabase()\n# { ok: 1, dropped: "staging" }\n\n# 危险操作前先确认当前库\nprint(db.getName())',
      tags: ['dropDatabase', '删除库', '危险', 'staging']
    },
    {
      cmd: 'db.<coll>.insertOne(<doc>)',
      title: '插入单条文档',
      cat: '文档 CRUD',
      desc: '插入一条文档，未指定 _id 时自动生成 ObjectId。返回 insertedId，写入关注级别由 writeConcern 控制。',
      usage: 'db.<collection>.insertOne(<document>)',
      example: 'db.users.insertOne({\n  name: "Alice",\n  age: 30,\n  createdAt: new Date()\n})\n\n# 指定 _id\n db.users.insertOne({ _id: "u1001", name: "Bob" })',
      tags: ['insertOne', '插入', '文档', '_id', 'ObjectId']
    },
    {
      cmd: 'db.<coll>.insertMany([...])',
      title: '批量插入',
      cat: '文档 CRUD',
      desc: '一次插入多条文档，默认 ordered 为 true，遇错即停；ordered:false 会继续写入其余文档并汇总错误。',
      usage: 'db.<collection>.insertMany([<doc1>, <doc2>], { ordered: <bool> })',
      example: 'db.users.insertMany([\n  { name: "A", age: 20 },\n  { name: "B", age: 25 },\n  { name: "C", age: 30 }\n])\n\n# 遇错继续\ndb.users.insertMany([{ _id: 1 }, { _id: 1 }], { ordered: false })',
      tags: ['insertMany', '批量插入', 'ordered', 'bulk', '错误']
    },
    {
      cmd: 'db.<coll>.find(<filter>)',
      title: '查询多条文档',
      cat: '查询与投影',
      desc: '按条件查询并返回游标。mongosh 会自动迭代前 20 条，可用 it 继续；生产代码要显式限制返回量。',
      usage: 'db.<collection>.find(<filter>, <projection>)',
      example: 'db.users.find({ age: { $gte: 18 } })\n\n# 只看两个字段，排除 _id\ndb.users.find({}, { name: 1, age: 1, _id: 0 })\n\n# 继续查看后续结果\nit',
      tags: ['find', '查询', '游标', 'projection', 'it']
    },
    {
      cmd: 'db.<coll>.findOne(<filter>)',
      title: '查询单条文档',
      cat: '查询与投影',
      desc: '返回第一条匹配文档或 null，不返回游标，适合按 _id 或唯一键取值。',
      usage: 'db.<collection>.findOne(<filter>, <projection>)',
      example: 'db.users.findOne({ name: "Alice" })\n\n# 按 _id 查\ndb.users.findOne({ _id: ObjectId("65f1c0a2b3d4e5f6a7b8c9d0") })\n\n# 只取 name\ndb.users.findOne({ age: 30 }, { name: 1, _id: 0 })',
      tags: ['findOne', '单条', 'null', '_id', '唯一']
    },
    {
      cmd: 'db.<coll>.updateOne(<filter>, <update>)',
      title: '更新单条文档',
      cat: '文档 CRUD',
      desc: '只更新第一条匹配文档。更新文档必须使用 $set 等更新操作符，直接写字段会报错。',
      usage: 'db.<collection>.updateOne(<filter>, { $set: {...} })',
      example: 'db.users.updateOne(\n  { name: "Alice" },\n  { $set: { age: 31 }, $currentDate: { updatedAt: true } }\n)\n\n# 返回 matchedCount 与 modifiedCount',
      tags: ['updateOne', '更新', '$set', 'matchedCount', '单条']
    },
    {
      cmd: 'db.<coll>.updateMany(<filter>, <update>)',
      title: '批量更新文档',
      cat: '文档 CRUD',
      desc: '更新所有匹配文档，返回匹配数与实际修改数。值未变化时 modifiedCount 为 0。',
      usage: 'db.<collection>.updateMany(<filter>, <update>)',
      example: 'db.users.updateMany(\n  { status: "inactive" },\n  { $set: { status: "archived" } }\n)\n\n# 给所有用户加字段\ndb.users.updateMany({}, { $set: { migrated: true } })',
      tags: ['updateMany', '批量更新', 'modifiedCount', '全量']
    },
    {
      cmd: 'db.<coll>.replaceOne(<filter>, <doc>)',
      title: '整文档替换',
      cat: '文档 CRUD',
      desc: '用新文档整体替换匹配文档，未包含的字段会丢失。保留 _id，不能修改 _id。',
      usage: 'db.<collection>.replaceOne(<filter>, <replacement>)',
      example: 'db.users.replaceOne(\n  { _id: "u1001" },\n  { name: "Bob", age: 41, status: "active" }\n)\n\n# 替换后原有其他字段全部消失',
      tags: ['replaceOne', '替换', '整体覆盖', '_id', '字段丢失']
    },
    {
      cmd: 'db.<coll>.deleteOne(<filter>)',
      title: '删除单条文档',
      cat: '文档 CRUD',
      desc: '删除第一条匹配文档，返回 deletedCount。只删文档，集合和索引保留。',
      usage: 'db.<collection>.deleteOne(<filter>)',
      example: 'db.users.deleteOne({ _id: "u1001" })\n\n# 删除最早的一条临时数据\ndb.logs.deleteOne({ level: "debug" })\n\n# 返回 { acknowledged: true, deletedCount: 1 }',
      tags: ['deleteOne', '删除', 'deletedCount', '单条']
    },
    {
      cmd: 'db.<coll>.deleteMany(<filter>)',
      title: '批量删除文档',
      cat: '文档 CRUD',
      desc: '删除所有匹配文档，传空条件 {} 会清空集合。先 countDocuments 确认范围，必要时加 limit 分批。',
      usage: 'db.<collection>.deleteMany(<filter>)',
      example: 'db.logs.deleteMany({ createdAt: { $lt: new Date("2025-01-01") } })\n\n# 危险：清空全部文档\ndb.logs.deleteMany({})\n\n# 先确认数量\ndb.logs.countDocuments({ level: "debug" })',
      tags: ['deleteMany', '批量删除', '清空', 'countDocuments', '危险']
    },
    {
      cmd: 'db.<coll>.findOneAndUpdate(<filter>, <update>)',
      title: '原子更新并返回文档',
      cat: '文档 CRUD',
      desc: '原子地更新并返回文档，默认返回更新前的版本；returnDocument:"after" 返回更新后版本。做计数器、抢锁很常用。',
      usage: 'db.<collection>.findOneAndUpdate(<filter>, <update>, { returnDocument, upsert })',
      example: 'db.counters.findOneAndUpdate(\n  { _id: "order_seq" },\n  { $inc: { seq: 1 } },\n  { returnDocument: "after", upsert: true }\n)\n\n# 抢单：条件更新成功才拿到文档\ndb.tasks.findOneAndUpdate({ status: "pending" }, { $set: { status: "running" } })',
      tags: ['findOneAndUpdate', '原子', 'returnDocument', 'upsert', '计数器']
    },
    {
      cmd: '{ $set: { ... } }',
      title: '$set 设置字段',
      cat: '更新操作符',
      desc: '设置字段值，字段不存在则创建，存在则覆盖。配合点号路径可更新嵌套字段和数组元素。',
      usage: '{ $set: { "<field>": <value> } }',
      example: 'db.users.updateOne({ _id: 1 }, { $set: { "profile.city": "Shanghai" } })\n\n# 更新数组指定下标元素\ndb.orders.updateOne({ _id: 1 }, { $set: { "items.0.qty": 5 } })',
      tags: ['$set', '设置', '嵌套字段', '点号路径', '数组']
    },
    {
      cmd: '{ $unset: { ... } }',
      title: '$unset 删除字段',
      cat: '更新操作符',
      desc: '删除指定字段，值写什么都不影响。删除不存在的字段不会报错。',
      usage: '{ $unset: { "<field>": "" } }',
      example: 'db.users.updateMany({}, { $unset: { legacyFlag: "" } })\n\n# 删除嵌套字段\ndb.users.updateOne({ _id: 1 }, { $unset: { "profile.tmp": "" } })',
      tags: ['$unset', '删除字段', '清理', '嵌套']
    },
    {
      cmd: '{ $inc: { ... } }',
      title: '$inc 数值增减',
      cat: '更新操作符',
      desc: '对数值字段做原子增减，正数为加、负数为减。字段不存在时按 0 处理；非数值字段会报错。',
      usage: '{ $inc: { "<field>": <number> } }',
      example: 'db.posts.updateOne({ _id: 1 }, { $inc: { views: 1 } })\n\n# 扣减库存，配合条件防超卖\ndb.products.updateOne({ _id: 1, stock: { $gte: 2 } }, { $inc: { stock: -2 } })',
      tags: ['$inc', '自增', '计数', '原子', '库存']
    },
    {
      cmd: '{ $push: { ... } }',
      title: '$push 追加数组元素',
      cat: '更新操作符',
      desc: '向数组末尾追加元素。可配合 $each 添加多个、$slice 限制长度、$sort 排序。',
      usage: '{ $push: { "<array>": <value> } }',
      example: 'db.users.updateOne({ _id: 1 }, { $push: { tags: "vip" } })\n\n# 追加多条并只保留最近 10 条\ndb.logs.updateOne({ _id: 1 }, {\n  $push: { events: { $each: [{ t: 1 }, { t: 2 }], $slice: -10 } }\n})',
      tags: ['$push', '$each', '$slice', '数组', '追加']
    },
    {
      cmd: '{ $pull: { ... } }',
      title: '$pull 移除数组元素',
      cat: '更新操作符',
      desc: '移除数组中所有匹配的元素，可用值或条件表达式。移除单个位置用 $pop。',
      usage: '{ $pull: { "<array>": <value|condition> } }',
      example: 'db.users.updateOne({ _id: 1 }, { $pull: { tags: "vip" } })\n\n# 按条件移除\ndb.users.updateOne({ _id: 1 }, { $pull: { scores: { $lt: 60 } } })\n\n# 移除最后一个元素\ndb.users.updateOne({ _id: 1 }, { $pop: { scores: 1 } })',
      tags: ['$pull', '$pop', '移除', '数组', '条件']
    },
    {
      cmd: '{ $addToSet: { ... } }',
      title: '$addToSet 去重追加',
      cat: '更新操作符',
      desc: '仅当数组中没有该值时才追加，天然去重。批量去重追加用 $each。',
      usage: '{ $addToSet: { "<array>": <value> } }',
      example: 'db.users.updateOne({ _id: 1 }, { $addToSet: { tags: "vip" } })\n\n# 批量去重\ndb.users.updateOne({ _id: 1 }, {\n  $addToSet: { tags: { $each: ["a", "b", "a"] } }\n})',
      tags: ['$addToSet', '$each', '去重', '数组', '集合']
    },
    {
      cmd: '{ $rename: { ... } }',
      title: '$rename 重命名字段',
      cat: '更新操作符',
      desc: '把字段改名，可用于顶层和嵌套路径。目标字段已存在时会被覆盖。',
      usage: '{ $rename: { "<old>": "<new>" } }',
      example: 'db.users.updateMany({}, { $rename: { "name": "fullName" } })\n\n# 嵌套字段改名\ndb.users.updateMany({}, { $rename: { "profile.tel": "profile.phone" } })',
      tags: ['$rename', '重命名', '字段', '迁移']
    },
    {
      cmd: '{ $setOnInsert: { ... } }',
      title: '$setOnInsert 仅插入时设置',
      cat: '更新操作符',
      desc: '只在 upsert 发生插入时生效，已存在文档不受影响。适合给新记录补默认值和时间戳。',
      usage: '{ $setOnInsert: { "<field>": <value> } }',
      example: 'db.users.updateOne(\n  { email: "a@example.com" },\n  { $set: { lastLogin: new Date() }, $setOnInsert: { createdAt: new Date() } },\n  { upsert: true }\n)\n# 不存在则插入并写入 createdAt，已存在只更新 lastLogin\n\n# 已存在文档的 createdAt 不会被覆盖',
      tags: ['$setOnInsert', 'upsert', '默认值', 'createdAt', '插入']
    },
    {
      cmd: '{ "field": 1, "_id": 0 }',
      title: '投影控制返回字段',
      cat: '查询与投影',
      desc: '第二个参数为投影：1 表示包含，0 表示排除。除 _id 外不能混用包含与排除。',
      usage: 'db.<collection>.find(<filter>, { "<field>": <0|1> })',
      example: 'db.users.find({}, { name: 1, email: 1, _id: 0 })\n\n# 只排除大字段\ndb.users.find({}, { content: 0 })\n\n# 投影数组中的指定字段\ndb.orders.find({}, { "items.sku": 1 })',
      tags: ['projection', '投影', '字段', '_id', '排除']
    },
    {
      cmd: '.sort({ <field>: -1 }).limit(<n>).skip(<n>)',
      title: '排序分页',
      cat: '查询与投影',
      desc: 'sort 中 1 升序、-1 降序；limit 限制条数，skip 跳过偏移。深分页性能差，应改用范围查询配合索引。',
      usage: 'db.<collection>.find(<filter>).sort({...}).skip(<n>).limit(<n>)',
      example: 'db.users.find({}).sort({ createdAt: -1 }).limit(10)\n\n# 第二页\ndb.users.find({}).sort({ createdAt: -1 }).skip(10).limit(10)\n\n# 用游标做深分页\ndb.users.find({ createdAt: { $lt: lastSeen } }).sort({ createdAt: -1 }).limit(10)',
      tags: ['sort', 'limit', 'skip', '分页', '深分页']
    },
    {
      cmd: '{ <field>: { $eq: <v> } }',
      title: '$eq 等于',
      cat: '查询与投影',
      desc: '判断字段等于指定值，等价于直接写 { field: value }。显式写法便于与其他操作符组合。',
      usage: '{ "<field>": { $eq: <value> } }',
      example: 'db.users.find({ status: { $eq: "active" } })\n\n# 与直接写法等价\ndb.users.find({ status: "active" })\n\n# 数组字段匹配元素\ndb.users.find({ tags: { $eq: "vip" } })',
      tags: ['$eq', '等于', '查询', '条件']
    },
    {
      cmd: '{ <field>: { $gt: <v> } }',
      title: '$gt / $gte / $lt / $lte',
      cat: '查询与投影',
      desc: '比较操作符用于范围查询，对数值、日期和字符串均有效。日期比较要传 Date 对象。',
      usage: '{ "<field>": { $gt: <v>, $lte: <v> } }',
      example: 'db.users.find({ age: { $gt: 18, $lte: 60 } })\n\n# 最近 7 天注册\ndb.users.find({ createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } })\n\n# 字符串区间\ndb.users.find({ name: { $gte: "A", $lt: "B" } })',
      tags: ['$gt', '$gte', '$lt', '$lte', '范围', '日期']
    },
    {
      cmd: '{ <field>: { $in: [...] } }',
      title: '$in / $nin 集合匹配',
      cat: '查询与投影',
      desc: '$in 匹配字段值在数组中任意一个，$nin 为都不在。数组字段用 $in 表示包含任一元素。',
      usage: '{ "<field>": { $in: [<v1>, <v2>] } }',
      example: 'db.users.find({ status: { $in: ["active", "pending"] } })\n\n# 排除黑名单\ndb.users.find({ status: { $nin: ["banned", "deleted"] } })\n\n# 数组字段包含任一标签\ndb.posts.find({ tags: { $in: ["mongodb", "redis"] } })',
      tags: ['$in', '$nin', '集合', '数组', '黑名单']
    },
    {
      cmd: '{ <field>: { $regex: "..." } }',
      title: '$regex 正则匹配',
      cat: '查询与投影',
      desc: '按正则查询字符串。前缀匹配（^ 开头）能用索引，中间或尾部匹配会全表扫描，大集合慎用。',
      usage: '{ "<field>": { $regex: <pattern>, $options: "i" } }',
      example: 'db.users.find({ email: { $regex: "^admin", $options: "i" } })\n\n# 等价写法\ndb.users.find({ email: /^admin/i })\n\n# 模糊包含，无法走索引\ndb.users.find({ name: { $regex: "li" } })',
      tags: ['$regex', '$options', '正则', '索引', '前缀']
    },
    {
      cmd: '{ <field>: { $exists: true } }',
      title: '$exists 字段存在',
      cat: '查询与投影',
      desc: '判断字段是否存在。null 值字段被视为存在，缺失字段为不存在，补数据时常用组合判断。',
      usage: '{ "<field>": { $exists: <bool> } }',
      example: 'db.users.find({ phone: { $exists: true } })\n\n# 缺少 phone 字段的文档\ndb.users.find({ phone: { $exists: false } })\n\n# 存在但为 null\ndb.users.find({ phone: { $exists: true, $eq: null } })',
      tags: ['$exists', '存在', '缺失', 'null', '补数据']
    },
    {
      cmd: '{ $and: [...] }',
      title: '$and 逻辑与',
      cat: '查询与投影',
      desc: '要求所有子条件同时满足。多个不同字段的条件可直接并列，$and 主要用于同一字段的多个约束。',
      usage: '{ $and: [ <cond1>, <cond2> ] }',
      example: 'db.users.find({ $and: [{ age: { $gte: 18 } }, { age: { $lte: 30 } }] })\n\n# 更简洁的等价写法\ndb.users.find({ age: { $gte: 18, $lte: 30 } })\n\n# 同字段多正则\ndb.users.find({ $and: [{ name: /^A/ }, { name: /n$/ }] })',
      tags: ['$and', '逻辑与', '组合', '条件']
    },
    {
      cmd: '{ $or: [...] }',
      title: '$or 逻辑或',
      cat: '查询与投影',
      desc: '任一子条件满足即命中。子条件各自可走索引，但结果需要去重合并，范围过大时性能一般。',
      usage: '{ $or: [ <cond1>, <cond2> ] }',
      example: 'db.users.find({ $or: [{ status: "active" }, { vip: true }] })\n\n# 配合 $and 嵌套\ndb.users.find({\n  $and: [\n    { $or: [{ age: { $lt: 20 } }, { age: { $gt: 60 } }] },\n    { status: "active" }\n  ]\n})',
      tags: ['$or', '逻辑或', '组合', '索引', '去重']
    },
    {
      cmd: '{ <field>: { $not: {...} } }',
      title: '$not 取反',
      cat: '查询与投影',
      desc: '对单个字段的操作符结果取反，必须包在字段条件里。顶层取反用 $nor，通常难以走索引。',
      usage: '{ "<field>": { $not: { <operator>: <value> } } }',
      example: 'db.users.find({ age: { $not: { $gt: 60 } } })\n\n# 不匹配正则\ndb.users.find({ name: { $not: /^test/ } })\n\n# 多个条件都不满足用 $nor\ndb.users.find({ $nor: [{ status: "banned" }, { deleted: true }] })',
      tags: ['$not', '$nor', '取反', '逻辑', '索引']
    },
    {
      cmd: 'db.<coll>.countDocuments(<filter>)',
      title: '精确计数',
      cat: '查询与投影',
      desc: '返回匹配文档的精确数量。内部走聚合，大集合较慢；无条件的总数可用 estimatedDocumentCount。',
      usage: 'db.<collection>.countDocuments(<filter>)',
      example: 'db.users.countDocuments({ status: "active" })\n\n# 全部文档精确数\ndb.users.countDocuments({})\n\n# 带限制的计数\ndb.users.countDocuments({ age: { $gte: 18 } }, { limit: 1000 })',
      tags: ['countDocuments', '计数', '精确', '聚合', '性能']
    },
    {
      cmd: 'db.<coll>.estimatedDocumentCount()',
      title: '估算文档总数',
      cat: '查询与投影',
      desc: '读取集合元数据返回近似总数，速度极快，但不支持过滤条件，且可能包含未及时更新的统计。',
      usage: 'db.<collection>.estimatedDocumentCount()',
      example: 'db.users.estimatedDocumentCount()\n\n# 对比精确值\ndb.users.countDocuments({})\n\n# 分片集合上的估算可能偏差较大',
      tags: ['estimatedDocumentCount', '估算', '元数据', '快速', '总数']
    },
    {
      cmd: 'db.<coll>.distinct("<field>", <filter>)',
      title: '去重取值',
      cat: '查询与投影',
      desc: '返回字段的所有不同值。字段为数组时会展开去重，结果过大可能超过 16MB 文档限制。',
      usage: 'db.<collection>.distinct("<field>", <filter>)',
      example: 'db.users.distinct("status")\n\n# 带条件去重\ndb.users.distinct("city", { status: "active" })\n\n# 数组字段去重\ndb.posts.distinct("tags")',
      tags: ['distinct', '去重', '取值', '数组', '16MB']
    },
    {
      cmd: 'db.<coll>.aggregate([...])',
      title: '聚合管道',
      cat: '聚合管道',
      desc: '按阶段顺序处理文档，是 MongoDB 最强大的分析工具。管道阶段按顺序执行，尽量把 $match 放最前面。',
      usage: 'db.<collection>.aggregate([ <stage1>, <stage2> ], { allowDiskUse: true })',
      example: 'db.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$userId", total: { $sum: "$amount" } } },\n  { $sort: { total: -1 } },\n  { $limit: 10 }\n])\n\n# 大结果允许落盘\ndb.orders.aggregate([...], { allowDiskUse: true })',
      tags: ['aggregate', '聚合', '管道', 'allowDiskUse', '阶段']
    },
    {
      cmd: '{ $group: { _id: ..., ... } }',
      title: '$group 分组',
      cat: '聚合管道',
      desc: '按 _id 表达式分组并计算累计值，类似 SQL 的 GROUP BY。_id 为 null 表示全量汇总。',
      usage: '{ $group: { _id: "<expr>", <alias>: { <accumulator>: <expr> } } }',
      example: 'db.orders.aggregate([\n  { $group: {\n    _id: "$status",\n    count: { $sum: 1 },\n    total: { $sum: "$amount" },\n    avgAmount: { $avg: "$amount" }\n  } }\n])\n# 按状态分组统计数量与金额\n\n# _id 为 null 表示全量汇总\ndb.orders.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }])',
      tags: ['$group', '分组', 'GROUP BY', '$sum', '$avg', '统计']
    },
    {
      cmd: '{ $match: {...} }',
      title: '$match 过滤',
      cat: '聚合管道',
      desc: '按查询条件筛选文档，语法与 find 相同。放在管道首位能利用索引，显著减少后续处理量。',
      usage: '{ $match: <query> }',
      example: 'db.orders.aggregate([\n  { $match: { status: "paid", createdAt: { $gte: new Date("2026-01-01") } } },\n  { $group: { _id: "$userId", total: { $sum: "$amount" } } }\n])\n# 先过滤再分组，$match 放首位可用索引\n\n# 只筛最近 7 天\ndb.orders.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } } }])',
      tags: ['$match', '过滤', '索引', '首位', '查询']
    },
    {
      cmd: '{ $sort: {...} }',
      title: '$sort 排序',
      cat: '聚合管道',
      desc: '按字段排序，1 升序、-1 降序。超过内存限制需 allowDiskUse，放在 $group 前可利用索引。',
      usage: '{ $sort: { "<field>": <1|-1> } }',
      example: 'db.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $sort: { amount: -1, createdAt: 1 } },\n  { $limit: 20 }\n])\n# 金额降序，相同金额按时间升序\n\n# 排序超出内存时落盘\ndb.orders.aggregate([{ $sort: { amount: -1 } }], { allowDiskUse: true })',
      tags: ['$sort', '排序', '升序', '降序', '内存']
    },
    {
      cmd: '{ $limit: <n> } / { $skip: <n> }',
      title: '$limit 与 $skip',
      cat: '聚合管道',
      desc: '限制返回条数或跳过指定数量。$skip 大偏移仍会扫描前面的文档，分页优先用范围条件。',
      usage: '{ $skip: <n> }, { $limit: <n> }',
      example: 'db.orders.aggregate([\n  { $sort: { createdAt: -1 } },\n  { $skip: 20 },\n  { $limit: 10 }\n])\n\n# 只取最新一条\ndb.orders.aggregate([{ $sort: { createdAt: -1 } }, { $limit: 1 }])',
      tags: ['$limit', '$skip', '分页', '偏移', '性能']
    },
    {
      cmd: '{ $project: {...} }',
      title: '$project 重塑文档',
      cat: '聚合管道',
      desc: '选择、排除或计算字段。1 保留、0 排除，也可用表达式新建字段，是聚合中控制输出结构的核心阶段。',
      usage: '{ $project: { "<field>": <0|1|expr> } }',
      example: 'db.users.aggregate([\n  { $project: {\n    _id: 0,\n    name: 1,\n    year: { $year: "$createdAt" },\n    label: { $concat: ["$firstName", " ", "$lastName"] }\n  } }\n])\n# 保留原字段并计算新字段\n\n# 只排除敏感字段\ndb.users.aggregate([{ $project: { password: 0, token: 0 } }])',
      tags: ['$project', '投影', '字段', '表达式', '$concat']
    },
    {
      cmd: '{ $lookup: {...} }',
      title: '$lookup 关联查询',
      cat: '聚合管道',
      desc: '在同一数据库内做左外连接，类似 SQL 的 LEFT JOIN。被关联字段要有索引，否则大集合性能很差。',
      usage: '{ $lookup: { from: "<coll>", localField: ..., foreignField: ..., as: ... } }',
      example: 'db.orders.aggregate([\n  { $lookup: {\n    from: "users",\n    localField: "userId",\n    foreignField: "_id",\n    as: "user"\n  } },\n  { $unwind: "$user" },\n  { $project: { "user.name": 1, amount: 1 } }\n])\n# 订单关联用户，$unwind 把单元素数组摊平\n\n# 带条件的关联用 pipeline 形式，见 MongoDB 文档',
      tags: ['$lookup', '关联', 'JOIN', 'localField', '索引']
    },
    {
      cmd: '{ $unwind: "$<array>" }',
      title: '$unwind 展开数组',
      cat: '聚合管道',
      desc: '把数组字段拆成多条文档，每条对应一个元素。preserveNullAndEmptyArrays 可保留空数组文档。',
      usage: '{ $unwind: { path: "$<array>", preserveNullAndEmptyArrays: <bool> } }',
      example: 'db.orders.aggregate([\n  { $unwind: "$items" },\n  { $group: { _id: "$items.sku", qty: { $sum: "$items.qty" } } }\n])\n# 展开数组后按 SKU 汇总销量\n\n# 保留没有 items 的订单\n# { $unwind: { path: "$items", preserveNullAndEmptyArrays: true } }',
      tags: ['$unwind', '展开', '数组', 'preserveNullAndEmptyArrays', '销量']
    },
    {
      cmd: '{ $addFields: {...} }',
      title: '$addFields 新增字段',
      cat: '聚合管道',
      desc: '在不丢失原字段的前提下增加或覆盖字段，等价于 $set 阶段。适合加计算列再后续排序过滤。',
      usage: '{ $addFields: { "<field>": <expr> } }',
      example: 'db.orders.aggregate([\n  { $addFields: {\n    totalWithTax: { $multiply: ["$amount", 1.06] },\n    year: { $year: "$createdAt" }\n  } },\n  { $match: { totalWithTax: { $gt: 100 } } }\n])\n# 先加计算字段再过滤\n\n# 用 $set 加条件分层\ndb.orders.aggregate([{ $set: { tier: { $cond: [{ $gte: ["$amount", 1000] }, "gold", "basic"] } } }])',
      tags: ['$addFields', '$set', '计算列', '新增字段', '表达式']
    },
    {
      cmd: '{ $facet: {...} }',
      title: '$facet 多路输出',
      cat: '聚合管道',
      desc: '在同一批输入上并行执行多个子管道，一次请求返回多组结果，常用于列表加统计的组合接口。',
      usage: '{ $facet: { "<name1>": [...], "<name2>": [...] } }',
      example: 'db.products.aggregate([\n  { $facet: {\n    data: [{ $sort: { price: 1 } }, { $limit: 10 }],\n    total: [{ $count: "n" }],\n    byBrand: [{ $group: { _id: "$brand", n: { $sum: 1 } } }]\n  } }\n])\n# 一次返回列表、总数和品牌分布\n\n# 分页与总数一次拿到\ndb.products.aggregate([{ $facet: { page: [{ $skip: 0 }, { $limit: 20 }], count: [{ $count: "total" }] } }])',
      tags: ['$facet', '多路', '分面', '列表', '统计']
    },
    {
      cmd: '{ $bucket: {...} }',
      title: '$bucket 区间分桶',
      cat: '聚合管道',
      desc: '按数值边界把文档分到不同桶，类似直方图。边界需递增且互不重叠，最后一个边界为开区间上界。',
      usage: '{ $bucket: { groupBy: <expr>, boundaries: [...], default: ..., output: {...} } }',
      example: 'db.products.aggregate([\n  { $bucket: {\n    groupBy: "$price",\n    boundaries: [0, 50, 100, 200, 500],\n    default: "other",\n    output: { count: { $sum: 1 } }\n  } }\n])\n# 按价格区间分桶统计数量\n\n# 边界必须递增，超出范围的落到 default\ndb.products.aggregate([{ $bucket: { groupBy: "$price", boundaries: [0, 100, 500], default: "500+" } }])',
      tags: ['$bucket', '分桶', '直方图', 'boundaries', '区间']
    },
    {
      cmd: '{ $count: "<name>" }',
      title: '$count 统计条数',
      cat: '聚合管道',
      desc: '输出一个包含文档数量的单字段文档，等价于 $group 加 $sum。常放在 $match 之后。',
      usage: '{ $count: "<outputField>" }',
      example: 'db.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $count: "paidCount" }\n])\n\n# 结果形如 { paidCount: 1234 }',
      tags: ['$count', '统计', '条数', '$group', '$match']
    },
    {
      cmd: '{ $sortByCount: "$<field>" }',
      title: '$sortByCount 分组排序',
      cat: '聚合管道',
      desc: '$group 加 $sort 的语法糖，按字段值分组并按数量降序，做排行榜和分布统计很方便。',
      usage: '{ $sortByCount: "$<field>" }',
      example: 'db.orders.aggregate([\n  { $sortByCount: "$status" }\n])\n\n# 结果按 count 降序，_id 为分组值\n# 等价于 $group + $sort',
      tags: ['$sortByCount', '分组', '排序', '排行榜', '语法糖']
    },
    {
      cmd: 'db.<coll>.createIndex({ <field>: 1 })',
      title: '创建单字段索引',
      cat: '索引与性能',
      desc: '为查询字段建立索引，1 升序、-1 降序。生产环境大数据量建索引用 background 或滚动方式降低影响。',
      usage: 'db.<collection>.createIndex({ "<field>": <1|-1> }, { <options> })',
      example: 'db.users.createIndex({ email: 1 })\n\n# 查看创建结果\ndb.users.getIndexes()\n\n# 后台构建（旧版本），新版本默认更平滑\ndb.users.createIndex({ age: -1 }, { background: true })',
      tags: ['createIndex', '索引', '单字段', 'background', 'getIndexes']
    },
    {
      cmd: 'db.<coll>.createIndex({ a: 1, b: -1 })',
      title: '创建复合索引',
      cat: '索引与性能',
      desc: '多字段索引遵循最左前缀原则，字段顺序要与查询和排序一致。一个复合索引可覆盖多种查询前缀。',
      usage: 'db.<collection>.createIndex({ "<f1>": 1, "<f2>": -1 })',
      example: 'db.orders.createIndex({ userId: 1, createdAt: -1 })\n\n# 支持 userId 等值 + createdAt 排序\ndb.orders.find({ userId: 1 }).sort({ createdAt: -1 })\n\n# 也支持只查 userId\ndb.orders.find({ userId: 1 })',
      tags: ['复合索引', '最左前缀', '字段顺序', '排序', '覆盖']
    },
    {
      cmd: 'db.<coll>.createIndex({ <field>: 1 }, { unique: true })',
      title: '创建唯一索引',
      cat: '索引与性能',
      desc: '保证字段值唯一，插入重复值会报 E11000。已有重复数据时创建会失败，需先清洗。',
      usage: 'db.<collection>.createIndex({ "<field>": 1 }, { unique: true })',
      example: 'db.users.createIndex({ email: 1 }, { unique: true })\n\n# 插入重复会报 duplicate key\ndb.users.insertOne({ email: "a@example.com" })\n\n# 只对存在该字段的文档生效\ndb.users.createIndex({ phone: 1 }, { unique: true, sparse: true })',
      tags: ['unique', '唯一索引', 'E11000', 'sparse', '去重']
    },
    {
      cmd: 'db.<coll>.createIndex({ <date>: 1 }, { expireAfterSeconds: 3600 })',
      title: '创建 TTL 索引',
      cat: '索引与性能',
      desc: '让文档在指定秒数后自动删除，后台每 60 秒清理一次。只支持单字段日期索引，不会立即删除。',
      usage: 'db.<collection>.createIndex({ "<dateField>": 1 }, { expireAfterSeconds: <seconds> })',
      example: 'db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })\n\n# 配合 expireAt 字段做精确过期\ndb.tokens.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 })\n\n# 查看 TTL 索引\ndb.sessions.getIndexes()',
      tags: ['TTL', 'expireAfterSeconds', '自动删除', '会话', '过期']
    },
    {
      cmd: 'db.<coll>.createIndex({ a: "text", b: "text" })',
      title: '创建文本索引',
      cat: '索引与性能',
      desc: '支持 $text 全文搜索，一个集合只能有一个文本索引但可含多个字段。中文需指定 default_language 或用 Atlas Search。',
      usage: 'db.<collection>.createIndex({ "<f1>": "text", "<f2>": "text" })',
      example: 'db.articles.createIndex({ title: "text", body: "text" })\n\n# 全文搜索并按相关度排序\ndb.articles.find(\n  { $text: { $search: "mongodb indexing" } },\n  { score: { $meta: "textScore" } }\n).sort({ score: { $meta: "textScore" } })',
      tags: ['text', '$text', '全文搜索', 'textScore', '中文']
    },
    {
      cmd: 'db.<coll>.find(...).explain("executionStats")',
      title: '分析查询执行计划',
      cat: '索引与性能',
      desc: '查看查询是否命中索引、扫描文档数与耗时。关注 totalDocsExamined 与 nReturned 的比值和 stage 类型。',
      usage: 'db.<collection>.find(<filter>).explain("<queryPlanner|executionStats|allPlansExecution>")',
      example: 'db.users.find({ email: "a@example.com" }).explain("executionStats")\n\n# 关键指标\ndb.users.find({ email: "a@example.com" }).explain("executionStats").executionStats\n\n# 关注 stage: COLLSCAN 表示全表扫描',
      tags: ['explain', '执行计划', 'COLLSCAN', 'IXSCAN', 'totalDocsExamined']
    },
    {
      cmd: '.hint({ <field>: 1 })',
      title: '强制使用索引',
      cat: '索引与性能',
      desc: '提示优化器使用指定索引，用于多索引选择不理想或验证索引效果。hint 写错索引名会直接报错。',
      usage: 'db.<collection>.find(<filter>).hint({ "<field>": 1 })',
      example: 'db.orders.find({ userId: 1, status: "paid" }).hint({ userId: 1, createdAt: -1 })\n\n# 用索引名提示\ndb.orders.find({ userId: 1 }).hint("userId_1_createdAt_-1")\n\n# 强制全表扫描做对比\n# db.orders.find({ userId: 1 }).hint({ $natural: 1 })',
      tags: ['hint', '强制索引', '优化器', '$natural', '对比']
    },
    {
      cmd: 'db.<coll>.aggregate([{ $indexStats: {} }])',
      title: '索引使用统计',
      cat: '索引与性能',
      desc: '查看每个索引的访问次数和最后使用时间，用于识别长期未使用的冗余索引。统计自上次重启累计。',
      usage: 'db.<collection>.aggregate([{ $indexStats: {} }])',
      example: 'db.orders.aggregate([{ $indexStats: {} }])\n\n# 找出从未使用的索引\ndb.orders.aggregate([\n  { $indexStats: {} },\n  { $match: { "accesses.ops": 0 } },\n  { $project: { name: 1, "accesses.ops": 1 } }\n])',
      tags: ['$indexStats', '索引统计', '未使用', '冗余索引', 'accesses']
    },
    {
      cmd: 'db.<coll>.getIndexes()',
      title: '查看索引列表',
      cat: '索引与性能',
      desc: '列出集合的所有索引及选项，确认索引是否建成功、是否唯一或带 TTL。',
      usage: 'db.<collection>.getIndexes()',
      example: 'db.users.getIndexes()\n\n# 统计索引数量\ndb.users.getIndexes().length\n\n# 删除多余索引\ndb.users.dropIndex("age_-1")',
      tags: ['getIndexes', '索引列表', 'dropIndex', 'TTL', '唯一']
    },
    {
      cmd: 'session.startTransaction()',
      title: '开启事务',
      cat: '事务',
      desc: '在会话中开启多文档事务，需副本集或分片集群，单机实例不支持。事务内操作必须都带 session。',
      usage: 'const session = db.getMongo().startSession(); session.startTransaction()',
      example: 'const session = db.getMongo().startSession()\nsession.startTransaction()\n\ntry {\n  const a = session.getDatabase("bank").accounts\n  a.updateOne({ _id: 1 }, { $inc: { balance: -100 } })\n  a.updateOne({ _id: 2 }, { $inc: { balance: 100 } })\n  session.commitTransaction()\n} catch (e) {\n  session.abortTransaction()\n}\n# 转账要么全部成功要么全部回滚，需副本集',
      tags: ['session', 'startTransaction', '事务', '副本集', 'session.getDatabase']
    },
    {
      cmd: 'session.commitTransaction()',
      title: '提交或回滚事务',
      cat: '事务',
      desc: '全部操作成功后提交；异常时回滚。事务默认 60 秒超时，长事务会占用资源并可能被中止。',
      usage: 'session.commitTransaction() | session.abortTransaction()',
      example: 'try {\n  session.commitTransaction()\n  print("committed")\n} catch (err) {\n  session.abortTransaction()\n  print("aborted: " + err.message)\n} finally {\n  session.endSession()\n}\n# 成功提交，异常回滚，默认 60 秒超时\n\n# 回滚后本次事务内写入全部丢弃',
      tags: ['commitTransaction', 'abortTransaction', '回滚', '60秒', 'endSession']
    },
    {
      cmd: 'db.getMongo().startSession()',
      title: '创建会话',
      cat: '事务',
      desc: '创建客户端会话，事务、因果一致性和快照读都基于会话。用完要 endSession 释放。',
      usage: 'const session = db.getMongo().startSession()',
      example: 'const session = db.getMongo().startSession()\nconst coll = session.getDatabase("app").users\n\ncoll.find({ status: "active" }).limit(1)\n\nsession.endSession()\n# 事务、因果一致性都基于会话\n\n# Shell 内当前会话\ndb.getMongo().startSession().getDatabase("app")',
      tags: ['startSession', '会话', '因果一致性', '快照', 'endSession']
    },
    {
      cmd: 'session.withTransaction(async () => {...})',
      title: '自动重试事务',
      cat: '事务',
      desc: '封装开始、提交、回滚和瞬时错误重试，推荐优先使用。回调需幂等，因为可能被重复执行。',
      usage: 'await session.withTransaction(async () => { ... })',
      example: 'const session = db.getMongo().startSession()\n\nawait session.withTransaction(async () => {\n  const c = session.getDatabase("app").counters\n  await c.updateOne({ _id: "seq" }, { $inc: { n: 1 } })\n  await c.updateOne({ _id: "log" }, { $push: { events: new Date() } })\n})\n\nsession.endSession()\n# 自动提交并重试瞬时错误\n\n# 回调需幂等，可能被重复执行',
      tags: ['withTransaction', '重试', '幂等', '自动提交', '推荐']
    },
    {
      cmd: 'rs.status()',
      title: '查看副本集状态',
      cat: '复制集与分片',
      desc: '显示各成员角色、健康状态和复制延迟。members[n].stateStr 为 PRIMARY 或 SECONDARY。',
      usage: 'rs.status()',
      example: 'rs.status()\n\n# 只看成员与状态\nrs.status().members.map(m => ({ name: m.name, state: m.stateStr, lag: m.optimeDate }))\n\n# 简版概览\nrs.status().ok',
      tags: ['rs.status', '副本集', 'PRIMARY', 'SECONDARY', '延迟']
    },
    {
      cmd: 'rs.initiate()',
      title: '初始化副本集',
      cat: '复制集与分片',
      desc: '在单节点上初始化副本集，可传入配置指定成员。初始化后该节点默认成为 PRIMARY。',
      usage: 'rs.initiate(<config>)',
      example: 'rs.initiate({\n  _id: "rs0",\n  members: [\n    { _id: 0, host: "h1:27017" },\n    { _id: 1, host: "h2:27017" },\n    { _id: 2, host: "h3:27017" }\n  ]\n})\n# 三个成员初始化副本集，首节点成为 PRIMARY\n\n# 单节点开发环境直接 rs.initiate()\nrs.initiate()',
      tags: ['rs.initiate', '初始化', '副本集', 'rs.conf', '成员']
    },
    {
      cmd: 'rs.add("<host:port>")',
      title: '添加副本集成员',
      cat: '复制集与分片',
      desc: '向运行中的副本集添加成员并触发初始同步。数据量大时同步耗时较长，可先备份恢复再同步。',
      usage: 'rs.add("<host:port>")',
      example: 'rs.add("10.0.0.9:27017")\n\n# 添加仲裁节点\nrs.addArb("10.0.0.10:27017")\n\n# 移除成员\nrs.remove("10.0.0.9:27017")\n\n# 确认状态\nrs.status().members.map(m => m.name)',
      tags: ['rs.add', 'rs.addArb', 'rs.remove', '成员', '初始同步']
    },
    {
      cmd: 'sh.status()',
      title: '查看分片集群状态',
      cat: '复制集与分片',
      desc: '显示分片、数据库和集合的分片情况。需通过 mongos 连接，直连 shard 没有分片元数据。',
      usage: 'sh.status()',
      example: 'sh.status()\n\n# 只看分片列表\nsh.status().shards\n\n# 查看某集合的分片键\ndb.adminCommand({ listShards: 1 })\nsh.status({ verbose: true })',
      tags: ['sh.status', '分片', 'mongos', '分片键', 'verbose']
    },
    {
      cmd: 'sh.addShard("<replSet/host:port>")',
      title: '添加分片',
      cat: '复制集与分片',
      desc: '把副本集作为一个分片加入集群。生产环境每个分片都应是副本集，单节点分片没有高可用。',
      usage: 'sh.addShard("<replicaSetName>/<host:port>")',
      example: 'sh.addShard("rs0/10.0.0.11:27017")\n\n# 查看已加入的分片\nsh.status().shards\n\n# 移除分片需先迁走数据\ndb.adminCommand({ removeShard: "rs0" })',
      tags: ['addShard', '分片', '副本集', 'removeShard', '高可用']
    },
    {
      cmd: 'sh.enableSharding("<db>")',
      title: '启用数据库分片',
      cat: '复制集与分片',
      desc: '允许指定数据库使用分片，只是打开开关，不会自动分片集合。需在 mongos 上执行。',
      usage: 'sh.enableSharding("<db>")',
      example: 'sh.enableSharding("app")\n\n# 选择分片键并分片集合\nsh.shardCollection("app.orders", { userId: "hashed" })\n\n# 查看分片状态\nsh.status()',
      tags: ['enableSharding', '启用分片', 'mongos', '数据库', 'hashed']
    },
    {
      cmd: 'sh.shardCollection("<db.coll>", { <key>: 1 })',
      title: '集合分片',
      cat: '复制集与分片',
      desc: '指定分片键对集合分片，分片键决定数据分布且创建后不可更改。高基数、写入分散的键更合适。',
      usage: 'sh.shardCollection("<db.collection>", { "<field>": <1|"hashed"> })',
      example: 'sh.shardCollection("app.orders", { userId: "hashed" })\n\n# 范围分片键，适合范围查询\nsh.shardCollection("app.logs", { createdAt: 1 })\n\n# 查看分片分布\ndb.orders.getShardDistribution()',
      tags: ['shardCollection', '分片键', 'hashed', '范围', 'getShardDistribution']
    },
    {
      cmd: 'mongodump --uri="mongodb://..."',
      title: '逻辑备份',
      cat: '备份恢复',
      desc: '把数据库导出为 BSON 文件，可用 --gzip 压缩、--archive 打成单文件。大库全量备份要考虑加从节点读取。',
      usage: 'mongodump --uri="<uri>" --out <dir> [--gzip]',
      example: 'mongodump --uri="mongodb://127.0.0.1:27017/app" --out ./backup\n\n# 只备份某个集合并压缩\nmongodump --uri="mongodb://127.0.0.1:27017/app" --collection orders --gzip --out ./backup\n\n# 单文件归档\nmongodump --uri="mongodb://127.0.0.1:27017/app" --archive=app.archive --gzip',
      tags: ['mongodump', '备份', 'BSON', 'gzip', 'archive']
    },
    {
      cmd: 'mongorestore --uri="mongodb://..." <dir>',
      title: '恢复备份',
      cat: '备份恢复',
      desc: '把 mongodump 产物导入实例，可指定 --nsInclude 只恢复部分集合。恢复到已有库时默认合并而非覆盖。',
      usage: 'mongorestore --uri="<uri>" [--gzip] [--drop] <dir>',
      example: 'mongorestore --uri="mongodb://127.0.0.1:27017" ./backup\n\n# 恢复前先删原集合\nmongorestore --uri="mongodb://127.0.0.1:27017" --drop ./backup/app\n\n# 只恢复订单集合\nmongorestore --uri="mongodb://127.0.0.1:27017" --nsInclude="app.orders" ./backup',
      tags: ['mongorestore', '恢复', '--drop', 'nsInclude', '合并']
    },
    {
      cmd: 'mongoexport --uri="..." --collection <c>',
      title: '导出 JSON/CSV',
      cat: '备份恢复',
      desc: '把集合导出为可读 JSON 或 CSV，适合数据交换和人工查看。类型信息会丢失，完整备份请用 mongodump。',
      usage: 'mongoexport --uri="<uri>" --collection <c> --out <file> [--type=csv --fields ...]',
      example: 'mongoexport --uri="mongodb://127.0.0.1:27017/app" --collection users --out users.json\n\n# 导出 CSV 并指定列\nmongoexport --uri="mongodb://127.0.0.1:27017/app" --collection users --type=csv --fields name,email --out users.csv\n\n# 带查询条件\nmongoexport --uri="mongodb://127.0.0.1:27017/app" --collection users --query=\'{"status":"active"}\' --out active.json',
      tags: ['mongoexport', 'JSON', 'CSV', 'fields', '导出']
    },
    {
      cmd: 'mongoimport --uri="..." --file <f>',
      title: '导入 JSON/CSV',
      cat: '备份恢复',
      desc: '把 JSON、CSV 或 TSV 导入集合，可用 --upsertFields 做幂等更新。CSV 需用 --headerline 或 --fields 指定列。',
      usage: 'mongoimport --uri="<uri>" --collection <c> --file <file> [--type ...]',
      example: 'mongoimport --uri="mongodb://127.0.0.1:27017/app" --collection users --file users.json\n\n# CSV 带表头\nmongoimport --uri="mongodb://127.0.0.1:27017/app" --collection users --type=csv --headerline --file users.csv\n\n# 按 email 幂等 upsert\nmongoimport --uri="mongodb://127.0.0.1:27017/app" --collection users --file users.json --upsertFields email',
      tags: ['mongoimport', '导入', 'CSV', 'headerline', 'upsertFields']
    },
    {
      cmd: 'mongodump --oplog',
      title: '带 oplog 的一致性备份',
      cat: '备份恢复',
      desc: '备份期间记录 oplog，使 mongorestore --oplogReplay 能恢复到某个一致时间点。副本集备份常用。',
      usage: 'mongodump --uri="<replicaSet uri>" --oplog --out <dir>',
      example: 'mongodump --uri="mongodb://h1:27017,h2:27017/app?replicaSet=rs0" --oplog --out ./backup\n\n# 恢复时重放 oplog\nmongorestore --uri="mongodb://127.0.0.1:27017" --oplogReplay ./backup\n\n# 只备份 oplog 窗口\ndb.getSiblingDB("local").oplog.rs.find().sort({ $natural: -1 }).limit(1)',
      tags: ['--oplog', 'oplogReplay', '一致性', '时间点', '副本集']
    },
    {
      cmd: 'db.createUser({...})',
      title: '创建用户',
      cat: '权限与用户',
      desc: '在目标库中创建用户并授予角色。用户的认证库即创建时所在的库，连接时要用 authSource 对应。',
      usage: 'db.createUser({ user: "<name>", pwd: "<pass>", roles: [...] })',
      example: 'use admin\ndb.createUser({\n  user: "app",\n  pwd: "Str0ngPass!",\n  roles: [{ role: "readWrite", db: "app" }, { role: "read", db: "report" }]\n})\n# 认证库即创建用户所在的库\n\n# 查看用户\ndb.getUser("app")',
      tags: ['createUser', '用户', 'roles', 'authSource', 'readWrite']
    },
    {
      cmd: 'db.updateUser("<name>", {...})',
      title: '修改用户',
      cat: '权限与用户',
      desc: '修改已有用户的密码或角色。roles 是整体替换，要保留原有角色必须写全。',
      usage: 'db.updateUser("<name>", { pwd: ..., roles: [...] })',
      example: 'use admin\ndb.updateUser("app", {\n  pwd: "NewStr0ngPass!",\n  roles: [{ role: "readWrite", db: "app" }]\n})\n\n# 只改密码不动角色\ndb.updateUser("app", { pwd: "AnotherPass!" })\n\n# 查看当前角色\ndb.getUser("app").roles',
      tags: ['updateUser', '改密码', '角色', '整体替换', 'getUser']
    },
    {
      cmd: 'db.grantRolesToUser("<name>", [...])',
      title: '授予与回收角色',
      cat: '权限与用户',
      desc: '在不覆盖已有角色的前提下追加权限，revokeRolesFromUser 用于回收。比 updateUser 更安全。',
      usage: 'db.grantRolesToUser("<name>", [<roles>])',
      example: 'use admin\ndb.grantRolesToUser("app", [{ role: "read", db: "analytics" }])\n\n# 回收角色\ndb.revokeRolesFromUser("app", [{ role: "read", db: "analytics" }])\n\n# 确认\ndb.getUser("app").roles',
      tags: ['grantRolesToUser', 'revokeRolesFromUser', '授权', '回收', '最小权限']
    },
    {
      cmd: 'db.getRoles({ showPrivileges: true })',
      title: '查看角色与权限',
      cat: '权限与用户',
      desc: '列出角色定义及其包含的具体权限。排查权限不足时先看用户角色，再看角色的 privileges。',
      usage: 'db.getRoles({ showPrivileges: true })',
      example: 'use admin\ndb.getRoles({ showPrivileges: true })\n\n# 查看当前库的用户\ndb.getUsers()\n\n# 查看当前连接身份\ndb.runCommand({ connectionStatus: 1 })',
      tags: ['getRoles', 'showPrivileges', 'getUsers', 'connectionStatus', '权限']
    },
    {
      cmd: 'db.changeUserPassword("<user>", "<pass>")',
      title: '重置用户密码',
      cat: '权限与用户',
      desc: '直接修改用户密码，不需要知道旧密码，需具备 changePassword 权限。修改后旧连接仍可能保持。',
      usage: 'db.changeUserPassword("<user>", "<newPassword>")',
      example: 'use admin\ndb.changeUserPassword("app", "NewPass123!")\n\n# 验证新密码能否登录\n// mongosh "mongodb://app:NewPass123!@127.0.0.1:27017/app?authSource=admin"\n\n# 查看用户所在库\ndb.getUsers()',
      tags: ['changeUserPassword', '重置密码', 'changePassword', '认证', 'admin']
    },
    {
      cmd: 'mongostat',
      title: '实时操作统计',
      cat: '工具与排查',
      desc: '按秒输出 insert、query、update、delete、连接数和锁等待等指标，用于观察负载变化。',
      usage: 'mongostat --uri="<uri>" [--rowcount <n>]',
      example: 'mongostat --uri="mongodb://127.0.0.1:27017" \n\n# 每 2 秒采样，共 10 次\nmongostat --uri="mongodb://127.0.0.1:27017" --rowcount 10 2\n\n# 关注 qr|qw（读写队列）和 ar|aw（活跃读写）',
      tags: ['mongostat', '实时', 'insert', 'query', '队列']
    },
    {
      cmd: 'mongotop',
      title: '集合读写耗时',
      cat: '工具与排查',
      desc: '按集合统计每秒读写耗时，定位热点集合。结合 mongostat 判断是哪个集合在拖慢实例。',
      usage: 'mongotop --uri="<uri>" <seconds>',
      example: 'mongotop --uri="mongodb://127.0.0.1:27017" 2\n\n# 指定采样次数\nmongotop --uri="mongodb://127.0.0.1:27017" --rowcount 5 1\n\n# 关注 total 列哪个集合占用最高',
      tags: ['mongotop', '热点集合', '读写耗时', '采样', '定位']
    },
    {
      cmd: 'db.fsyncLock()',
      title: '锁定写入做物理备份',
      cat: '工具与排查',
      desc: '刷新并锁定写入，保证文件系统快照一致，复制数据文件后必须 fsyncUnlock。会阻塞所有写操作。',
      usage: 'db.fsyncLock() → 复制数据目录 → db.fsyncUnlock()',
      example: 'db.fsyncLock()\n# { info: "now locked against writes" }\n\n# 此时用文件系统快照或 cp 复制 dbPath\n\n# 完成后务必解锁\ndb.fsyncUnlock()\n# { info: "fsyncUnlock completed" }',
      tags: ['fsyncLock', 'fsyncUnlock', '物理备份', '快照', '锁']
    },
    {
      cmd: 'db.setProfilingLevel(1, { slowms: 100 })',
      title: '开启慢查询分析',
      cat: '工具与排查',
      desc: '记录执行超过阈值的操作到 system.profile。级别 1 记录慢操作，2 记录全部，长期开启有性能开销。',
      usage: 'db.setProfilingLevel(<0|1|2>, { slowms: <ms> })',
      example: 'db.setProfilingLevel(1, { slowms: 100 })\n\n# 查看最近慢查询\ndb.system.profile.find().sort({ ts: -1 }).limit(5)\n\n# 恢复关闭\ndb.setProfilingLevel(0)\n\n# 查看当前级别\ndb.getProfilingStatus()',
      tags: ['profiling', 'slowms', 'system.profile', '慢查询', 'getProfilingStatus']
    },
    {
      cmd: 'db.currentOp()',
      title: '查看当前操作',
      cat: '工具与排查',
      desc: '列出正在执行的操作及耗时，可加条件过滤。长时间运行的查询、建索引或全表扫描都能在这里发现。',
      usage: 'db.currentOp(<filter>)',
      example: 'db.currentOp({ active: true, secs_running: { $gt: 5 } })\n\n# 只看某集合上的操作\ndb.currentOp({ "ns": "app.orders" })\n\n# 找全表扫描\ndb.currentOp({ planSummary: "COLLSCAN", active: true })',
      tags: ['currentOp', '当前操作', 'secs_running', 'COLLSCAN', '长查询']
    },
    {
      cmd: 'db.killOp(<opid>)',
      title: '终止操作',
      cat: '工具与排查',
      desc: '按 opid 终止正在执行的操作，也可杀整个客户端连接。先 currentOp 确认 opid，避免误杀。',
      usage: 'db.killOp(<opid>)',
      example: 'const ops = db.currentOp({ secs_running: { $gt: 30 } }).inprog\nops.forEach(o => db.killOp(o.opid))\n\n# 按 opid 精确终止\ndb.killOp(1234567)\n\n# 终止某客户端的所有操作\ndb.killOp({ client: "10.0.0.8:52344" })',
      tags: ['killOp', 'opid', '终止', 'currentOp', '长查询']
    },
    {
      cmd: 'db.getLogComponents()',
      title: '调整日志级别',
      cat: '工具与排查',
      desc: '查看和设置各组件日志级别，排查连接、复制、存储问题时临时提高 verbosity，事后记得调回。',
      usage: 'db.setLogLevel(<0-5>, "<component>")',
      example: 'db.getLogComponents()\n\n# 临时提高复制组件日志\ndb.setLogLevel(2, "replication")\n\n# 排查完恢复\ndb.setLogLevel(0, "replication")\n\n# 日志文件位置\ndb.adminCommand({ getCmdLineOpts: 1 }).parsed.systemLog',
      tags: ['setLogLevel', 'getLogComponents', '日志', 'verbosity', '排查']
    },
    {
      cmd: 'db.runCommand({ ping: 1 })',
      title: '连通性探测',
      cat: '常用片段',
      desc: '最轻量的心跳命令，返回 ok:1 说明服务端可响应。排查连接超时、认证失败时先跑它区分层次。',
      usage: 'db.runCommand({ ping: 1 })',
      example: 'db.runCommand({ ping: 1 })\n# { ok: 1 }\n\n# 查看当前连接信息\ndb.runCommand({ connectionStatus: 1 })\n\n# 命令行直接测\n// mongosh --eval "db.runCommand({ping:1})"',
      tags: ['ping', '连通性', '心跳', 'connectionStatus', '排查']
    },
    {
      cmd: 'db.<coll>.bulkWrite([...])',
      title: '批量混合写操作',
      cat: '常用片段',
      desc: '一次请求执行多条 insert、update、delete，比逐条调用少很多往返。ordered:false 可并行并忽略单条错误。',
      usage: 'db.<collection>.bulkWrite([<op1>, <op2>], { ordered: <bool> })',
      example: 'db.users.bulkWrite([\n  { insertOne: { document: { name: "A" } } },\n  { updateOne: { filter: { name: "B" }, update: { $set: { age: 30 } } } },\n  { deleteOne: { filter: { name: "C" } } },\n  { replaceOne: { filter: { name: "D" }, replacement: { name: "D2" } } }\n], { ordered: false })\n# ordered:false 时单条失败不影响其余\n\n# 返回 insertedCount / modifiedCount / deletedCount',
      tags: ['bulkWrite', '批量', 'insertOne', 'updateOne', 'ordered']
    },
    {
      cmd: 'db.<coll>.updateMany({}, [{ $set: {...} }])',
      title: '管道式更新',
      cat: '常用片段',
      desc: '用聚合管道做字段间计算和条件赋值，更新前后可引用其他字段。需 MongoDB 4.2 以上。',
      usage: 'db.<collection>.updateMany(<filter>, [ <stage> ])',
      example: 'db.orders.updateMany(\n  { status: "paid" },\n  [\n    { $set: { totalWithTax: { $multiply: ["$amount", 1.06] } } },\n    { $set: { tier: { $cond: [{ $gte: ["$amount", 1000] }, "gold", "basic"] } } }\n  ]\n)\n# 用聚合阶段引用其他字段做计算\n\n# 需 MongoDB 4.2 以上',
      tags: ['管道更新', '聚合', '$set', '$cond', '字段计算']
    },
    {
      cmd: 'db.serverStatus().wiredTiger.cache',
      title: '检查 WT 缓存压力',
      cat: '常用片段',
      desc: '查看 WiredTiger 缓存已用与上限比例。长期接近上限会导致频繁淘汰，表现为读写变慢。',
      usage: 'db.serverStatus().wiredTiger.cache',
      example: 'const c = db.serverStatus().wiredTiger.cache\nprintjson({\n  used: c["bytes currently in the cache"],\n  max: c["maximum bytes configured"],\n  readInto: c["bytes read into cache"],\n  writtenFrom: c["bytes written from cache"]\n})\n# used 长期接近 max 说明缓存压力大\n\n# 关注 pages evicted 是否快速增长',
      tags: ['wiredTiger', 'cache', '缓存', '淘汰', '内存']
    },
    {
      cmd: 'db.adminCommand({ replSetGetStatus: 1 })',
      title: '复制延迟检查',
      cat: '常用片段',
      desc: '在主节点或成员上查看复制状态与延迟。optimeDate 落后过多说明从节点跟不上，需查网络或负载。',
      usage: 'db.adminCommand({ replSetGetStatus: 1 })',
      example: 'db.adminCommand({ replSetGetStatus: 1 }).members.map(m => ({\n  name: m.name,\n  state: m.stateStr,\n  optime: m.optimeDate,\n  health: m.health\n}))\n# stateStr 为 PRIMARY / SECONDARY\n\n# 与主节点时间对比判断延迟',
      tags: ['replSetGetStatus', '复制延迟', 'optimeDate', 'health', '从节点']
    },
    {
      cmd: 'db.<coll>.watch()',
      title: '监听数据变更',
      cat: '常用片段',
      desc: '变更流实时推送插入、更新、删除事件，需副本集或分片集群。适合做缓存失效、同步和审计。',
      usage: 'db.<collection>.watch([<pipeline>], { fullDocument: "updateLookup" })',
      example: 'const cs = db.orders.watch([\n  { $match: { "operationType": { $in: ["insert", "update"] } } }\n], { fullDocument: "updateLookup" })\n# 持续监听订单变更，先过滤操作类型\n\nwhile (!cs.isClosed()) {\n  const ev = await cs.next()\n  printjson({ op: ev.operationType, id: ev.documentKey._id })\n}\n\n// cs.close() 结束监听，需副本集或分片集群',
      tags: ['watch', '变更流', 'changeStream', 'updateLookup', '实时']
    },
    {
      cmd: 'db.adminCommand({ listDatabases: 1 })',
      title: '库容量与分布',
      cat: '常用片段',
      desc: '列出所有库的大小和集合数，用于容量盘点。加 nameOnly 只取名称，速度更快。',
      usage: 'db.adminCommand({ listDatabases: 1, nameOnly: <bool> })',
      example: 'db.adminCommand({ listDatabases: 1 }).databases\n  .sort((a, b) => b.sizeOnDisk - a.sizeOnDisk)\n  .slice(0, 10)\n\n# 只列名称\ndb.adminCommand({ listDatabases: 1, nameOnly: true }).databases\n\n# 单个库的细节\ndb.getSiblingDB("app").stats()',
      tags: ['listDatabases', '容量', 'sizeOnDisk', '盘点', 'nameOnly']
    }
  ];

  window.MongodbData = { CATS: CATS, COMMANDS: COMMANDS };
})();
