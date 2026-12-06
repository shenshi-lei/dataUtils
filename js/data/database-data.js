/* database.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 database.js 之前载入，挂到 window.DatabaseData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '连接', '数据库与表', '查询', '索引', '用户与权限',
    '备份恢复', '性能诊断', 'MySQL 专用', 'PostgreSQL 专用', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'mysql -h <host> -P <port> -u <user> -p',
      title: '连接 MySQL',
      cat: '连接',
      desc: '指定主机、端口和用户登录 MySQL。端口用大写 -P；-p 后不要紧跟密码，回车后交互输入更安全。',
      usage: 'mysql -h <host> -P <port> -u <user> -p [<dbname>]',
      example: 'mysql -h 127.0.0.1 -P 3306 -u root -p\nmysql -h db.internal -P 3307 -u app -p mydb\n\n# 登录后确认版本与当前库\nSELECT VERSION(), DATABASE();',
      tags: ['mysql', '连接', 'host', 'port', '登录']
    },
    {
      cmd: 'mysql -u <user> -p <dbname>',
      title: '连接本地库',
      cat: '连接',
      desc: '连接本机 MySQL 并直接进入指定数据库，省略 -h 时默认走本地 socket 或 127.0.0.1。',
      usage: 'mysql -u <user> -p <dbname>',
      example: 'mysql -u root -p mydb\n\n# 只执行一条语句后退出\nmysql -u root -p mydb -e "SELECT COUNT(*) FROM users;"\n\n# 查看当前连接\nSELECT CONNECTION_ID(), USER(), CURRENT_USER();',
      tags: ['mysql', '本地', '数据库', '登录']
    },
    {
      cmd: 'psql -h <host> -p <port> -U <user> -d <dbname>',
      title: '连接 PostgreSQL',
      cat: '连接',
      desc: 'PostgreSQL 用 -U 指定用户、-d 指定数据库（注意与 MySQL 的 -u/-D 不同）。可用 PGPASSWORD 或 .pgpass 免交互。',
      usage: 'psql -h <host> -p <port> -U <user> -d <dbname>',
      example: 'psql -h 127.0.0.1 -p 5432 -U postgres -d mydb\npsql "postgresql://app:secret@db.internal:5432/mydb"\n\n# 免交互密码\nPGPASSWORD=secret psql -h 127.0.0.1 -U app -d mydb',
      tags: ['psql', 'postgresql', '连接', '连接串']
    },
    {
      cmd: 'mysql -e "<sql>"',
      title: '非交互执行 SQL',
      cat: '连接',
      desc: '在命令行直接执行一条或多条 SQL 后退出，适合脚本和定时任务。输出默认带表头，可加 -N -B 改为纯文本。',
      usage: 'mysql -u <user> -p [<db>] -e "<sql>"',
      example: 'mysql -u root -p -e "SHOW DATABASES;"\nmysql -u root -p mydb -e "SELECT COUNT(*) FROM users;"\n\n# 无表头、制表符分隔，便于管道处理\nmysql -u root -p mydb -N -B -e "SELECT id, name FROM users LIMIT 3;"',
      tags: ['mysql', 'e', '脚本', '非交互', '批处理']
    },
    {
      cmd: 'psql -c "<sql>"',
      title: 'psql 单条执行',
      cat: '连接',
      desc: '用 -c 执行单条 SQL 或元命令后退出；-f 执行文件；-t 只输出元组，-A 使用无对齐格式，便于脚本解析。',
      usage: 'psql -h <host> -U <user> -d <db> -c "<sql>"',
      example: 'psql -h 127.0.0.1 -U app -d mydb -c "SELECT now();"\npsql -U app -d mydb -c "\\dt"\n\n# 纯文本输出\npsql -U app -d mydb -t -A -c "SELECT count(*) FROM users;"',
      tags: ['psql', 'c', '脚本', '元组', '对齐']
    },
    {
      cmd: '\\c <dbname>',
      title: '切换数据库',
      cat: '连接',
      desc: 'psql 内切换当前数据库连接，可同时切换用户。MySQL 对应命令是 USE。',
      usage: '\\c <dbname> [<user>]',
      example: 'mydb=# \\c otherdb\nYou are now connected to database "otherdb" as user "app".\n\n# 切换库和用户\n\\c otherdb postgres\n\n# 查看当前连接信息\n\\conninfo',
      tags: ['psql', '切换', '数据库', 'conninfo']
    },
    {
      cmd: '\\l',
      title: '列出所有数据库',
      cat: '连接',
      desc: 'psql 元命令，列出实例中的数据库、所有者、编码和权限。MySQL 对应 SHOW DATABASES。',
      usage: '\\l[+]',
      example: '\\l\n                                  List of databases\n   Name    |  Owner   | Encoding |   Collate   |   Ctype\n-----------+----------+----------+-------------+-------------\n mydb      | app      | UTF8     | en_US.UTF-8 | en_US.UTF-8\n postgres  | postgres | UTF8     | en_US.UTF-8 | en_US.UTF-8\n\n# 显示更多信息\n\\l+',
      tags: ['psql', '数据库列表', '元命令', '编码']
    },
    {
      cmd: '\\dt',
      title: '列出当前库的表',
      cat: '连接',
      desc: 'psql 元命令，列出当前 schema 下的表。\\dt+ 显示大小和描述，\\dt *.* 可列出所有 schema 的表。',
      usage: '\\dt[+] [pattern]',
      example: '\\dt\n          List of relations\n Schema |  Name  | Type  | Owner\n--------+--------+-------+-------\n public | users  | table | app\n public | orders | table | app\n\n\\dt+\n\\dt *.*',
      tags: ['psql', '表列表', 'dt', 'schema']
    },
    {
      cmd: '\\d <table>',
      title: '查看表结构',
      cat: '连接',
      desc: 'psql 元命令，显示表的列、类型、默认值、索引、约束和外键。MySQL 对应 DESCRIBE 或 SHOW CREATE TABLE。',
      usage: '\\d[+] <table>',
      example: '\\d users\n                        Table "public.users"\n Column |          Type          | Nullable | Default\n--------+------------------------+----------+---------\n id     | integer                | not null | nextval(...)\n email  | character varying(255) | not null |\n\n# 含大小、描述、存储参数\n\\d+ users',
      tags: ['psql', '表结构', 'd', '列', '索引']
    },
    {
      cmd: '\\q',
      title: '退出客户端',
      cat: '连接',
      desc: '退出 psql；MySQL 中用 exit 或 quit。两者都支持 Ctrl-D。',
      usage: '\\q',
      example: 'mydb=# \\q\n\n# MySQL 中\nexit;\nquit;\n\n# 也可以按 Ctrl-D',
      tags: ['psql', '退出', 'quit', 'exit']
    },
    {
      cmd: 'CREATE DATABASE <dbname>',
      title: '创建数据库',
      cat: '数据库与表',
      desc: '创建新数据库。MySQL 可指定字符集和排序规则；PostgreSQL 可指定 owner、encoding、template。',
      usage: 'CREATE DATABASE <dbname> [<options>];',
      example: 'CREATE DATABASE shop;\n\n-- MySQL：指定字符集\nCREATE DATABASE shop CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;\n\n-- PostgreSQL：指定所有者与编码\nCREATE DATABASE shop OWNER app ENCODING \'UTF8\';',
      tags: ['create', 'database', '数据库', '字符集', '编码']
    },
    {
      cmd: 'DROP DATABASE <dbname>',
      title: '删除数据库',
      cat: '数据库与表',
      desc: '删除整个数据库及其中所有对象，不可恢复，执行前务必确认并做好备份。MySQL 加 IF EXISTS 避免报错。',
      usage: 'DROP DATABASE [IF EXISTS] <dbname>;',
      example: 'DROP DATABASE IF EXISTS shop;\n\n-- PostgreSQL：需先断开其他连接\nSELECT pg_terminate_backend(pid) FROM pg_stat_activity\nWHERE datname = \'shop\' AND pid <> pg_backend_pid();\nDROP DATABASE shop;',
      tags: ['drop', 'database', '删除', '危险', '备份']
    },
    {
      cmd: 'CREATE TABLE <table> (...)',
      title: '创建表',
      cat: '数据库与表',
      desc: '定义列、类型、主键、非空、默认值和约束。MySQL 常用 AUTO_INCREMENT；PostgreSQL 用 SERIAL 或 IDENTITY。',
      usage: 'CREATE TABLE [IF NOT EXISTS] <table> (<col> <type> [constraints], ...);',
      example: '-- MySQL\nCREATE TABLE users (\n  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  email VARCHAR(255) NOT NULL,\n  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n  PRIMARY KEY (id),\n  UNIQUE KEY uk_email (email)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n-- PostgreSQL\nCREATE TABLE users (\n  id BIGSERIAL PRIMARY KEY,\n  email VARCHAR(255) NOT NULL UNIQUE,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);',
      tags: ['create', 'table', '建表', '主键', '约束']
    },
    {
      cmd: 'ALTER TABLE <table> ADD COLUMN',
      title: '修改表结构',
      cat: '数据库与表',
      desc: '增加、修改或删除列，也可加索引和外键。大表变更在 MySQL 中可能锁表，PostgreSQL 多数变更会取短锁。',
      usage: 'ALTER TABLE <table> ADD|MODIFY|DROP COLUMN <col> ...;',
      example: '-- 新增列\nALTER TABLE users ADD COLUMN phone VARCHAR(32);\n\n-- MySQL 修改类型\nALTER TABLE users MODIFY COLUMN phone VARCHAR(64) NOT NULL;\n\n-- PostgreSQL 修改类型\nALTER TABLE users ALTER COLUMN phone TYPE VARCHAR(64);\n\n-- 删除列\nALTER TABLE users DROP COLUMN phone;',
      tags: ['alter', 'table', '字段', '列', '改表']
    },
    {
      cmd: 'DROP TABLE <table>',
      title: '删除表',
      cat: '数据库与表',
      desc: '删除表结构和数据。加 IF EXISTS 避免表不存在时报错；PostgreSQL 可加 CASCADE 级联删除依赖对象。',
      usage: 'DROP TABLE [IF EXISTS] <table> [, ...] [CASCADE];',
      example: 'DROP TABLE IF EXISTS tmp_orders;\n\n-- 一次删多张\nDROP TABLE IF EXISTS tmp_a, tmp_b;\n\n-- PostgreSQL 级联\nDROP TABLE users CASCADE;',
      tags: ['drop', 'table', '删表', 'cascade']
    },
    {
      cmd: 'TRUNCATE TABLE <table>',
      title: '清空表数据',
      cat: '数据库与表',
      desc: '快速清空表并重置自增（MySQL），比 DELETE 全表更快且不逐行记录。属于 DDL，无法回滚。',
      usage: 'TRUNCATE TABLE <table>;',
      example: 'TRUNCATE TABLE logs;\n\n-- MySQL：同时重置自增\nTRUNCATE TABLE logs;\n\n-- PostgreSQL：可重启关联序列\nTRUNCATE TABLE logs RESTART IDENTITY;',
      tags: ['truncate', '清空', '自增', 'ddl']
    },
    {
      cmd: 'SHOW TABLES',
      title: '列出表（MySQL）',
      cat: '数据库与表',
      desc: '列出当前数据库中的表。可用 LIKE 过滤；想看表结构用 DESCRIBE，想看建表语句用 SHOW CREATE TABLE。',
      usage: 'SHOW TABLES [LIKE \'<pattern>\'];\nSHOW FULL TABLES;',
      example: 'SHOW TABLES;\nSHOW TABLES LIKE \'user%\'\n\n# 含视图类型\nSHOW FULL TABLES;\n\n# 从系统库查\nSELECT table_name, table_rows FROM information_schema.tables\nWHERE table_schema = DATABASE();',
      tags: ['show', 'tables', '表列表', 'like', 'information_schema']
    },
    {
      cmd: 'DESCRIBE <table>',
      title: '查看表结构（MySQL）',
      cat: '数据库与表',
      desc: '简写 DESC，显示列名、类型、是否可空、键、默认值和额外信息。等价于 SHOW COLUMNS FROM。',
      usage: 'DESCRIBE <table>;\nSHOW COLUMNS FROM <table>;',
      example: 'DESCRIBE users;\n+------------+--------------+------+-----+---------+----------------+\n| Field      | Type         | Null | Key | Default | Extra          |\n+------------+--------------+------+-----+---------+----------------+\n| id         | bigint       | NO   | PRI | NULL    | auto_increment |\n| email      | varchar(255) | NO   | UNI | NULL    |                |\n+------------+--------------+------+-----+---------+----------------+\n\nSHOW FULL COLUMNS FROM users;',
      tags: ['describe', 'desc', '表结构', '列', 'mysql']
    },
    {
      cmd: 'SELECT ... FROM ... WHERE',
      title: '基础查询',
      cat: '查询',
      desc: '最常用的查询形式：选择列、指定表、按条件过滤。避免 SELECT *，只取需要的列以减少 IO 和网络传输。',
      usage: 'SELECT <cols> FROM <table> WHERE <condition>;',
      example: 'SELECT id, email FROM users WHERE status = 1;\n\nSELECT id, email FROM users\nWHERE created_at >= \'2024-01-01\' AND status IN (1, 2)\nORDER BY created_at DESC\nLIMIT 20;\n\n-- 模糊匹配\nSELECT id, email FROM users WHERE email LIKE \'%@example.com\';',
      tags: ['select', 'where', '查询', '过滤', '条件']
    },
    {
      cmd: 'SELECT ... JOIN ... ON',
      title: '多表连接',
      cat: '查询',
      desc: 'INNER JOIN 取交集，LEFT/RIGHT JOIN 保留一侧，FULL JOIN 仅 PostgreSQL 支持。连接列应有索引。',
      usage: 'SELECT ... FROM <a> [INNER|LEFT|RIGHT] JOIN <b> ON <a.k> = <b.k>;',
      example: 'SELECT o.id, o.amount, u.email\nFROM orders o\nJOIN users u ON u.id = o.user_id\nWHERE o.created_at >= \'2024-01-01\';\n\n-- 保留没有订单的用户\nSELECT u.id, u.email, COUNT(o.id) AS order_cnt\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.id, u.email;',
      tags: ['join', '连接', '多表', 'left join', '关联']
    },
    {
      cmd: 'GROUP BY ... HAVING',
      title: '分组与聚合',
      cat: '查询',
      desc: 'GROUP BY 按列分组后用 COUNT/SUM/AVG/MAX 聚合，HAVING 过滤聚合结果（WHERE 在分组前过滤行）。',
      usage: 'SELECT <group cols>, <agg> FROM <table> GROUP BY <cols> HAVING <cond>;',
      example: 'SELECT status, COUNT(*) AS cnt, SUM(amount) AS total\nFROM orders\nWHERE created_at >= \'2024-01-01\'\nGROUP BY status\nHAVING COUNT(*) > 10\nORDER BY total DESC;\n\nSELECT DATE(created_at) AS d, COUNT(*)\nFROM orders GROUP BY DATE(created_at);',
      tags: ['group by', 'having', '聚合', '统计', 'count']
    },
    {
      cmd: 'ORDER BY ... LIMIT',
      title: '排序与分页',
      cat: '查询',
      desc: 'ORDER BY 指定排序（ASC 默认，DESC 降序），LIMIT 限制返回行数。深分页应使用游标（WHERE id > ?）而不是大 OFFSET。',
      usage: 'SELECT ... ORDER BY <col> [ASC|DESC] LIMIT <n> [OFFSET <m>];',
      example: 'SELECT id, amount FROM orders ORDER BY amount DESC LIMIT 10;\n\n-- 分页\nSELECT id, amount FROM orders ORDER BY id LIMIT 20 OFFSET 40;\n\n-- 深分页优化：记住上一页最后一个 id\nSELECT id, amount FROM orders WHERE id > 1000 ORDER BY id LIMIT 20;',
      tags: ['order by', 'limit', '排序', '分页', 'offset']
    },
    {
      cmd: 'INSERT ... ON DUPLICATE KEY UPDATE',
      title: 'UPSERT 写入或更新',
      cat: '查询',
      desc: 'MySQL 用 ON DUPLICATE KEY UPDATE，PostgreSQL 用 ON CONFLICT DO UPDATE，依据唯一键决定插入还是更新。',
      usage: 'INSERT INTO <t> (<cols>) VALUES (...) ON DUPLICATE KEY UPDATE ...;\nINSERT INTO <t> (<cols>) VALUES (...) ON CONFLICT (<key>) DO UPDATE SET ...;',
      example: '-- MySQL\nINSERT INTO users (email, name) VALUES (\'a@example.com\', \'Alice\')\nON DUPLICATE KEY UPDATE name = VALUES(name);\n\n-- PostgreSQL\nINSERT INTO users (email, name) VALUES (\'a@example.com\', \'Alice\')\nON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;\n\n-- 冲突时忽略\nINSERT INTO users (email) VALUES (\'a@example.com\') ON CONFLICT DO NOTHING;',
      tags: ['upsert', 'on duplicate key', 'on conflict', '唯一键', '幂等']
    },
    {
      cmd: 'BEGIN / COMMIT',
      title: '开启并提交事务',
      cat: '查询',
      desc: '把多条语句放进一个事务，全部成功才提交，保证原子性。MySQL 默认 autocommit=1，PostgreSQL 也需显式 BEGIN。',
      usage: 'BEGIN;\n<statements>;\nCOMMIT;',
      example: 'BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;\n\n-- MySQL 也可用\nSTART TRANSACTION;\n\n-- 查看隔离级别\nSHOW VARIABLES LIKE \'transaction_isolation\';',
      tags: ['begin', 'commit', '事务', '原子', 'start transaction']
    },
    {
      cmd: 'ROLLBACK',
      title: '回滚事务',
      cat: '查询',
      desc: '撤销当前事务内未提交的修改。也可 ROLLBACK TO SAVEPOINT 回滚到保存点，保留部分操作。',
      usage: 'ROLLBACK;\nROLLBACK TO SAVEPOINT <name>;',
      example: 'BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nROLLBACK;\n\n-- 保存点\nBEGIN;\nSAVEPOINT sp1;\nUPDATE accounts SET balance = 0 WHERE id = 1;\nROLLBACK TO SAVEPOINT sp1;\nCOMMIT;',
      tags: ['rollback', '回滚', 'savepoint', '事务']
    },
    {
      cmd: 'UPDATE ... SET ... WHERE',
      title: '更新数据',
      cat: '查询',
      desc: '修改满足条件的行，务必带 WHERE，否则全表更新。可结合 LIMIT（MySQL）分批更新大表。',
      usage: 'UPDATE <table> SET <col> = <value> [, ...] WHERE <condition>;',
      example: 'UPDATE users SET status = 0 WHERE last_login < \'2023-01-01\';\n\n-- MySQL 分批更新\nUPDATE users SET status = 0 WHERE status = 1 ORDER BY id LIMIT 1000;\n\n-- 关联更新（PostgreSQL）\nUPDATE orders o SET status = \'paid\'\nFROM payments p WHERE p.order_id = o.id AND p.state = \'success\';',
      tags: ['update', 'set', '更新', 'where', '批量']
    },
    {
      cmd: 'DELETE FROM ... WHERE',
      title: '删除数据',
      cat: '查询',
      desc: '删除满足条件的行，不带 WHERE 会清空全表且可回滚但很慢。大批量删除建议分批，避免长事务和锁等待。',
      usage: 'DELETE FROM <table> WHERE <condition> [LIMIT <n>];',
      example: 'DELETE FROM sessions WHERE expires_at < NOW();\n\n-- MySQL 分批删除\nDELETE FROM logs WHERE created_at < \'2023-01-01\' ORDER BY id LIMIT 5000;\n\n-- 只删关联存在的行（PostgreSQL）\nDELETE FROM orders o USING users u WHERE o.user_id = u.id AND u.deleted = true;',
      tags: ['delete', '删除', 'where', '分批', '日志']
    },
    {
      cmd: 'CREATE INDEX <idx> ON <table> (<col>)',
      title: '创建索引',
      cat: '索引',
      desc: '为查询条件或连接列建索引。复合索引遵循最左前缀；MySQL 可加 ONLINE 减少锁，PostgreSQL 用 CONCURRENTLY 不阻塞写入。',
      usage: 'CREATE [UNIQUE] INDEX [CONCURRENTLY] <idx> ON <table> (<col> [, ...]);',
      example: 'CREATE INDEX idx_users_email ON users (email);\n\n-- 复合索引\nCREATE INDEX idx_orders_user_created ON orders (user_id, created_at);\n\n-- PostgreSQL 在线建索引（不能放在事务里）\nCREATE INDEX CONCURRENTLY idx_orders_status ON orders (status);\n\n-- MySQL 8 在线\nCREATE INDEX idx_orders_status ON orders (status) ALGORITHM=INPLACE LOCK=NONE;',
      tags: ['create index', '索引', '复合索引', 'concurrently', '最左前缀']
    },
    {
      cmd: 'CREATE UNIQUE INDEX',
      title: '创建唯一索引',
      cat: '索引',
      desc: '保证索引列组合唯一，重复值插入会失败。与唯一约束作用类似，但索引可附加条件（PostgreSQL 部分索引）。',
      usage: 'CREATE UNIQUE INDEX <idx> ON <table> (<col> [, ...]);',
      example: 'CREATE UNIQUE INDEX uk_users_email ON users (email);\n\n-- PostgreSQL 部分唯一索引：仅未删除记录唯一\nCREATE UNIQUE INDEX uk_users_email_active ON users (email)\nWHERE deleted_at IS NULL;\n\n-- 检查重复值再建索引\nSELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;',
      tags: ['unique', '唯一索引', '约束', '部分索引', '重复']
    },
    {
      cmd: 'EXPLAIN <query>',
      title: '查看执行计划',
      cat: '索引',
      desc: '显示优化器选择的访问路径、连接顺序和预估行数，不真正执行。关注 type（MySQL）、key、rows 和 Extra。',
      usage: 'EXPLAIN <query>;\nEXPLAIN FORMAT=JSON <query>;',
      example: 'EXPLAIN SELECT * FROM orders WHERE user_id = 10 ORDER BY created_at DESC LIMIT 20;\n\n-- MySQL JSON 详细计划\nEXPLAIN FORMAT=JSON SELECT * FROM orders WHERE user_id = 10;\n\n-- PostgreSQL\nEXPLAIN SELECT * FROM orders WHERE user_id = 10;\n\n-- 重点看：type=ALL 全表扫、Using filesort、Using temporary',
      tags: ['explain', '执行计划', '索引', 'type', 'rows']
    },
    {
      cmd: 'EXPLAIN ANALYZE <query>',
      title: '实际执行并分析',
      cat: '索引',
      desc: '真正执行语句并给出实际耗时与行数，可与预估对比发现统计信息偏差。会修改数据的语句请放进事务回滚。',
      usage: 'EXPLAIN ANALYZE <query>;',
      example: 'EXPLAIN ANALYZE SELECT u.email, COUNT(o.id)\nFROM users u LEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.email;\n\n-- PostgreSQL 加 BUFFERS 看 IO\nEXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE status = \'paid\';\n\n-- MySQL 8.0.18+\nEXPLAIN ANALYZE SELECT * FROM orders WHERE status = \'paid\';',
      tags: ['explain analyze', '实际耗时', 'buffers', '统计信息', '调优']
    },
    {
      cmd: 'SHOW INDEX FROM <table>',
      title: '查看表索引',
      cat: '索引',
      desc: '列出索引名、列顺序、基数（Cardinality）和索引类型。基数过低通常说明区分度差，优化器可能不选用。',
      usage: 'SHOW INDEX FROM <table>;\nSHOW INDEX FROM <table> WHERE Key_name = \'<idx>\';',
      example: 'SHOW INDEX FROM orders;\n\n# 只看某列相关索引\nSHOW INDEX FROM orders WHERE Column_name = \'user_id\';\n\n# 查看索引大小（MySQL）\nSELECT index_name, stat_value\nFROM mysql.innodb_index_stats\nWHERE database_name = DATABASE() AND table_name = \'orders\' AND stat_name = \'size\';',
      tags: ['show index', '索引', '基数', 'cardinality', 'mysql']
    },
    {
      cmd: 'DROP INDEX <idx> ON <table>',
      title: '删除索引',
      cat: '索引',
      desc: 'MySQL 需指定表名，PostgreSQL 只写索引名。删除前确认没有查询依赖，可用 invisible index 先观察影响。',
      usage: 'DROP INDEX <idx> ON <table>;   -- MySQL\nDROP INDEX [CONCURRENTLY] <idx>; -- PostgreSQL',
      example: '-- MySQL\nDROP INDEX idx_orders_status ON orders;\n\n-- PostgreSQL\nDROP INDEX CONCURRENTLY idx_orders_status;\n\n-- MySQL 8 先设为不可见验证影响\nALTER TABLE orders ALTER INDEX idx_orders_status INVISIBLE;',
      tags: ['drop index', '删除索引', 'invisible', 'concurrently']
    },
    {
      cmd: 'CREATE USER <user>',
      title: '创建用户',
      cat: '用户与权限',
      desc: 'MySQL 用户由用户名和主机共同标识；PostgreSQL 用户即角色。创建后按最小权限授予库表权限。',
      usage: 'CREATE USER <user> [IDENTIFIED BY \'<password>\'];\nCREATE USER <user> WITH PASSWORD \'<password>\';',
      example: '-- MySQL\nCREATE USER \'app\'@\'%\' IDENTIFIED BY \'Str0ngPass!\';\nCREATE USER \'report\'@\'10.0.0.%\' IDENTIFIED BY \'ReadOnly#2024\';\n\n-- PostgreSQL\nCREATE USER app WITH PASSWORD \'Str0ngPass!\';\nCREATE ROLE readonly LOGIN PASSWORD \'ReadOnly#2024\';',
      tags: ['create user', '用户', '角色', '密码', '最小权限']
    },
    {
      cmd: 'GRANT <priv> ON <object> TO <user>',
      title: '授予权限',
      cat: '用户与权限',
      desc: '按库、表或 schema 授予读写权限。MySQL 授权后旧版本需 FLUSH PRIVILEGES；PostgreSQL 默认对新建表不自动生效。',
      usage: 'GRANT <privileges> ON <object> TO <user>;',
      example: '-- MySQL\nGRANT SELECT, INSERT, UPDATE, DELETE ON shop.* TO \'app\'@\'%\';\nGRANT ALL PRIVILEGES ON shop.* TO \'app\'@\'%\';\nFLUSH PRIVILEGES;\n\n-- PostgreSQL\nGRANT CONNECT ON DATABASE shop TO app;\nGRANT USAGE ON SCHEMA public TO app;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app;\nALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO readonly;',
      tags: ['grant', '授权', '权限', 'schema', 'flush privileges']
    },
    {
      cmd: 'REVOKE <priv> ON <object> FROM <user>',
      title: '回收权限',
      cat: '用户与权限',
      desc: '撤销已授予的权限，是权限收敛的常规操作。回收后建议用 SHOW GRANTS 或 \\dp 复核。',
      usage: 'REVOKE <privileges> ON <object> FROM <user>;',
      example: '-- MySQL\nREVOKE DELETE ON shop.* FROM \'app\'@\'%\';\nSHOW GRANTS FOR \'app\'@\'%\';\n\n-- PostgreSQL\nREVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM readonly;\nREVOKE CREATE ON SCHEMA public FROM PUBLIC;',
      tags: ['revoke', '回收', '权限', '最小权限', '复核']
    },
    {
      cmd: 'ALTER USER <user> IDENTIFIED BY',
      title: '修改用户密码',
      cat: '用户与权限',
      desc: '重置密码或调整账户属性。MySQL 8 默认 caching_sha2_password；PostgreSQL 用 WITH PASSWORD 并注意 pg_hba 认证方式。',
      usage: 'ALTER USER <user> IDENTIFIED BY \'<newpass>\';        -- MySQL\nALTER USER <user> WITH PASSWORD \'<newpass>\';       -- PostgreSQL',
      example: '-- MySQL\nALTER USER \'app\'@\'%\' IDENTIFIED BY \'NewStr0ng!\';\nALTER USER \'app\'@\'%\' ACCOUNT LOCK;\n\n-- PostgreSQL\nALTER USER app WITH PASSWORD \'NewStr0ng!\';\nALTER USER app VALID UNTIL \'2025-12-31\';\n\n-- 查看当前用户\nSELECT current_user;',
      tags: ['alter user', '密码', '锁定', '有效期', '账户']
    },
    {
      cmd: '\\du',
      title: '查看角色权限（PG）',
      cat: '用户与权限',
      desc: 'psql 元命令，列出角色及其角色属性（超级用户、建库、建角色、登录）和成员关系。\\du+ 显示描述。',
      usage: '\\du[+] [pattern]',
      example: '\\du\n                             List of roles\n Role name |                         Attributes\n-----------+------------------------------------------------------------\n app       |\n postgres  | Superuser, Create role, Create DB, Replication, Bypass RLS\n\n\\du+\n\\dp users',
      tags: ['psql', 'du', '角色', '权限', '超级用户']
    },
    {
      cmd: 'SHOW GRANTS FOR <user>',
      title: '查看用户权限（MySQL）',
      cat: '用户与权限',
      desc: '显示用户在各层级拥有的权限，排查“为什么能访问/不能访问”时最直接。CURRENT_USER() 可查当前账户。',
      usage: 'SHOW GRANTS FOR <user>;\nSHOW GRANTS;',
      example: 'SHOW GRANTS FOR \'app\'@\'%\';\n\nSHOW GRANTS;\n\n# 当前登录账户\nSELECT CURRENT_USER(), USER();\n\n# 从系统表查全局权限\nSELECT * FROM mysql.user WHERE user = \'app\'\\G',
      tags: ['show grants', '权限', 'mysql', '排查', '账户']
    },
    {
      cmd: 'mysqldump -u <user> -p <db> > dump.sql',
      title: '导出 MySQL 数据库',
      cat: '备份恢复',
      desc: '生成包含建表与数据的 SQL 文件。InnoDB 用 --single-transaction 获取一致性快照且不锁表；大库建议配合 --routines --triggers。',
      usage: 'mysqldump -u <user> -p [--single-transaction] <db> > <file>.sql',
      example: 'mysqldump -u root -p --single-transaction --routines --triggers shop > shop.sql\n\n# 只导结构 / 只导数据\nmysqldump -u root -p --no-data shop > shop_schema.sql\nmysqldump -u root -p --no-create-info shop > shop_data.sql\n\n# 指定表并压缩\nmysqldump -u root -p shop users orders | gzip > shop_tables.sql.gz',
      tags: ['mysqldump', '导出', '备份', 'single-transaction', 'gzip']
    },
    {
      cmd: 'mysql -u <user> -p <db> < dump.sql',
      title: '导入 MySQL 备份',
      cat: '备份恢复',
      desc: '把 SQL 文件灌入目标库，目标库需事先存在。导入前可临时关闭外键检查加速，但要注意数据一致性。',
      usage: 'mysql -u <user> -p <db> < <file>.sql',
      example: 'mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS shop CHARACTER SET utf8mb4;"\nmysql -u root -p shop < shop.sql\n\n# 导入压缩文件\ngunzip -c shop.sql.gz | mysql -u root -p shop\n\n# 会话内导入\nSOURCE /path/to/shop.sql;',
      tags: ['mysql', '导入', '恢复', 'source', '备份']
    },
    {
      cmd: 'mysqldump --all-databases --single-transaction',
      title: '备份全部数据库',
      cat: '备份恢复',
      desc: '一次性导出实例内所有库（含 mysql 系统库），适合整机迁移。文件较大，建议压缩并校验大小。',
      usage: 'mysqldump -u <user> -p --all-databases --single-transaction > <file>.sql',
      example: 'mysqldump -u root -p --all-databases --single-transaction \\\n  --routines --triggers --events > all_20241205.sql\n\n# 压缩并记录校验值\ngzip -c all_20241205.sql > all_20241205.sql.gz\nsha256sum all_20241205.sql.gz\n\n# 确认备份可读\ngunzip -t all_20241205.sql.gz',
      tags: ['all-databases', '全量备份', '迁移', '压缩', '校验']
    },
    {
      cmd: 'pg_dump -Fc -f <file> <db>',
      title: '导出 PostgreSQL',
      cat: '备份恢复',
      desc: 'pg_dump 逻辑备份，-Fc 为自定义压缩格式，支持并行恢复和选择性恢复；纯 SQL 用 -Fp。',
      usage: 'pg_dump -h <host> -U <user> -d <db> -Fc -f <file>.dump',
      example: 'pg_dump -h 127.0.0.1 -U app -d shop -Fc -f shop.dump\n\n# 纯 SQL 格式\npg_dump -U app -d shop -Fp -f shop.sql\n\n# 只备份某张表\npg_dump -U app -d shop -t public.users -Fc -f users.dump\n\n# 并行导出（目录格式）\npg_dump -U app -d shop -Fd -j 4 -f shop_dir',
      tags: ['pg_dump', '备份', '导出', 'Fc', '并行']
    },
    {
      cmd: 'pg_restore -d <db> <file>',
      title: '恢复 PostgreSQL',
      cat: '备份恢复',
      desc: '恢复 pg_dump 自定义或目录格式备份。--clean --if-exists 先删旧对象；-j 并行恢复；-l 可先查看内容。',
      usage: 'pg_restore -h <host> -U <user> -d <db> [--clean --if-exists] <file>',
      example: 'createdb -h 127.0.0.1 -U app shop_restore\npg_restore -h 127.0.0.1 -U app -d shop_restore --clean --if-exists -j 4 shop.dump\n\n# 只恢复某张表\npg_restore -U app -d shop_restore -t users shop.dump\n\n# 查看备份内容\npg_restore -l shop.dump | head -30',
      tags: ['pg_restore', '恢复', 'clean', '并行', '选择性']
    },
    {
      cmd: 'psql -f <file>.sql',
      title: '执行 SQL 文件（PG）',
      cat: '备份恢复',
      desc: '用 psql 顺序执行 SQL 文件，适合纯文本备份或初始化脚本。遇错默认继续，加 ON_ERROR_STOP=1 可立即中止。',
      usage: 'psql -h <host> -U <user> -d <db> -f <file>.sql',
      example: 'psql -h 127.0.0.1 -U app -d shop -f shop.sql\n\n# 出错立即停止\npsql -v ON_ERROR_STOP=1 -U app -d shop -f shop.sql\n\n# 单事务执行，失败整体回滚\npsql -v ON_ERROR_STOP=1 --single-transaction -U app -d shop -f shop.sql',
      tags: ['psql', 'f', '导入', 'on_error_stop', '单事务']
    },
    {
      cmd: 'SHOW PROCESSLIST',
      title: '查看当前会话（MySQL）',
      cat: '性能诊断',
      desc: '列出正在执行的线程、状态、耗时和 SQL。SHOW FULL PROCESSLIST 显示完整语句，排查慢查询和锁等待的第一步。',
      usage: 'SHOW [FULL] PROCESSLIST;\nSELECT * FROM information_schema.processlist;',
      example: 'SHOW FULL PROCESSLIST;\n\n# 按耗时排序\nSELECT id, user, host, db, command, time, state, info\nFROM information_schema.processlist\nWHERE command <> \'Sleep\'\nORDER BY time DESC LIMIT 20;\n\n# 终止会话\nKILL 12345;',
      tags: ['processlist', '会话', '慢查询', '线程', 'mysql']
    },
    {
      cmd: 'SHOW ENGINE INNODB STATUS',
      title: 'InnoDB 运行状态',
      cat: '性能诊断',
      desc: '输出 InnoDB 缓冲区、锁等待、事务、死锁和 IO 等详细信息。死锁排查重点看 LATEST DETECTED DEADLOCK 段。',
      usage: 'SHOW ENGINE INNODB STATUS\\G',
      example: 'SHOW ENGINE INNODB STATUS\\G\n\n# 输出较长，抓关键段\nSHOW ENGINE INNODB STATUS\\G | grep -A 30 "LATEST DETECTED DEADLOCK"\n\n# 当前事务与锁\nSELECT * FROM information_schema.innodb_trx\\G',
      tags: ['innodb', 'status', '死锁', '锁等待', '事务']
    },
    {
      cmd: 'SELECT * FROM pg_stat_activity',
      title: '查看活动会话（PG）',
      cat: '性能诊断',
      desc: '查看连接、状态、等待事件和正在执行的 SQL。排查长事务、idle in transaction 和连接堆积的核心视图。',
      usage: 'SELECT * FROM pg_stat_activity [WHERE <condition>];',
      example: 'SELECT pid, usename, datname, state, wait_event_type, wait_event,\n       now() - query_start AS duration, query\nFROM pg_stat_activity\nWHERE state <> \'idle\'\nORDER BY duration DESC;\n\n-- 长事务\nSELECT pid, now() - xact_start AS xact_age, query\nFROM pg_stat_activity\nWHERE xact_start IS NOT NULL\nORDER BY xact_age DESC LIMIT 10;',
      tags: ['pg_stat_activity', '会话', '长事务', '等待事件', 'postgresql']
    },
    {
      cmd: 'SELECT * FROM pg_locks',
      title: '查看锁信息（PG）',
      cat: '性能诊断',
      desc: '展示当前所有锁及其持有/等待状态，配合 pg_stat_activity 可定位谁阻塞了谁。关注 granted = false 的等待锁。',
      usage: 'SELECT * FROM pg_locks [WHERE NOT granted];',
      example: 'SELECT l.pid, l.locktype, l.relation::regclass, l.mode, l.granted,\n       a.state, a.query\nFROM pg_locks l\nJOIN pg_stat_activity a ON a.pid = l.pid\nWHERE NOT l.granted;\n\n-- 谁阻塞了谁\nSELECT pid, pg_blocking_pids(pid) AS blocked_by, query\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0;',
      tags: ['pg_locks', '锁', '阻塞', 'granted', 'postgresql']
    },
    {
      cmd: 'VACUUM [FULL] [ANALYZE]',
      title: '清理与回收空间（PG）',
      cat: '性能诊断',
      desc: 'VACUUM 回收死元组并防止事务 ID 回卷；FULL 重写表并归还磁盘但会长时间锁表；ANALYZE 更新统计信息。',
      usage: 'VACUUM [FULL] [VERBOSE] [ANALYZE] [<table>];',
      example: 'VACUUM;\nVACUUM VERBOSE users;\nVACUUM (ANALYZE) users;\n\n-- 大表重建，期间阻塞写入\nVACUUM FULL users;\n\n-- 查看需要清理的表\nSELECT relname, n_dead_tup, last_vacuum, last_autovacuum\nFROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 10;',
      tags: ['vacuum', '死元组', '空间回收', 'analyze', 'autovacuum']
    },
    {
      cmd: 'ANALYZE <table>',
      title: '更新统计信息',
      cat: '性能诊断',
      desc: 'MySQL 的 ANALYZE TABLE 重新统计索引基数；PostgreSQL 的 ANALYZE 采样更新列统计。统计过期会导致执行计划选错索引。',
      usage: 'ANALYZE TABLE <table>;   -- MySQL\nANALYZE <table>;         -- PostgreSQL',
      example: '-- MySQL\nANALYZE TABLE orders;\n\n-- PostgreSQL\nANALYZE orders;\nANALYZE VERBOSE orders;\n\n-- 查看统计是否新鲜（PG）\nSELECT relname, last_analyze, last_autoanalyze\nFROM pg_stat_user_tables WHERE relname = \'orders\';',
      tags: ['analyze', '统计信息', '基数', '执行计划', '采样']
    },
    {
      cmd: 'SHOW VARIABLES LIKE',
      title: '查看 MySQL 配置',
      cat: 'MySQL 专用',
      desc: '查询运行时系统变量，如 max_connections、innodb_buffer_pool_size、sql_mode。GLOBAL 看全局，SESSION 看当前会话。',
      usage: 'SHOW [GLOBAL|SESSION] VARIABLES [LIKE \'<pattern>\'];\nSELECT @@<variable>;',
      example: 'SHOW VARIABLES LIKE \'max_connections\';\nSHOW GLOBAL VARIABLES LIKE \'innodb_buffer_pool_size\';\nSHOW VARIABLES LIKE \'sql_mode\';\n\nSELECT @@version, @@datadir, @@socket;\n\n# 只读变量无法动态修改\nSHOW VARIABLES LIKE \'version_compile_os\';',
      tags: ['show variables', '配置', 'max_connections', 'sql_mode', 'mysql']
    },
    {
      cmd: 'SHOW STATUS LIKE',
      title: '查看 MySQL 运行状态',
      cat: 'MySQL 专用',
      desc: '查看计数器与指标，如 Threads_connected、Questions、Slow_queries、Innodb_buffer_pool_read_requests。',
      usage: 'SHOW [GLOBAL|SESSION] STATUS [LIKE \'<pattern>\'];\nSHOW STATUS LIKE \'Threads_%\';',
      example: 'SHOW GLOBAL STATUS LIKE \'Threads_connected\';\nSHOW GLOBAL STATUS LIKE \'Slow_queries\';\nSHOW GLOBAL STATUS LIKE \'Innodb_buffer_pool_read%\';\nSHOW STATUS LIKE \'Com_select\';\n\n# 计算缓冲池命中率\nSHOW GLOBAL STATUS WHERE Variable_name IN\n(\'Innodb_buffer_pool_read_requests\', \'Innodb_buffer_pool_reads\');',
      tags: ['show status', '指标', '命中率', '慢查询', 'mysql']
    },
    {
      cmd: 'USE <dbname>',
      title: '切换当前数据库',
      cat: 'MySQL 专用',
      desc: 'MySQL 会话内切换默认数据库，后续表名可省略库前缀。psql 对应 \\c。',
      usage: 'USE <dbname>;',
      example: 'USE shop;\nDatabase changed\n\nSELECT DATABASE();\n+------------+\n| DATABASE() |\n+------------+\n| shop       |\n+------------+\n\n# 跨库查询直接写全名\nSELECT COUNT(*) FROM otherdb.users;',
      tags: ['use', '切换', '数据库', 'database', 'mysql']
    },
    {
      cmd: 'LIMIT <offset>, <count>',
      title: 'MySQL 分页写法',
      cat: 'MySQL 专用',
      desc: 'MySQL 支持 LIMIT offset, count 的简写，等价于 LIMIT count OFFSET offset。offset 很大时性能差，应改用游标分页。',
      usage: 'SELECT ... LIMIT <offset>, <count>;',
      example: 'SELECT id, title FROM articles ORDER BY id LIMIT 0, 20;\nSELECT id, title FROM articles ORDER BY id LIMIT 20, 20;\n\n-- 等价写法\nSELECT id, title FROM articles ORDER BY id LIMIT 20 OFFSET 20;\n\n-- 深分页优化\nSELECT id, title FROM articles WHERE id > 1000 ORDER BY id LIMIT 20;',
      tags: ['limit', '分页', 'offset', '深分页', 'mysql']
    },
    {
      cmd: 'AUTO_INCREMENT',
      title: '自增主键',
      cat: 'MySQL 专用',
      desc: 'MySQL 用 AUTO_INCREMENT 生成自增列，一张表只能有一个且需为索引列。可指定起始值，TRUNCATE 会重置。',
      usage: 'CREATE TABLE <t> (<id> BIGINT AUTO_INCREMENT PRIMARY KEY, ...) AUTO_INCREMENT=<n>;',
      example: 'CREATE TABLE users (\n  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,\n  name VARCHAR(64) NOT NULL,\n  PRIMARY KEY (id)\n) AUTO_INCREMENT = 1000;\n\n-- 修改下一个值\nALTER TABLE users AUTO_INCREMENT = 5000;\n\nSHOW CREATE TABLE users\\G',
      tags: ['auto_increment', '自增', '主键', '起始值', 'mysql']
    },
    {
      cmd: 'SHOW CREATE TABLE <table>',
      title: '查看建表语句',
      cat: 'MySQL 专用',
      desc: '输出完整的 CREATE TABLE 语句，包含引擎、字符集、索引和自增值，复制表结构或排查差异时非常有用。',
      usage: 'SHOW CREATE TABLE <table>\\G',
      example: 'SHOW CREATE TABLE users\\G\n\n# 复制表结构\nCREATE TABLE users_bak LIKE users;\n\n# 复制结构与数据\nCREATE TABLE users_bak AS SELECT * FROM users;\n\n# 对比两台实例\nmysqldump --no-data shop users',
      tags: ['show create table', '建表语句', '复制表', '引擎', 'mysql']
    },
    {
      cmd: 'SET GLOBAL / SET SESSION',
      title: '动态修改 MySQL 参数',
      cat: 'MySQL 专用',
      desc: 'SET GLOBAL 影响新连接，SET SESSION 只影响当前会话。GLOBAL 修改重启后失效，需同步写入配置文件。',
      usage: 'SET [GLOBAL|SESSION] <variable> = <value>;',
      example: 'SET GLOBAL max_connections = 500;\nSET GLOBAL slow_query_log = ON;\nSET GLOBAL long_query_time = 1;\nSET SESSION sql_mode = \'STRICT_TRANS_TABLES\';\n\n-- 确认生效\nSHOW GLOBAL VARIABLES LIKE \'max_connections\';\n\n-- 持久化到 mysqld-auto.cnf（8.0）\nSET PERSIST max_connections = 500;',
      tags: ['set global', 'set session', '参数', '持久化', 'mysql']
    },
    {
      cmd: '\\d+ <table>',
      title: '查看表详情（PG）',
      cat: 'PostgreSQL 专用',
      desc: '比 \\d 多显示存储参数、表大小、描述、访问方法和列压缩等信息，是了解表物理属性的快捷方式。',
      usage: '\\d+ <table>',
      example: '\\d+ orders\n                          Table "public.orders"\n Column  |            Type             | Collation | Nullable | Default\n---------+-----------------------------+-----------+----------+---------\n id      | bigint                      |           | not null | nextval(\'orders_id_seq\'::regclass)\n amount  | numeric(12,2)               |           | not null |\nIndexes:\n    "orders_pkey" PRIMARY KEY, btree (id)\n\n\\d+ users',
      tags: ['psql', 'd+', '表详情', '大小', 'postgresql']
    },
    {
      cmd: '\\df',
      title: '列出函数（PG）',
      cat: 'PostgreSQL 专用',
      desc: '列出数据库中的函数及其参数和返回类型。\\df+ 显示更多信息，可带模式过滤，如 \\df public.*。',
      usage: '\\df[+] [pattern]',
      example: '\\df\n                        List of functions\n Schema |       Name        | Result data type | Argument data types\n--------+-------------------+------------------+---------------------\n public | order_total       | numeric          | integer\n public | refresh_stats     | void             |\n\n\\df+ public.*\n\\df order_total',
      tags: ['psql', 'df', '函数', '存储过程', 'postgresql']
    },
    {
      cmd: '\\dn',
      title: '列出 schema（PG）',
      cat: 'PostgreSQL 专用',
      desc: '列出所有 schema 及其所有者。schema 是 PostgreSQL 的命名空间，多租户常按 schema 隔离。',
      usage: '\\dn[+]',
      example: '\\dn\n       List of schemas\n  Name  |  Owner\n--------+----------\n app    | app\n public | postgres\n\n\\dn+\n\n-- 新建 schema\nCREATE SCHEMA app AUTHORIZATION app;',
      tags: ['psql', 'dn', 'schema', '命名空间', '多租户']
    },
    {
      cmd: '\\timing',
      title: '显示语句耗时（PG）',
      cat: 'PostgreSQL 专用',
      desc: '开关查询计时，开启后每条语句执行完都会输出 Time: x ms。适合交互式调优时快速对比。',
      usage: '\\timing [on|off]',
      example: '\\timing on\nTiming is on.\n\nSELECT count(*) FROM orders;\n count\n-------\n 12034\n(1 row)\n\nTime: 12.345 ms\n\n\\timing off',
      tags: ['psql', 'timing', '耗时', '调优', 'postgresql']
    },
    {
      cmd: '\\x',
      title: '切换扩展显示（PG）',
      cat: 'PostgreSQL 专用',
      desc: '把宽表结果转为纵向键值对显示，查看多列记录时更易读。\\x auto 在结果较宽时自动切换。',
      usage: '\\x [on|off|auto]',
      example: '\\x on\nExpanded display is on.\n\nSELECT * FROM users WHERE id = 1;\n-[ RECORD 1 ]----------------\nid    | 1\nemail | a@example.com\nname  | Alice\n\n\\x auto\n\\x off',
      tags: ['psql', 'x', '扩展显示', '纵向', 'postgresql']
    },
    {
      cmd: 'COPY <table> FROM/TO',
      title: '批量导入导出（PG）',
      cat: 'PostgreSQL 专用',
      desc: '服务端高速批量导入导出，比逐条 INSERT 快得多。\\copy 是客户端版本，无需超级用户文件权限。',
      usage: 'COPY <table> [(<cols>)] FROM \'<file>\' WITH (FORMAT csv, HEADER true);\nCOPY <table> TO STDOUT WITH CSV HEADER;',
      example: 'COPY users (email, name) FROM \'/tmp/users.csv\' WITH (FORMAT csv, HEADER true);\n\nCOPY (SELECT id, email FROM users WHERE status = 1) TO STDOUT WITH CSV HEADER;\n\n-- 客户端侧，文件在本地\n\\copy users TO \'/tmp/users.csv\' WITH CSV HEADER\n\\copy users FROM \'/tmp/users.csv\' WITH CSV HEADER',
      tags: ['copy', '导入', '导出', 'csv', '批量']
    },
    {
      cmd: 'SERIAL / GENERATED ALWAYS AS IDENTITY',
      title: '自增列（PG）',
      cat: 'PostgreSQL 专用',
      desc: 'PostgreSQL 传统用 SERIAL/BIGSERIAL（隐式建序列），标准 SQL 写法是 GENERATED ... AS IDENTITY，推荐新项目使用。',
      usage: '<id> BIGSERIAL PRIMARY KEY\n<id> BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY',
      example: '-- 传统写法\nCREATE TABLE users (\n  id BIGSERIAL PRIMARY KEY,\n  name TEXT NOT NULL\n);\n\n-- 标准写法（PG 10+）\nCREATE TABLE orders (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  amount NUMERIC(12,2) NOT NULL\n);\n\n-- 查看序列当前值\nSELECT currval(\'users_id_seq\');',
      tags: ['serial', 'identity', '自增', '序列', 'postgresql']
    },
    {
      cmd: 'SET search_path TO',
      title: '设置 schema 搜索路径',
      cat: 'PostgreSQL 专用',
      desc: '控制未加 schema 前缀时对象的查找顺序。多 schema 项目常把业务 schema 放前面，避免误用 public。',
      usage: 'SET search_path TO <schema>[, <schema>];\nSET search_path TO <schema>, public;',
      example: 'SET search_path TO app, public;\nSHOW search_path;\n\n-- 只对当前会话生效；改数据库默认值：\nALTER DATABASE shop SET search_path TO app, public;\n\n-- 改角色默认值\nALTER ROLE app SET search_path TO app, public;',
      tags: ['search_path', 'schema', '搜索路径', '会话', 'postgresql']
    },
    {
      cmd: 'SELECT * FROM performance_schema.events_statements_summary_by_digest',
      title: '慢 SQL 汇总（MySQL）',
      cat: '常用片段',
      desc: '按 SQL 指纹聚合执行次数、总耗时、平均耗时和扫描行数，快速找出最值得优化的语句。需开启 performance_schema。',
      usage: 'SELECT ... FROM performance_schema.events_statements_summary_by_digest ORDER BY SUM_TIMER_WAIT DESC LIMIT 10;',
      example: 'SELECT DIGEST_TEXT,\n       COUNT_STAR AS exec_count,\n       ROUND(SUM_TIMER_WAIT/1e12, 2) AS total_sec,\n       ROUND(AVG_TIMER_WAIT/1e9, 2) AS avg_ms,\n       SUM_ROWS_EXAMINED AS rows_examined\nFROM performance_schema.events_statements_summary_by_digest\nORDER BY SUM_TIMER_WAIT DESC\nLIMIT 10;\n\n-- 清空统计\nTRUNCATE performance_schema.events_statements_summary_by_digest;',
      tags: ['慢查询', 'performance_schema', 'digest', '优化', 'mysql']
    },
    {
      cmd: 'SHOW VARIABLES LIKE "max_connections"',
      title: '查看最大连接数',
      cat: '常用片段',
      desc: '确认实例允许的最大连接数，并结合当前连接数判断是否接近上限。连接池上限应小于该值并留出运维余量。',
      usage: 'SHOW VARIABLES LIKE \'max_connections\';\nSHOW STATUS LIKE \'Threads_connected\';',
      example: 'SHOW VARIABLES LIKE \'max_connections\';\nSHOW STATUS LIKE \'Threads_connected\';\nSHOW STATUS LIKE \'Threads_running\';\nSHOW STATUS LIKE \'Max_used_connections\';\n\n-- 使用率\nSELECT @@max_connections AS max_conn,\n       (SELECT VARIABLE_VALUE FROM performance_schema.global_status\n        WHERE VARIABLE_NAME = \'Threads_connected\') AS current_conn;',
      tags: ['连接数', 'max_connections', 'Threads_connected', '容量', 'mysql']
    },
    {
      cmd: 'SELECT ... FROM information_schema.tables',
      title: '表大小排行（MySQL）',
      cat: '常用片段',
      desc: '从 information_schema 统计各表数据与索引占用，找出大表以评估归档、分区或加索引的成本。',
      usage: 'SELECT table_name, table_rows, data_length, index_length FROM information_schema.tables WHERE table_schema = <db> ORDER BY data_length DESC;',
      example: 'SELECT table_name,\n       table_rows,\n       ROUND(data_length/1024/1024, 2) AS data_mb,\n       ROUND(index_length/1024/1024, 2) AS index_mb,\n       ROUND((data_length+index_length)/1024/1024, 2) AS total_mb\nFROM information_schema.tables\nWHERE table_schema = DATABASE()\nORDER BY data_length + index_length DESC\nLIMIT 20;',
      tags: ['表大小', 'information_schema', '容量', '归档', 'mysql']
    },
    {
      cmd: 'SELECT pg_size_pretty(pg_total_relation_size(...))',
      title: '表大小（PostgreSQL）',
      cat: '常用片段',
      desc: '用 pg_total_relation_size 统计表加索引和 TOAST 的总大小，pg_size_pretty 转为可读单位。',
      usage: 'SELECT relname, pg_size_pretty(pg_total_relation_size(oid)) FROM pg_class ...;',
      example: 'SELECT relname,\n       pg_size_pretty(pg_total_relation_size(relid)) AS total,\n       pg_size_pretty(pg_relation_size(relid)) AS table_only,\n       pg_size_pretty(pg_indexes_size(relid)) AS indexes\nFROM pg_catalog.pg_statio_user_tables\nORDER BY pg_total_relation_size(relid) DESC\nLIMIT 20;\n\n-- 单表\nSELECT pg_size_pretty(pg_total_relation_size(\'public.orders\'));',
      tags: ['表大小', 'pg_total_relation_size', '索引大小', '容量', 'postgresql']
    },
    {
      cmd: 'SELECT * FROM sys.innodb_lock_waits',
      title: '锁等待（MySQL）',
      cat: '常用片段',
      desc: 'sys 库视图把阻塞方与等待方关联起来，直接给出 blocking_pid、等待 SQL 和锁类型，比手工查三张表快得多。',
      usage: 'SELECT * FROM sys.innodb_lock_waits\\G',
      example: 'SELECT waiting_pid, waiting_query, blocking_pid, blocking_query,\n       wait_age, locked_table, locked_index\nFROM sys.innodb_lock_waits\\G\n\n-- 查看当前事务\nSELECT trx_id, trx_state, trx_started, trx_mysql_thread_id, trx_query\nFROM information_schema.innodb_trx\nORDER BY trx_started;\n\n-- 终止阻塞会话\nKILL <blocking_pid>;',
      tags: ['锁等待', 'innodb_lock_waits', '阻塞', 'kill', 'mysql']
    },
    {
      cmd: 'SELECT pg_blocking_pids(...)',
      title: '锁阻塞链（PostgreSQL）',
      cat: '常用片段',
      desc: 'pg_blocking_pids 返回阻塞指定进程的 PID 数组，可快速定位锁等待源头，必要时用 pg_terminate_backend 断开。',
      usage: 'SELECT pid, pg_blocking_pids(pid) AS blocked_by, query FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;',
      example: 'SELECT pid,\n       pg_blocking_pids(pid) AS blocked_by,\n       now() - query_start AS wait_time,\n       state,\n       query\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0\nORDER BY wait_time DESC;\n\n-- 终止阻塞进程（谨慎）\nSELECT pg_terminate_backend(12345);',
      tags: ['锁', 'pg_blocking_pids', '阻塞', 'terminate', 'postgresql']
    },
    {
      cmd: 'SHOW REPLICA STATUS',
      title: '复制状态（MySQL）',
      cat: '常用片段',
      desc: '查看从库复制线程、延迟和错误。旧版本命令为 SHOW SLAVE STATUS；重点看 Slave_IO_Running、Slave_SQL_Running 和 Seconds_Behind_Master。',
      usage: 'SHOW REPLICA STATUS\\G\nSHOW SLAVE STATUS\\G',
      example: 'SHOW REPLICA STATUS\\G\n\n# 关注字段\n# Slave_IO_Running: Yes\n# Slave_SQL_Running: Yes\n# Seconds_Behind_Master: 0\n# Last_Error:\n\n-- 查看主库 binlog 位点\nSHOW MASTER STATUS;\n\n-- 8.0.22+ 术语\nSHOW REPLICA STATUS;',
      tags: ['复制', '主从', '延迟', 'replica status', 'mysql']
    },
    {
      cmd: 'KILL <id>',
      title: '终止会话',
      cat: '常用片段',
      desc: 'MySQL 用 KILL 连接 ID（KILL QUERY 只终止语句）；PostgreSQL 用 pg_terminate_backend / pg_cancel_backend。操作前确认不是关键任务。',
      usage: 'KILL [CONNECTION|QUERY] <id>;              -- MySQL\nSELECT pg_terminate_backend(<pid>);       -- PostgreSQL',
      example: '-- MySQL\nSHOW PROCESSLIST;\nKILL 12345;\nKILL QUERY 12345;\n\n-- PostgreSQL\nSELECT pid, state, query FROM pg_stat_activity WHERE state <> \'idle\';\nSELECT pg_cancel_backend(12345);\nSELECT pg_terminate_backend(12345);\n\n-- 批量终止空闲事务\nSELECT pg_terminate_backend(pid) FROM pg_stat_activity\nWHERE state = \'idle in transaction\' AND now() - state_change > interval \'10 minutes\';',
      tags: ['kill', '终止', '会话', 'pg_terminate_backend', '排查']
    },
    {
      cmd: 'INSERT ... ON CONFLICT DO UPDATE',
      title: 'PG UPSERT 写入或更新',
      cat: '查询',
      desc: 'PostgreSQL 的冲突处理语法：依据唯一约束冲突时执行 UPDATE，配合 EXCLUDED 引用待插入值。支持 WHERE 限制更新条件。',
      usage: 'INSERT INTO <t> (<cols>) VALUES (...) ON CONFLICT (<key>) DO UPDATE SET <col> = EXCLUDED.<col> [WHERE <cond>];',
      example: 'INSERT INTO users (email, name) VALUES (\'a@example.com\', \'Alice\')\nON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;\n\n-- 冲突时累加库存，并限制上限\nINSERT INTO stock (sku, qty) VALUES (\'A1\', 10)\nON CONFLICT (sku) DO UPDATE SET qty = stock.qty + EXCLUDED.qty\nWHERE stock.qty < 100;\n\n-- 冲突忽略\nINSERT INTO users (email) VALUES (\'a@example.com\') ON CONFLICT DO NOTHING;',
      tags: ['upsert', 'on conflict', 'excluded', 'postgresql', '幂等']
    },
    {
      cmd: 'INSERT/UPDATE/DELETE ... RETURNING',
      title: '返回受影响行',
      cat: '查询',
      desc: 'PostgreSQL 支持在写操作后直接返回受影响的行，省去再查一次。可返回自增 ID、默认值或整行。',
      usage: 'INSERT ... RETURNING <cols>;\nUPDATE ... RETURNING <cols>;\nDELETE ... RETURNING <cols>;',
      example: 'INSERT INTO users (email) VALUES (\'a@example.com\')\nRETURNING id, created_at;\n\nUPDATE users SET status = 0 WHERE id = 1\nRETURNING id, status;\n\nDELETE FROM sessions WHERE expires_at < now()\nRETURNING id;\n\n-- 返回整行\nINSERT INTO logs (msg) VALUES (\'hello\') RETURNING *;',
      tags: ['returning', '插入', '更新', '删除', 'postgresql']
    },
    {
      cmd: 'WITH <name> AS (...) SELECT',
      title: '公共表表达式 CTE',
      cat: '查询',
      desc: '用 WITH 把子查询命名后复用，提升可读性；WITH RECURSIVE 可做层级和树形遍历。CTE 不必然物化，优化器可内联。',
      usage: 'WITH <name> AS (<query>) SELECT ...;\nWITH RECURSIVE <name> AS (<anchor> UNION ALL <recursive>) SELECT ...;',
      example: 'WITH recent AS (\n  SELECT user_id, COUNT(*) AS cnt\n  FROM orders\n  WHERE created_at >= now() - interval \'7 days\'\n  GROUP BY user_id\n)\nSELECT u.email, r.cnt\nFROM recent r JOIN users u ON u.id = r.user_id\nWHERE r.cnt > 3;\n\n-- 递归遍历树\nWITH RECURSIVE tree AS (\n  SELECT id, parent_id, 1 AS depth FROM nodes WHERE parent_id IS NULL\n  UNION ALL\n  SELECT n.id, n.parent_id, t.depth + 1\n  FROM nodes n JOIN tree t ON n.parent_id = t.id\n)\nSELECT * FROM tree ORDER BY depth;',
      tags: ['with', 'cte', 'recursive', '公共表表达式', '层级']
    },
    {
      cmd: 'OVER (PARTITION BY ... ORDER BY ...)',
      title: '窗口函数',
      cat: '查询',
      desc: '在不折叠行的前提下做分组排名、累计和移动平均。常用 ROW_NUMBER、RANK、SUM/AVG OVER，配合 CTE 取每组 Top-N。',
      usage: '<func>() OVER ([PARTITION BY <cols>] [ORDER BY <cols>] [ROWS <frame>])',
      example: 'SELECT id, user_id, amount,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY amount DESC) AS rn,\n       SUM(amount) OVER (PARTITION BY user_id) AS user_total\nFROM orders;\n\n-- 每个用户金额最高的 3 笔\nWITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY amount DESC) AS rn\n  FROM orders\n)\nSELECT * FROM ranked WHERE rn <= 3;\n\n-- 移动平均\nSELECT id, AVG(amount) OVER (ORDER BY created_at ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)\nFROM orders;',
      tags: ['窗口函数', 'over', 'partition by', 'row_number', 'top n']
    },
    {
      cmd: 'CASE WHEN ... THEN ... ELSE ... END',
      title: '条件表达式',
      cat: '查询',
      desc: '在 SQL 中做分支判断，可用于分类打标、条件聚合和空值处理。注意逐条 WHEN 匹配，命中即返回。',
      usage: 'CASE WHEN <cond> THEN <value> [WHEN ...] [ELSE <value>] END',
      example: 'SELECT id, amount,\n       CASE\n         WHEN amount >= 1000 THEN \'high\'\n         WHEN amount >= 100 THEN \'mid\'\n         ELSE \'low\'\n       END AS bucket\nFROM orders;\n\n-- 条件聚合，一条 SQL 统计多个口径\nSELECT SUM(CASE WHEN status = \'paid\' THEN amount ELSE 0 END) AS paid_amount,\n       COUNT(CASE WHEN status = \'refund\' THEN 1 END) AS refund_cnt\nFROM orders;\n\n-- 空值兜底\nSELECT COALESCE(name, \'匿名\') AS name FROM users;',
      tags: ['case when', '条件', '分类', '聚合', 'coalesce']
    },
    {
      cmd: 'UNION / UNION ALL',
      title: '合并结果集',
      cat: '查询',
      desc: 'UNION 合并并去重，UNION ALL 保留重复且更快。各查询列数和类型需一致，列名取第一个查询。',
      usage: '<query1> UNION [ALL] <query2> [UNION [ALL] <query3> ...]',
      example: 'SELECT id, email FROM users WHERE status = 1\nUNION\nSELECT id, email FROM users_archive WHERE status = 1;\n\n-- 保留重复，性能更好\nSELECT id FROM orders_2023\nUNION ALL\nSELECT id FROM orders_2024;\n\n-- 各段单独排序需加括号\n(SELECT id FROM a ORDER BY id LIMIT 10)\nUNION ALL\n(SELECT id FROM b ORDER BY id LIMIT 10);',
      tags: ['union', 'union all', '合并', '去重', '结果集']
    },
    {
      cmd: 'SELECT ... (SELECT ...) / FROM (SELECT ...)',
      title: '子查询与派生表',
      cat: '查询',
      desc: '子查询可出现在 SELECT、WHERE、FROM 中：标量子查询返回单值，派生表把子查询当临时表。深层嵌套常可改写为 JOIN。',
      usage: 'SELECT (SELECT ...) FROM <t>;\nSELECT ... FROM (<subquery>) <alias> ...;\nSELECT ... WHERE <col> IN (SELECT ...);',
      example: '-- 标量子查询\nSELECT id, amount,\n       (SELECT AVG(amount) FROM orders) AS avg_amount\nFROM orders\nWHERE amount > (SELECT AVG(amount) FROM orders);\n\n-- 派生表\nSELECT t.user_id, t.cnt\nFROM (SELECT user_id, COUNT(*) AS cnt FROM orders GROUP BY user_id) t\nWHERE t.cnt > 10;\n\n-- IN 子查询\nSELECT * FROM users WHERE id IN (SELECT user_id FROM orders);',
      tags: ['子查询', '派生表', 'subquery', '嵌套', 'join']
    },
    {
      cmd: 'EXISTS / IN (子查询)',
      title: '存在性与集合判断',
      cat: '查询',
      desc: 'EXISTS 只判断子查询是否有行，通常比 IN 更适合大子查询；NOT EXISTS 常用于找“没有关联记录”的数据。',
      usage: 'WHERE EXISTS (SELECT 1 FROM <t> WHERE <correlated>)\nWHERE <col> [NOT] IN (SELECT <col> FROM <t>)',
      example: '-- 有订单的用户\nSELECT u.* FROM users u\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);\n\n-- 没有订单的用户\nSELECT u.* FROM users u\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);\n\n-- 常量列表\nSELECT * FROM users WHERE status IN (1, 2, 3);\n\n-- 注意 NOT IN 遇到 NULL 会整体不成立\nSELECT * FROM users WHERE id NOT IN (SELECT user_id FROM orders WHERE user_id IS NOT NULL);',
      tags: ['exists', 'in', 'not exists', '子查询', '集合']
    },
    {
      cmd: 'JSONB: -> / ->> / @>',
      title: 'JSONB 查询',
      cat: '查询',
      desc: 'PostgreSQL JSONB 用 -> 取 JSON 值、->> 取文本、#> / #>> 取嵌套路径，@> 判断包含。大表可建 GIN 索引加速。',
      usage: '<col> -> \'key\' | ->> \'key\'\n<col> #> \'{a,b}\' | #>> \'{a,b}\'\n<col> @> \'{"k":"v"}\'::jsonb',
      example: 'SELECT data -> \'name\' AS name_json,\n       data ->> \'name\' AS name_text\nFROM events;\n\n-- 包含判断\nSELECT * FROM events WHERE data @> \'{"type":"click"}\'::jsonb;\n\n-- 嵌套路径\nSELECT data #>> \'{user,id}\' FROM events;\n\n-- 建 GIN 索引\nCREATE INDEX idx_events_data ON events USING gin (data);\n\n-- 键是否存在\nSELECT * FROM events WHERE data ? \'type\';',
      tags: ['jsonb', 'json', 'postgresql', 'gin', '@>', '嵌套']
    },
    {
      cmd: 'SHOW DATABASES',
      title: '列出数据库（MySQL）',
      cat: '数据库与表',
      desc: '列出当前实例中的数据库，可用 LIKE 过滤。只能看到有权限的库；PostgreSQL 对应 \\l 或查 pg_database。',
      usage: 'SHOW DATABASES [LIKE \'<pattern>\'];\nSHOW SCHEMAS;',
      example: 'SHOW DATABASES;\n\n# 过滤\nSHOW DATABASES LIKE \'shop%\';\n\n-- PostgreSQL 等价\nSELECT datname FROM pg_database ORDER BY datname;\n\n-- 当前库\nSELECT DATABASE();',
      tags: ['show databases', '数据库列表', 'mysql', 'like', 'schema']
    },
    {
      cmd: 'CREATE SCHEMA',
      title: '创建 schema',
      cat: '数据库与表',
      desc: 'PostgreSQL 用 schema 做命名空间，可指定所有者；MySQL 中 schema 与 database 等价。多租户常按 schema 隔离。',
      usage: 'CREATE SCHEMA [IF NOT EXISTS] <name> [AUTHORIZATION <owner>];',
      example: 'CREATE SCHEMA app;\n\n-- 指定所有者\nCREATE SCHEMA app AUTHORIZATION app;\n\n-- 不存在才建\nCREATE SCHEMA IF NOT EXISTS app;\n\n-- MySQL 中等同建库\nCREATE SCHEMA IF NOT EXISTS shop;\n\n-- PostgreSQL 查看\n\\dn',
      tags: ['create schema', 'schema', '命名空间', '多租户', 'owner']
    },
    {
      cmd: 'DROP SCHEMA',
      title: '删除 schema',
      cat: '数据库与表',
      desc: '删除 schema；非空 schema 需加 CASCADE 才能连同其中对象一起删除，操作不可恢复，执行前确认备份。',
      usage: 'DROP SCHEMA [IF EXISTS] <name> [CASCADE|RESTRICT];',
      example: 'DROP SCHEMA app;\n\n-- 级联删除其中所有对象（危险）\nDROP SCHEMA app CASCADE;\n\n-- 不存在不报错\nDROP SCHEMA IF EXISTS app CASCADE;\n\n-- 先确认对象清单\nSELECT table_schema, table_name FROM information_schema.tables WHERE table_schema = \'app\';',
      tags: ['drop schema', '删除', 'cascade', '危险', 'schema']
    },
    {
      cmd: 'CREATE VIEW',
      title: '创建视图',
      cat: '数据库与表',
      desc: '把查询保存为虚拟表，简化复杂查询并控制列级暴露。MySQL 不支持 CREATE OR REPLACE VIEW 的替换写法。',
      usage: 'CREATE [OR REPLACE] VIEW <view> AS <query>;',
      example: 'CREATE VIEW v_active_users AS\nSELECT id, email FROM users WHERE status = 1;\n\n-- PostgreSQL 可替换\nCREATE OR REPLACE VIEW v_active_users AS\nSELECT id, email, created_at FROM users WHERE status = 1;\n\n-- MySQL 先删后建\nDROP VIEW IF EXISTS v_active_users;\nCREATE VIEW v_active_users AS SELECT id, email FROM users WHERE status = 1;\n\nSELECT * FROM v_active_users LIMIT 10;',
      tags: ['create view', '视图', '虚拟表', '权限', 'postgresql']
    },
    {
      cmd: 'DROP VIEW',
      title: '删除视图',
      cat: '数据库与表',
      desc: '删除视图定义，不影响底层表数据。PostgreSQL 需 CASCADE 才能删除被其他对象依赖的视图。',
      usage: 'DROP VIEW [IF EXISTS] <view> [, ...] [CASCADE|RESTRICT];',
      example: 'DROP VIEW v_active_users;\n\n-- 不存在不报错\nDROP VIEW IF EXISTS v_active_users;\n\n-- 一次删多个\nDROP VIEW IF EXISTS v_a, v_b;\n\n-- PostgreSQL 级联\nDROP VIEW v_active_users CASCADE;\n\n-- 查看视图定义\nSHOW CREATE VIEW v_active_users;  -- MySQL\n\\d+ v_active_users                -- PostgreSQL',
      tags: ['drop view', '删除视图', 'cascade', '定义', '视图']
    },
    {
      cmd: 'ALTER TABLE <table> MODIFY / CHANGE COLUMN',
      title: '修改列定义（MySQL）',
      cat: '数据库与表',
      desc: 'MySQL 用 MODIFY 改类型和属性，用 CHANGE 同时改列名。大表变更可能锁表，8.0 可结合 ALGORITHM 控制。',
      usage: 'ALTER TABLE <table> MODIFY COLUMN <col> <type> [attrs];\nALTER TABLE <table> CHANGE COLUMN <old> <new> <type> [attrs];',
      example: '-- 只改类型与属性\nALTER TABLE users MODIFY COLUMN phone VARCHAR(64) NOT NULL DEFAULT \'\';\n\n-- 同时改名\nALTER TABLE users CHANGE COLUMN phone mobile VARCHAR(64) NOT NULL;\n\n-- 在线变更，减少锁表\nALTER TABLE users MODIFY COLUMN phone VARCHAR(64), ALGORITHM=INPLACE, LOCK=NONE;\n\nSHOW CREATE TABLE users\\G',
      tags: ['alter table', 'modify', 'change', '列', 'mysql']
    },
    {
      cmd: 'ALTER TABLE <table> RENAME COLUMN',
      title: '重命名列',
      cat: '数据库与表',
      desc: '标准写法 RENAME COLUMN 适用于 PostgreSQL 和 MySQL 8+。MySQL 5.7 需用 CHANGE 重新声明完整列定义。',
      usage: 'ALTER TABLE <table> RENAME COLUMN <old> TO <new>;',
      example: '-- PostgreSQL / MySQL 8+\nALTER TABLE users RENAME COLUMN phone TO mobile;\n\n-- MySQL 5.7 写法\nALTER TABLE users CHANGE phone mobile VARCHAR(64);\n\n-- 重命名表\nALTER TABLE users RENAME TO users_old;\n\n-- PostgreSQL 查看结果\n\\d users',
      tags: ['rename column', '重命名列', 'alter table', 'mysql', 'postgresql']
    },
    {
      cmd: 'CREATE ROLE',
      title: '创建角色',
      cat: '用户与权限',
      desc: 'PostgreSQL 中角色可登录也可作为权限组；MySQL 8 也支持角色。常见做法是建只读组角色再授予具体用户。',
      usage: 'CREATE ROLE <name> [LOGIN] [PASSWORD \'<password>\'] [NOSUPERUSER];',
      example: '-- PostgreSQL 组角色（不可登录）\nCREATE ROLE readonly;\n\n-- 可登录用户\nCREATE ROLE app LOGIN PASSWORD \'Str0ngPass!\';\nGRANT readonly TO app;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly;\n\n-- MySQL 8 角色\nCREATE ROLE \'readonly\'@\'%\';\nGRANT SELECT ON shop.* TO \'readonly\'@\'%\';\nGRANT \'readonly\'@\'%\' TO \'app\'@\'%\';',
      tags: ['create role', '角色', '权限组', 'postgresql', 'mysql']
    },
    {
      cmd: 'DROP USER',
      title: '删除用户',
      cat: '用户与权限',
      desc: '删除用户账号，不影响其创建的对象。PostgreSQL 删除角色前需先转移或回收对象所有权，否则会报依赖错误。',
      usage: 'DROP USER [IF EXISTS] <user> [, ...];\nDROP ROLE [IF EXISTS] <role>;',
      example: 'DROP USER \'app\'@\'%\';\n\n-- 不存在不报错\nDROP USER IF EXISTS \'app\'@\'%\';\n\n-- PostgreSQL\nDROP ROLE IF EXISTS app;\n\n-- 先处理依赖\nREASSIGN OWNED BY app TO postgres;\nDROP OWNED BY app;\nDROP ROLE app;',
      tags: ['drop user', 'drop role', '删除用户', '依赖', 'postgresql']
    },
    {
      cmd: 'SET PASSWORD',
      title: '设置密码',
      cat: '用户与权限',
      desc: '修改指定账户密码。MySQL 用 SET PASSWORD 或 ALTER USER；PostgreSQL 用 ALTER ROLE ... WITH PASSWORD。',
      usage: 'SET PASSWORD FOR <user> = \'<newpass>\';        -- MySQL\nALTER ROLE <user> WITH PASSWORD \'<newpass>\'; -- PostgreSQL',
      example: '-- MySQL\nSET PASSWORD FOR \'app\'@\'%\' = \'NewStr0ng!\';\n\n-- 修改当前用户\nALTER USER USER() IDENTIFIED BY \'NewStr0ng!\';\n\n-- PostgreSQL\nALTER ROLE app WITH PASSWORD \'NewStr0ng!\';\n\n-- 验证登录\nSELECT current_user;',
      tags: ['set password', '密码', 'alter user', 'alter role', 'mysql']
    },
    {
      cmd: 'SHOW GRANTS',
      title: '查看当前权限',
      cat: '用户与权限',
      desc: '不带 FOR 时显示当前登录账户的授权；MySQL 8 还会显示已授予的角色。排查权限来源时先看这里。',
      usage: 'SHOW GRANTS;\nSHOW GRANTS FOR <user>;',
      example: 'SHOW GRANTS;\n\n-- 指定账户\nSHOW GRANTS FOR \'app\'@\'%\';\n\n-- 当前账户\nSELECT CURRENT_USER(), USER();\n\n-- 已授予的角色（MySQL 8）\nSHOW GRANTS FOR \'app\'@\'%\' USING \'readonly\'@\'%\';',
      tags: ['show grants', '当前权限', '角色', 'mysql', '排查']
    },
    {
      cmd: 'GRANT ALL PRIVILEGES',
      title: '授予全部权限',
      cat: '用户与权限',
      desc: '把库级或全局全部权限授予用户，权限过大仅建议运维账户使用。生产应用应按读写最小集授权。',
      usage: 'GRANT ALL PRIVILEGES ON <db>.* TO <user> [WITH GRANT OPTION];\nGRANT ALL PRIVILEGES ON *.* TO <user>;',
      example: '-- 单库全部权限\nGRANT ALL PRIVILEGES ON shop.* TO \'app\'@\'%\';\nFLUSH PRIVILEGES;\n\n-- 全局全部权限（危险）\nGRANT ALL PRIVILEGES ON *.* TO \'admin\'@\'%\' WITH GRANT OPTION;\n\n-- 复核\nSHOW GRANTS FOR \'app\'@\'%\';',
      tags: ['grant all', '全部权限', 'with grant option', 'mysql', '最小权限']
    },
    {
      cmd: 'REVOKE ALL',
      title: '回收全部权限',
      cat: '用户与权限',
      desc: '撤销账户的全部权限和授权能力，常用于离职或降权。回收后务必用 SHOW GRANTS 复核，并清理残留角色。',
      usage: 'REVOKE ALL PRIVILEGES, GRANT OPTION FROM <user>;\nREVOKE ALL ON <object> FROM <user>;',
      example: '-- MySQL\nREVOKE ALL PRIVILEGES, GRANT OPTION FROM \'app\'@\'%\';\nFLUSH PRIVILEGES;\nSHOW GRANTS FOR \'app\'@\'%\';\n\n-- PostgreSQL\nREVOKE ALL ON DATABASE shop FROM app;\nREVOKE ALL ON SCHEMA public FROM app;\nREVOKE ALL ON ALL TABLES IN SCHEMA public FROM app;',
      tags: ['revoke all', '回收权限', '降权', 'grant option', '复核']
    },
    {
      cmd: 'pg_dumpall',
      title: '备份整个 PG 实例',
      cat: '备份恢复',
      desc: '导出实例内所有数据库以及全局对象（角色、表空间），输出纯 SQL。适合整机迁移，大实例可配合 gzip。',
      usage: 'pg_dumpall -h <host> -p <port> -U <user> [-f <file>]',
      example: 'pg_dumpall -h 127.0.0.1 -p 5432 -U postgres -f all.sql\n\n# 只导角色和表空间\npg_dumpall -h 127.0.0.1 -U postgres --roles-only -f roles.sql\npg_dumpall -h 127.0.0.1 -U postgres --tablespaces-only -f ts.sql\n\n# 压缩\npg_dumpall -h 127.0.0.1 -U postgres | gzip > all.sql.gz',
      tags: ['pg_dumpall', '全实例', '角色', '表空间', '迁移']
    },
    {
      cmd: 'pg_basebackup',
      title: 'PG 物理基础备份',
      cat: '备份恢复',
      desc: '通过复制协议做物理全量备份，是搭建从库和 PITR 的基础。-Fp 输出普通文件，-Xs 流式传 WAL，-R 自动写恢复配置。',
      usage: 'pg_basebackup -h <host> -U <repluser> -D <dir> [-Fp|-Ft] [-Xs] [-P] [-R]',
      example: 'pg_basebackup -h 127.0.0.1 -U replicator -D /backup/base -Fp -Xs -P -R\n\n# -Fp 普通文件，-Ft 打包 tar\n# -Xs 同时流式备份 WAL，-R 生成 standby 配置\n\nls -lh /backup/base\n\n# 用于 PITR 时还要保留 WAL 归档',
      tags: ['pg_basebackup', '物理备份', 'wal', '从库', 'pitr']
    },
    {
      cmd: 'mysqldump --routines --triggers --single-transaction',
      title: '含过程触发器备份',
      cat: '备份恢复',
      desc: '默认 mysqldump 不导出存储过程和触发器，显式加 --routines --triggers --events 才能完整备份业务逻辑。',
      usage: 'mysqldump -u <user> -p --single-transaction --routines --triggers --events <db> > <file>.sql',
      example: 'mysqldump -u root -p --single-transaction \\\n  --routines --triggers --events shop > shop_full.sql\n\n# 确认对象已导出\ngrep -c "CREATE.*PROCEDURE\\|CREATE.*TRIGGER" shop_full.sql\n\n# 只导结构\nmysqldump -u root -p --no-data --routines --triggers shop > shop_schema.sql',
      tags: ['mysqldump', 'routines', 'triggers', 'events', '备份']
    },
    {
      cmd: 'mysqlimport',
      title: '命令行批量导入',
      cat: '备份恢复',
      desc: 'mysqlimport 是 LOAD DATA 的命令行封装，文件名默认作为表名，适合批量导入 CSV/TSV。比逐条 INSERT 快很多。',
      usage: 'mysqlimport -u <user> -p [--local] --fields-terminated-by=\',\' <db> <file> ...',
      example: 'mysqlimport -u root -p --local shop /tmp/users.csv\n\n# 文件名即表名，指定分隔符\nmysqlimport -u root -p --local --fields-terminated-by=\',\' \\\n  --lines-terminated-by=\'\\n\' shop /tmp/orders.csv\n\n# SQL 等价写法\nLOAD DATA LOCAL INFILE \'/tmp/users.csv\' INTO TABLE users\nFIELDS TERMINATED BY \',\' LINES TERMINATED BY \'\\n\' IGNORE 1 LINES;',
      tags: ['mysqlimport', '导入', 'csv', 'load data', '批量']
    },
    {
      cmd: 'pg_dump -Fd -j <n> -f <dir>',
      title: 'PG 并行目录备份',
      cat: '备份恢复',
      desc: '目录格式 -Fd 支持 -j 多进程并行导出，大库备份明显更快，也支持 pg_restore 并行恢复。必须配合 -f 指定目录。',
      usage: 'pg_dump -h <host> -U <user> -d <db> -Fd -j <n> -f <dir>',
      example: 'pg_dump -h 127.0.0.1 -U app -d shop -Fd -j 4 -f /backup/shop_dir\n\n# 并行恢复\npg_restore -h 127.0.0.1 -U app -d shop_restore -j 4 /backup/shop_dir\n\n# 目录内是分片文件\nls /backup/shop_dir | head\n\n# 并行度不宜超过 CPU 与磁盘承受能力',
      tags: ['pg_dump', 'fd', '并行', '目录格式', 'pg_restore']
    },
    {
      cmd: 'SHOW SLAVE STATUS',
      title: '复制状态（旧命令）',
      cat: '性能诊断',
      desc: '旧版本 MySQL 查看从库复制状态的命令，8.0.22 起更名 SHOW REPLICA STATUS。重点看 IO/SQL 线程与延迟。',
      usage: 'SHOW SLAVE STATUS\\G',
      example: 'SHOW SLAVE STATUS\\G\n\n# 关键字段\n# Slave_IO_Running: Yes\n# Slave_SQL_Running: Yes\n# Seconds_Behind_Master: 0\n# Last_IO_Error:\n# Last_SQL_Error:\n\n-- 8.0.22+ 推荐\nSHOW REPLICA STATUS\\G',
      tags: ['show slave status', '复制', '从库', '延迟', 'mysql']
    },
    {
      cmd: 'SHOW REPLICA STATUS\\G',
      title: '复制状态（新命令）',
      cat: '性能诊断',
      desc: 'MySQL 8.0.22+ 的复制状态命令，输出字段改为 Replica_* 与 Source_*。用于确认线程是否正常及延迟大小。',
      usage: 'SHOW REPLICA STATUS\\G',
      example: 'SHOW REPLICA STATUS\\G\n\n# 关注\n# Replica_IO_Running: Yes\n# Replica_SQL_Running: Yes\n# Seconds_Behind_Source: 0\n# Replica_SQL_Running_State: Slave has read all relay log\n\n-- 主库位点\nSHOW MASTER STATUS;\n\n-- 复制过滤配置\nSHOW VARIABLES LIKE \'replicate%\';',
      tags: ['show replica status', '复制', '延迟', 'mysql', '排查']
    },
    {
      cmd: 'EXPLAIN FORMAT=JSON <query>',
      title: 'JSON 格式执行计划',
      cat: '性能诊断',
      desc: '输出结构化执行计划，包含每一步的访问类型、候选索引、预估行数与成本。比表格形式更适合定位索引选择问题。',
      usage: 'EXPLAIN FORMAT=JSON <query>\\G',
      example: 'EXPLAIN FORMAT=JSON\nSELECT * FROM orders WHERE user_id = 10 ORDER BY created_at DESC LIMIT 20\\G\n\n# 关注 query_block、access_type、key、rows_examined_per_scan、cost_info\n\n-- 8.0.18+ 看实际执行\nEXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 10;\n\n-- 对比不同索引\nEXPLAIN FORMAT=JSON SELECT * FROM orders FORCE INDEX (idx_user_created) WHERE user_id = 10;',
      tags: ['explain', 'json', '执行计划', '索引', '成本']
    },
    {
      cmd: 'SHOW PROFILE',
      title: '语句阶段耗时',
      cat: '性能诊断',
      desc: '开启 profiling 后查看单条语句在各阶段（解析、锁、发送数据等）的耗时。已被 performance_schema 取代，适合临时排查。',
      usage: 'SET profiling = 1;\n<query>;\nSHOW PROFILES;\nSHOW PROFILE [CPU|BLOCK IO|ALL] FOR QUERY <n>;',
      example: 'SET profiling = 1;\nSELECT * FROM orders WHERE user_id = 10;\nSHOW PROFILES;\nSHOW PROFILE FOR QUERY 1;\n\n-- 按 CPU 和块 IO 排序\nSHOW PROFILE CPU, BLOCK IO FOR QUERY 1;\n\nSET profiling = 0;',
      tags: ['show profile', 'profiling', '阶段耗时', 'mysql', '排查']
    },
    {
      cmd: 'SELECT ... FROM pg_stat_statements',
      title: 'SQL 聚合统计（PG）',
      cat: '性能诊断',
      desc: '按查询指纹聚合调用次数、总耗时、平均耗时和扫描行数，是 PostgreSQL 找慢 SQL 的核心扩展。需先 CREATE EXTENSION。',
      usage: 'SELECT ... FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT <n>;',
      example: 'CREATE EXTENSION IF NOT EXISTS pg_stat_statements;\n\nSELECT queryid, calls,\n       ROUND(total_exec_time::numeric, 2) AS total_ms,\n       ROUND(mean_exec_time::numeric, 2) AS mean_ms,\n       rows\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 10;\n\n-- 重置统计\nSELECT pg_stat_statements_reset();',
      tags: ['pg_stat_statements', '慢sql', '聚合', 'postgresql', '扩展']
    },
    {
      cmd: 'SELECT ... FROM pg_stat_user_tables',
      title: '表访问统计（PG）',
      cat: '性能诊断',
      desc: '查看用户表的顺序扫描、索引扫描、活跃/死元组和最近 vacuum/analyze 时间。顺序扫描异常高往往意味着缺索引或统计过期。',
      usage: 'SELECT ... FROM pg_stat_user_tables [ORDER BY <col> DESC];',
      example: 'SELECT relname, seq_scan, idx_scan, n_live_tup, n_dead_tup,\n       last_vacuum, last_analyze\nFROM pg_stat_user_tables\nORDER BY seq_scan DESC\nLIMIT 20;\n\n-- 死元组多的表\nSELECT relname, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC LIMIT 10;\n\n-- 索引使用率\nSELECT relname, idx_scan FROM pg_stat_user_tables WHERE n_live_tup > 1000 ORDER BY idx_scan ASC;',
      tags: ['pg_stat_user_tables', '顺序扫描', '死元组', 'postgresql', 'vacuum']
    },
    {
      cmd: 'SELECT ... FROM pg_locks WHERE NOT granted',
      title: '锁等待查询（PG）',
      cat: '性能诊断',
      desc: '只查未授予的锁即可定位等待方，再关联 pg_stat_activity 看 SQL，并用 pg_blocking_pids 找出阻塞源头。',
      usage: 'SELECT ... FROM pg_locks WHERE NOT granted;',
      example: 'SELECT l.pid, l.locktype, l.relation::regclass, l.mode,\n       a.state, a.query\nFROM pg_locks l\nJOIN pg_stat_activity a ON a.pid = l.pid\nWHERE NOT l.granted;\n\n-- 阻塞链\nSELECT pid,\n       pg_blocking_pids(pid) AS blocked_by,\n       now() - query_start AS wait_time,\n       query\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0\nORDER BY wait_time DESC;',
      tags: ['pg_locks', '锁等待', '阻塞', 'granted', 'postgresql']
    },
    {
      cmd: 'INSERT IGNORE',
      title: '忽略冲突插入（MySQL）',
      cat: 'MySQL 专用',
      desc: 'INSERT IGNORE 把重复键等错误降级为警告并跳过该行，可能静默丢数据。更可控的做法是 ON DUPLICATE KEY UPDATE。',
      usage: 'INSERT IGNORE INTO <table> (<cols>) VALUES (...);',
      example: 'INSERT IGNORE INTO users (id, email) VALUES (1, \'a@example.com\');\n\n-- 查看被忽略的原因\nSHOW WARNINGS;\n\n-- 更可控：冲突时更新\nINSERT INTO users (id, email) VALUES (1, \'a@example.com\')\nON DUPLICATE KEY UPDATE email = VALUES(email);\n\n-- 统计影响行数（0 表示被忽略）\nSELECT ROW_COUNT();',
      tags: ['insert ignore', '忽略', '重复键', 'mysql', 'warning']
    },
    {
      cmd: 'REPLACE INTO',
      title: '替换写入（MySQL）',
      cat: 'MySQL 专用',
      desc: 'REPLACE INTO 先删除冲突行再插入，会触发 DELETE 级联并可能改变自增 ID，业务上通常不如 UPSERT 安全。',
      usage: 'REPLACE INTO <table> (<cols>) VALUES (...);',
      example: 'REPLACE INTO users (id, email) VALUES (1, \'b@example.com\');\n\n-- 等价于 DELETE + INSERT，注意副作用\n-- 未提供的列会恢复默认值\n\n-- 更安全\nINSERT INTO users (id, email) VALUES (1, \'b@example.com\')\nON DUPLICATE KEY UPDATE email = VALUES(email);\n\nSELECT * FROM users WHERE id = 1;',
      tags: ['replace into', '替换', '删除插入', '自增', 'mysql']
    },
    {
      cmd: 'OPTIMIZE TABLE',
      title: '整理表空间（MySQL）',
      cat: 'MySQL 专用',
      desc: '重建表并回收删除标记造成的碎片，InnoDB 会重建表且需要额外磁盘空间。低频执行，避免高峰期操作大表。',
      usage: 'OPTIMIZE TABLE <table> [, ...];',
      example: 'OPTIMIZE TABLE orders;\n\n-- 整理多张表\nOPTIMIZE TABLE orders, users;\n\n-- 先看碎片大小\nSELECT table_name, data_free,\n       ROUND(data_free/1024/1024, 2) AS free_mb\nFROM information_schema.tables\nWHERE table_schema = DATABASE() AND data_free > 0\nORDER BY data_free DESC;\n\n-- 大表可考虑 ALTER TABLE ... FORCE 或在线工具',
      tags: ['optimize table', '碎片', '整理', 'innodb', 'mysql']
    },
    {
      cmd: 'REPAIR TABLE',
      title: '修复表（MySQL）',
      cat: 'MySQL 专用',
      desc: '修复损坏的表，主要针对 MyISAM；InnoDB 多数损坏需靠备份恢复或 innodb_force_recovery。先用 CHECK TABLE 诊断。',
      usage: 'REPAIR TABLE <table> [QUICK|EXTENDED];\nCHECK TABLE <table>;',
      example: 'CHECK TABLE orders;\n\nREPAIR TABLE orders;\n\n-- 快速修复\nREPAIR TABLE orders QUICK;\n\n-- 查看表的存储引擎\nSHOW TABLE STATUS LIKE \'orders\'\\G\n\n-- InnoDB 损坏优先从备份恢复，不要随意用 REPAIR',
      tags: ['repair table', '修复', 'check table', 'myisam', 'mysql']
    },
    {
      cmd: 'SHOW TABLE STATUS',
      title: '查看表状态',
      cat: 'MySQL 专用',
      desc: '显示表的引擎、行数估算、数据/索引大小、碎片空间和自增值。快速评估容量与碎片情况，行数只是估算值。',
      usage: 'SHOW TABLE STATUS [FROM <db>] [LIKE \'<pattern>\']\\G',
      example: 'SHOW TABLE STATUS LIKE \'orders\'\\G\n\n# 关注 Engine、Rows、Data_length、Index_length、Data_free、Auto_increment\n\n-- 整个库\nSHOW TABLE STATUS FROM shop;\n\n-- 按碎片排序\nSELECT table_name, data_free FROM information_schema.tables\nWHERE table_schema = DATABASE() ORDER BY data_free DESC LIMIT 10;',
      tags: ['show table status', '表状态', '碎片', '自增', 'mysql']
    },
    {
      cmd: 'SHOW CREATE DATABASE',
      title: '查看建库语句',
      cat: 'MySQL 专用',
      desc: '输出数据库的创建语句，包含字符集和排序规则，复制库配置或排查编码差异时使用。',
      usage: 'SHOW CREATE DATABASE <dbname>\\G',
      example: 'SHOW CREATE DATABASE shop\\G\n\n# 输出示例\n# CREATE DATABASE `shop` /*!40100 DEFAULT CHARACTER SET utf8mb4 */\n\n-- 复制库配置\nCREATE DATABASE shop_new CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;\n\nSHOW CREATE TABLE shop.users\\G',
      tags: ['show create database', '建库语句', '字符集', '排序规则', 'mysql']
    },
    {
      cmd: 'SELECT * FROM generate_series(...)',
      title: '生成序列（PG）',
      cat: 'PostgreSQL 专用',
      desc: '生成数字或时间序列，常用于补全报表缺失日期、造测试数据和展开区间。可配合 LEFT JOIN 统计每日零值。',
      usage: 'SELECT * FROM generate_series(<start>, <stop> [, <step>]);\ngenerate_series(<start_ts>, <stop_ts>, interval \'<step>\')',
      example: 'SELECT * FROM generate_series(1, 5);\n\n-- 日期序列\nSELECT d::date\nFROM generate_series(\'2024-01-01\'::date, \'2024-01-31\'::date, interval \'1 day\') AS d;\n\n-- 补齐缺失日期做日报\nSELECT d::date AS day, COUNT(o.id) AS orders\nFROM generate_series(\'2024-01-01\'::date, \'2024-01-31\'::date, interval \'1 day\') d\nLEFT JOIN orders o ON o.created_at::date = d::date\nGROUP BY d ORDER BY d;',
      tags: ['generate_series', '序列', '日期', '报表', 'postgresql']
    },
    {
      cmd: 'LEFT JOIN LATERAL (...)',
      title: '横向连接（PG）',
      cat: 'PostgreSQL 专用',
      desc: 'LATERAL 允许右侧子查询引用左侧当前行，相当于每行执行一次子查询，非常适合取每组最新一条或 Top-N。',
      usage: 'SELECT ... FROM <a> [LEFT] JOIN LATERAL (<subquery referencing a>) <alias> ON true;',
      example: 'SELECT u.id, u.email, o.id AS last_order\nFROM users u\nLEFT JOIN LATERAL (\n  SELECT id FROM orders\n  WHERE user_id = u.id\n  ORDER BY created_at DESC\n  LIMIT 1\n) o ON true;\n\n-- 每个用户最近 3 笔订单\nSELECT u.id, o.id, o.amount\nFROM users u\nLEFT JOIN LATERAL (\n  SELECT id, amount FROM orders\n  WHERE user_id = u.id ORDER BY created_at DESC LIMIT 3\n) o ON true;',
      tags: ['lateral', 'join', 'top n', '每组最新', 'postgresql']
    },
    {
      cmd: 'REINDEX',
      title: '重建索引（PG）',
      cat: 'PostgreSQL 专用',
      desc: '重建索引以消除膨胀或修复损坏。CONCURRENTLY 在线重建不阻塞写入，但耗时更长且不能在事务中执行。',
      usage: 'REINDEX [ (VERBOSE) ] { INDEX | TABLE | SCHEMA | DATABASE } <name> [CONCURRENTLY];',
      example: 'REINDEX INDEX idx_orders_user;\n\n-- 整表索引\nREINDEX TABLE orders;\n\n-- 在线重建\nREINDEX INDEX CONCURRENTLY idx_orders_user;\n\n-- 查看索引大小与膨胀\nSELECT indexrelname,\n       pg_size_pretty(pg_relation_size(indexrelid)) AS size\nFROM pg_stat_user_indexes\nORDER BY pg_relation_size(indexrelid) DESC;',
      tags: ['reindex', '重建索引', 'concurrently', '膨胀', 'postgresql']
    },
    {
      cmd: 'VACUUM FULL <table>',
      title: '彻底回收空间（PG）',
      cat: 'PostgreSQL 专用',
      desc: 'VACUUM FULL 重写整表并归还磁盘空间，期间持有 ACCESS EXCLUSIVE 锁，读写都会阻塞。大表优先用 pg_repack。',
      usage: 'VACUUM FULL [VERBOSE] <table>;',
      example: 'VACUUM FULL orders;\n\n-- 会重写表并长时间锁表，务必选低峰执行\n\n-- 前后对比大小\nSELECT pg_size_pretty(pg_total_relation_size(\'public.orders\'));\n\n-- 在线替代方案\n-- pg_repack -h 127.0.0.1 -U postgres -d shop -t public.orders',
      tags: ['vacuum full', '回收空间', '锁表', 'pg_repack', 'postgresql']
    },
    {
      cmd: 'ANALYZE VERBOSE <table>',
      title: '详细统计信息（PG）',
      cat: 'PostgreSQL 专用',
      desc: 'ANALYZE VERBOSE 更新统计信息并输出进度与采样细节。统计过期会导致行数估算偏差，进而选错执行计划。',
      usage: 'ANALYZE VERBOSE <table>;',
      example: 'ANALYZE VERBOSE orders;\n\n-- 查看列统计\nSELECT attname, n_distinct, most_common_vals\nFROM pg_stats\nWHERE tablename = \'orders\';\n\n-- 提高大表采样率\nALTER TABLE orders ALTER COLUMN user_id SET STATISTICS 1000;\nANALYZE orders;',
      tags: ['analyze verbose', '统计信息', '采样', '执行计划', 'postgresql']
    },
    {
      cmd: 'pg_repack',
      title: '在线整理表（PG）',
      cat: 'PostgreSQL 专用',
      desc: 'pg_repack 在线重建表和索引，只短暂持锁，替代 VACUUM FULL 处理膨胀。需安装扩展并预留额外磁盘空间。',
      usage: 'pg_repack -h <host> -U <user> -d <db> -t <schema.table> [--no-superuser-check]',
      example: 'CREATE EXTENSION pg_repack;\n\npg_repack -h 127.0.0.1 -U postgres -d shop -t public.orders\n\n# 只整理索引\npg_repack -h 127.0.0.1 -U postgres -d shop -t public.orders --only-indexes\n\n# 非超级用户\npg_repack -h 127.0.0.1 -U app -d shop -t public.orders --no-superuser-check\n\n# 完成后查看大小\nSELECT pg_size_pretty(pg_total_relation_size(\'public.orders\'));',
      tags: ['pg_repack', '在线', '膨胀', 'vacuum full', 'postgresql']
    },
    {
      cmd: '\\copy <table> TO/FROM',
      title: '客户端批量导入导出（PG）',
      cat: 'PostgreSQL 专用',
      desc: '\\copy 是 psql 元命令，文件在客户端机器读写，不需要服务端文件权限。服务端版本是 COPY。',
      usage: '\\copy <table> [(<cols>)] TO \'<file>\' [WITH (FORMAT csv, HEADER true)]\n\\copy <table> [(<cols>)] FROM \'<file>\' [WITH (FORMAT csv, HEADER true)]',
      example: '\\copy users TO \'/tmp/users.csv\' WITH (FORMAT csv, HEADER true)\n\n\\copy users (email, name) FROM \'/tmp/users.csv\' WITH (FORMAT csv, HEADER true)\n\n-- 查询结果直接导出\n\\copy (SELECT id, email FROM users WHERE status = 1) TO \'/tmp/active.csv\' WITH CSV HEADER\n\n-- 服务端文件用 COPY\nCOPY users TO \'/var/lib/postgresql/users.csv\' WITH CSV HEADER;',
      tags: ['copy', '导入', '导出', 'csv', '客户端']
    },
    {
      cmd: 'SELECT table_name, data_length FROM information_schema.tables WHERE table_schema = DATABASE()',
      title: '查看表大小',
      cat: '常用片段',
      desc: '统计各表数据与索引占用，快速找出大表以评估归档、分区或加索引成本。MySQL 查 information_schema，PG 用 pg_total_relation_size。',
      usage: 'SELECT table_name, data_length, index_length FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY data_length DESC;',
      example: '-- MySQL\nSELECT table_name,\n       ROUND((data_length+index_length)/1024/1024, 2) AS total_mb\nFROM information_schema.tables\nWHERE table_schema = DATABASE()\nORDER BY data_length+index_length DESC\nLIMIT 10;\n\n-- PostgreSQL\nSELECT relname,\n       pg_size_pretty(pg_total_relation_size(relid)) AS total\nFROM pg_statio_user_tables\nORDER BY pg_total_relation_size(relid) DESC\nLIMIT 10;',
      tags: ['表大小', 'information_schema', 'pg_total_relation_size', '容量', '归档']
    },
    {
      cmd: 'SELECT * FROM sys.schema_unused_indexes',
      title: '查看索引使用',
      cat: '常用片段',
      desc: '找出从未被使用的索引，评估是否可删除以减少写放大和空间占用。删除前先观察足够长的业务周期。',
      usage: 'SELECT * FROM sys.schema_unused_indexes;\nSELECT * FROM sys.schema_index_statistics;',
      example: '-- MySQL：从未使用的索引\nSELECT * FROM sys.schema_unused_indexes;\n\n-- 索引访问统计\nSELECT * FROM sys.schema_index_statistics\nORDER BY rows_selected DESC LIMIT 10;\n\n-- PostgreSQL\nSELECT relname, indexrelname, idx_scan\nFROM pg_stat_user_indexes\nORDER BY idx_scan ASC\nLIMIT 20;',
      tags: ['索引使用', 'unused indexes', 'pg_stat_user_indexes', '优化', 'mysql']
    },
    {
      cmd: 'SHOW VARIABLES LIKE \'slow_query%\'',
      title: '查看慢查询配置',
      cat: '常用片段',
      desc: '确认慢查询日志是否开启、日志位置和阈值 long_query_time。开启后结合 mysqldumpslow 或 pt-query-digest 分析。',
      usage: 'SHOW VARIABLES LIKE \'slow_query%\';',
      example: 'SHOW VARIABLES LIKE \'slow_query%\';\nSHOW VARIABLES LIKE \'long_query_time\';\nSHOW VARIABLES LIKE \'log_queries_not_using_indexes\';\n\n-- 开启并设阈值为 1 秒\nSET GLOBAL slow_query_log = ON;\nSET GLOBAL long_query_time = 1;\n\n-- PostgreSQL\nSHOW log_min_duration_statement;',
      tags: ['慢查询', 'slow_query_log', 'long_query_time', '配置', 'mysql']
    },
    {
      cmd: 'KILL CONNECTION <id>',
      title: '杀掉会话',
      cat: '常用片段',
      desc: 'MySQL 用 KILL CONNECTION 断开连接、KILL QUERY 只终止当前语句；PostgreSQL 用 pg_terminate_backend / pg_cancel_backend。',
      usage: 'KILL [CONNECTION|QUERY] <id>;              -- MySQL\nSELECT pg_terminate_backend(<pid>);       -- PostgreSQL',
      example: '-- MySQL\nSHOW PROCESSLIST;\nKILL CONNECTION 12345;\nKILL QUERY 12345;\n\n-- PostgreSQL\nSELECT pid, state, query FROM pg_stat_activity WHERE state <> \'idle\';\nSELECT pg_cancel_backend(12345);\nSELECT pg_terminate_backend(12345);\n\n-- 批量终止长时间空闲事务\nSELECT pg_terminate_backend(pid)\nFROM pg_stat_activity\nWHERE state = \'idle in transaction\'\n  AND now() - state_change > interval \'10 minutes\';',
      tags: ['kill', '杀会话', 'pg_terminate_backend', '连接', '排查']
    },
    {
      cmd: 'SHOW STATUS LIKE \'Threads_connected\'',
      title: '查看连接数',
      cat: '常用片段',
      desc: '观察当前连接数、活跃线程数和历史峰值，判断是否接近 max_connections。连接池上限应留出运维余量。',
      usage: 'SHOW STATUS LIKE \'Threads_%\';',
      example: 'SHOW STATUS LIKE \'Threads_connected\';\nSHOW STATUS LIKE \'Threads_running\';\nSHOW STATUS LIKE \'Max_used_connections\';\n\n-- 使用率\nSELECT ROUND(100 * VARIABLE_VALUE / @@max_connections, 1) AS used_pct\nFROM performance_schema.global_status\nWHERE VARIABLE_NAME = \'Threads_connected\';\n\n-- PostgreSQL\nSELECT count(*) AS conns, state FROM pg_stat_activity GROUP BY state;',
      tags: ['连接数', 'threads_connected', 'max_connections', '容量', 'mysql']
    },
    {
      cmd: 'SELECT * FROM performance_schema.data_lock_waits',
      title: '查看锁等待',
      cat: '常用片段',
      desc: 'MySQL 8 的锁等待视图直接给出阻塞与被阻塞事务，可关联 threads 拿到 SQL。8.0 之前用 sys.innodb_lock_waits。',
      usage: 'SELECT * FROM performance_schema.data_lock_waits\\G',
      example: 'SELECT * FROM performance_schema.data_lock_waits\\G\n\n-- 关联阻塞与被阻塞线程\nSELECT w.REQUESTING_ENGINE_TRANSACTION_ID AS waiting,\n       w.BLOCKING_ENGINE_TRANSACTION_ID AS blocking,\n       t.PROCESSLIST_INFO AS sql\nFROM performance_schema.data_lock_waits w\nJOIN performance_schema.threads t\n  ON t.THREAD_ID = w.REQUESTING_THREAD_ID;\n\n-- 8.0 之前\nSELECT * FROM sys.innodb_lock_waits\\G',
      tags: ['锁等待', 'data_lock_waits', '阻塞', 'innodb', 'mysql']
    },
    {
      cmd: 'SELECT ... FROM pg_stat_replication',
      title: '查看复制延迟',
      cat: '常用片段',
      desc: 'PostgreSQL 在 pg_stat_replication 查看发送与重放位点差，MySQL 看 Seconds_Behind_Source。延迟持续增大需排查网络或从库负载。',
      usage: 'SELECT ... FROM pg_stat_replication;',
      example: '-- PostgreSQL\nSELECT client_addr,\n       state,\n       sent_lsn,\n       replay_lsn,\n       pg_wal_lsn_diff(sent_lsn, replay_lsn) AS lag_bytes,\n       replay_lag\nFROM pg_stat_replication;\n\n-- MySQL\nSHOW REPLICA STATUS\\G\n-- 看 Seconds_Behind_Source（旧版 Seconds_Behind_Master）\n\n-- 复制线程状态\nSHOW PROCESSLIST;',
      tags: ['复制延迟', 'pg_stat_replication', 'replay_lag', '主从', 'mysql']
    },
    {
      cmd: 'mysql -p',
      title: '交互输入密码登录',
      cat: '连接',
      desc: '单独使用 -p（后面不接密码）时 mysql 会提示 Enter password，输入内容不回显。比 -pPassword 更安全，也不会留在 shell 历史中。',
      usage: 'mysql -u <user> -p',
      example: 'mysql -u root -p\nEnter password:\n\n# 可先在环境变量放密码供脚本使用（注意泄露风险）\nexport MYSQL_PWD=\'Str0ngPass!\'\nmysql -u root mydb -e "SELECT 1;"\nunset MYSQL_PWD',
      tags: ['mysql', 'p', '密码', '交互', '安全']
    },
    {
      cmd: 'mysql -P',
      title: '指定连接端口',
      cat: '连接',
      desc: '大写 -P 指定 MySQL 服务端口，默认 3306。注意与小写 -p（密码）区分，写错会提示 unknown option 或直接报连接失败。',
      usage: 'mysql -h <host> -P <port> -u <user> -p',
      example: 'mysql -h 127.0.0.1 -P 3307 -u app -p\nmysql -h db.internal -P 13306 -u app -p mydb\n\n# 确认服务端实际端口\nmysql -u root -p -e "SHOW VARIABLES LIKE \'port\';"',
      tags: ['mysql', 'P', '端口', 'port']
    },
    {
      cmd: 'mysql -D',
      title: '登录时指定数据库',
      cat: '连接',
      desc: '大写 -D 等价于把库名放在命令末尾，登录后直接以该库为当前库。库不存在会直接报错退出，适合脚本早失败。',
      usage: 'mysql -u <user> -p -D <dbname>',
      example: 'mysql -u root -p -D shop\nmysql -h 127.0.0.1 -u app -p -D shop -e "SELECT DATABASE();"\n\n# 等价写法\nmysql -u root -p shop',
      tags: ['mysql', 'D', '数据库', 'database']
    },
    {
      cmd: 'psql -d',
      title: 'psql 指定数据库',
      cat: '连接',
      desc: 'psql 用 -d 指定数据库名，也可直接传连接串。省略时默认连接与用户名同名的库，因此常出现 database does not exist。',
      usage: 'psql -d <dbname> [-U <user>] [-h <host>]',
      example: 'psql -d mydb\npsql -d mydb -U app -h 127.0.0.1\npsql "postgresql://app:secret@127.0.0.1:5432/mydb"\n\n# 只执行一条\npsql -d mydb -c "SELECT current_database();"',
      tags: ['psql', 'd', '数据库', '连接串']
    },
    {
      cmd: 'psql -p',
      title: 'psql 指定端口',
      cat: '连接',
      desc: '小写 -p 指定 PostgreSQL 端口，默认 5432。与 MySQL 相反，psql 的密码选项是 -W 提示或 PGPASSWORD 环境变量，没有 -p 密码。',
      usage: 'psql -h <host> -p <port> -U <user> -d <db>',
      example: 'psql -h 127.0.0.1 -p 5433 -U app -d mydb\npsql -p 5433 -d mydb\n\n# 免交互密码\nPGPASSWORD=secret psql -h 127.0.0.1 -p 5432 -U app -d mydb',
      tags: ['psql', 'p', '端口', 'port']
    },
    {
      cmd: '\\i <file>',
      title: '执行 SQL 文件',
      cat: '备份恢复',
      desc: '在 psql 会话内读取并执行 SQL 文件，路径相对当前工作目录。出错默认继续，先 \\set ON_ERROR_STOP on 可立即中止。',
      usage: '\\i <file>.sql',
      example: '\\i /path/to/shop.sql\n\n# 出错即停\n\\set ON_ERROR_STOP on\n\\i /path/to/shop.sql\n\n# 相对路径\n\\i ./migrations/001_init.sql',
      tags: ['psql', 'i', '执行文件', '导入']
    },
    {
      cmd: '\\e',
      title: '编辑上一条 SQL',
      cat: '常用片段',
      desc: '把上一条执行的语句（或当前缓冲区内容）写入临时文件并用 $EDITOR 打开，保存退出后立即执行。适合改写长语句。',
      usage: '\\e [<file>]',
      example: '\\e\n\n# 指定编辑器\nexport EDITOR=vim\n\\e\n\n# 编辑文件并执行\n\\e ./query.sql',
      tags: ['psql', 'e', '编辑', 'editor']
    },
    {
      cmd: '\\?',
      title: 'psql 帮助',
      cat: '常用片段',
      desc: '列出所有 psql 元命令及说明，\\h 查看 SQL 语法帮助，\\h <command> 查看具体语句。记不住元命令时先查它。',
      usage: '\\?\n\\h [<sql-command>]',
      example: '\\?\n\\h\n\\h CREATE TABLE\n\\h SELECT\n\n# 连接与配置帮助\n\\conninfo',
      tags: ['psql', '帮助', '元命令', 'h']
    },
    {
      cmd: 'mysql < <file>.sql',
      title: '重定向导入 SQL',
      cat: '备份恢复',
      desc: '用 shell 重定向把 SQL 文件喂给 mysql，不在会话内执行，适合大文件与自动化。目标库需提前创建，也可用 source 在会话内导入。',
      usage: 'mysql -u <user> -p [<db>] < <file>.sql',
      example: 'mysql -u root -p shop < shop.sql\n\n# 先建库再导入\nmysql -u root -p -e "CREATE DATABASE IF NOT EXISTS shop CHARACTER SET utf8mb4;"\nmysql -u root -p shop < shop.sql\n\n# 压缩文件管道导入\ngunzip -c shop.sql.gz | mysql -u root -p shop\n\n# 会话内等价写法\nSOURCE shop.sql;',
      tags: ['mysql', '导入', '重定向', 'source']
    }
  ];

  window.DatabaseData = { CATS: CATS, COMMANDS: COMMANDS };
})();
