# 开发工具箱

一个**纯前端、离线可用**的开发者工具集：JSON 格式化、Base64/URL 编码、哈希/MD5、AES 加解密、**16 种数据库方言的 SQL 美化与语法检查**、时间戳转换、JWT 解码与验签、UUID 生成、正则测试、进制与文本转换，以及一个带行号、语法着色、**撤销重做与查找高亮**的多文档便签。

无第三方依赖、无构建步骤、无网络请求；双击 `index.html` 即可使用，所有数据只在浏览器本地处理。

## 工具一览

### 数据格式（8）

| 工具 | 路由 | 能力 |
|---|---|---|
| JSON 格式化 | `#/json` | 格式化、压缩、语法校验、树形视图、双侧查找替换、层级折叠、括号聚焦、撤销 |
| SQL 格式化 | `#/sql` | **16 种方言**（MySQL / 金仓 / 达梦 / PostgreSQL / Oracle / SQL Server / SQLite / Db2 / Hive / ClickHouse …）、关键字大小写、缩进、压缩单行、注释移除、**语法检查与错误定位**、**关键字提示补全**，输出带行号与方言着色 |
| JSON <> YAML | `#/json-yaml` | JSON 与 YAML 常见子集互转（对象/数组/标量/注释/简单块标量），纯本地 |
| JSON <> CSV | `#/json-csv` | JSON 数组与 CSV/TSV 互转，对象扁平化导出 |
| CSV 查看器 | `#/csv-view` | 本地解析 CSV/TSV 并表格预览，支持分隔符与表头 |
| 表格转换 | `#/table-convert` | CSV / TSV / JSON 转 Markdown、SQL INSERT、HTML、JSON |
| XML 格式化 / 校验 | `#/xml` | XML 美化、压缩、合法性检查与 XML → JSON |
| JSONPath 查询 | `#/jsonpath` | 按 JSONPath 提取数据，支持递归、切片、联合、过滤与路径列表 |

### 编码转换（5）

| 工具 | 路由 | 能力 |
|---|---|---|
| Base64 / URL | `#/encode` | UTF-8 安全的 Base64、URL-safe 变体、URL 百分号编码与表单编码，**模式为右侧按钮组**；支持 `[[原样]]` 分段标记（标记内文本不参与编解码，可可逆回解） |
| 进制与文本 | `#/text` | 任意进制大整数互转（BigInt）、命名风格、大小写与行级整理 |
| URL 解析器 | `#/url` | 拆解 URL 组成部分、Query 参数编辑与重组、编码结果查看；纯本地解析，不发起网络请求 |
| 文本转义 | `#/escape` | HTML/JSON/Unicode/URL/Hex 转义与反转义 |
| 文本编码转换 | `#/encoding` | UTF-8 / GBK / UTF-16LE / Latin-1 与 Hex / Base64 互转，常见乱码还原 |

### 加解密（5）

| 工具 | 路由 | 能力 |
|---|---|---|
| JWT 解码 / 签名 / 验签 | `#/jwt-sign` | 解码 Header/Payload 与 `exp`/`iat`/`nbf`；WebCrypto 签名与验签 HS256/384/512、RS256/384/512 |
| 哈希 / MD5 | `#/hash` | MD5、SHA-1/256/384/512、HMAC，输出 Hex 与 Base64 |
| AES 加解密 | `#/crypto` | AES-128/192/256，CBC / CTR / GCM，密钥与 IV 支持 UTF-8 / Hex / Base64 |
| 密码强度 | `#/password` | 密码强度评估与随机密码生成，本地计算 |
| 证书解析 | `#/cert` | 解析 X.509 证书主体、SAN、有效期、公钥、扩展与 SHA 指纹 |

### 时间与计算（7）

| 工具 | 路由 | 能力 |
|---|---|---|
| 时间戳 | `#/timestamp` | 秒/毫秒/微秒时间戳互转、时区换算、相对时间、严格日期校验 |
| 单位换算 | `#/convert` | 长度、质量、温度、面积、体积、速度、时间、数据存储（SI/IEC）、数据速率换算 |
| Cron 解析 | `#/cron` | 解析 5/6 字段 Cron 表达式，显示可读说明与未来执行时间；纯本地计算 |
| Chmod 计算器 | `#/chmod` | Linux 权限数字/符号互转，支持 setuid/setgid/sticky |
| CIDR 计算器 | `#/cidr` | IPv4 CIDR/子网计算：网络/广播/掩码/主机范围与数量 |
| 日期计算器 | `#/date-calc` | 日期间隔、日期加减、工作日、周数与年龄计算 |
| 金额大写 | `#/rmb` | 数字与人民币中文大写互转，支持角分与万亿级金额 |

### 生成器（4）

| 工具 | 路由 | 能力 |
|---|---|---|
| UUID / 随机串 | `#/uuid` | UUID v4、NanoID 风格随机串、随机密码，批量生成 |
| 随机数生成 | `#/random` | 加密安全随机整数/不重复抽样，本地生成 |
| 测试数据生成 | `#/test-data` | 生成姓名、邮箱、手机号、身份证、银行卡、地址等模拟数据，支持固定种子 |
| 二维码生成 | `#/qr` | 纯本地 QR Code 生成，支持 L/M/Q/H 容错与 PNG / SVG 导出 |

### 文本（6）

| 工具 | 路由 | 能力 |
|---|---|---|
| 正则测试 | `#/regex` | 实时高亮全部匹配，捕获组与命名组、替换、拆分、示例库、速查表、代码生成 |
| 便签 | `#/notes` | 多文档记事本，**行号 + 语法着色 + 撤销重做 + 查找高亮 + 跨便签搜索**，自动保存到本机，导入导出 |
| 文本对比 | `#/diff` | 按行对比两段文本，删除行/新增行与行内变化直接标在两侧输入框中；每处变动旁有箭头，可逐处应用到另一侧并撤回/重做，支持忽略行尾空白与空行变化 |
| Markdown 预览 | `#/markdown` | Markdown 基础语法本地预览，安全渲染（不执行脚本/不加载外部资源） |
| 占位文本 | `#/lorem` | 生成 Lorem Ipsum 或中文占位段落 |
| 文本统计 | `#/text-stats` | 字符、行、段落、单词、字节、阅读时长与字符频率统计 |

### 图像 / 颜色（9）

| 工具 | 路由 | 能力 |
|---|---|---|
| 颜色转换 | `#/color` | **HSV 取色面 + 色相 / 透明度滑杆**、HEX/RGB/HSL/HSV/CMYK 通道直改、50–900 明暗刻度、互补/类似/三角配色、WCAG 对比度实时预览、最近使用色 |
| CSS 渐变生成器 | `#/gradient` | 线性 / 径向 / 锥形，多色标拖动排序，输出 CSS / Tailwind / React |
| CSS 阴影与圆角 | `#/shadow-radius` | 多层 `box-shadow` 逐层调参、四角独立圆角、8 组预设，输出 CSS / Tailwind / React |
| 图片调色板提取 | `#/palette` | 直方图中位切分提色，2–16 色，按占比 / 明度 / 色相排序，输出 CSS 变量 / Tailwind / JSON |
| 色盲模拟 | `#/colorblind` | 红 / 绿 / 蓝 / 全色盲模拟，自动找出模拟后 ΔE 过低的颜色对 |
| 图片 Base64 | `#/image-base64` | **批量**图片转 DataURL / Base64，可先转 JPEG·WebP·PNG 并调质量；输出 DataURL / Base64 / CSS / SCSS / HTML / JSX / Vue / Markdown / JSON / SQL / XML **11 种片段**，支持每行 64·76 换行与 URL-safe；反向粘贴按**魔数识别**真实格式 |
| 去水印 | `#/watermark-remover` | 框选水印区域，**智能擦除只去掉水印像素并保留背景纹理**，另有环带修复 / 环形中值 / 邻近克隆 / 模糊羽化 / 纯色填充，多次叠加可撤销 |
| 图片裁剪 | `#/image-crop` | **拖拽框选 + 八向把手缩放**、8 种比例锁定、尺寸预设、旋转 / 水平垂直翻转、圆形头像、PNG·JPEG·WebP 输出 |
| 图片压缩 / 格式转换 | `#/image-compress` | **批量**缩放压缩、5 组预设、质量滑杆、**限体积自动二分质量并缩放**、拖动分隔条对比前后、批量进度表，输出 JPEG / WebP / PNG |

### 开发辅助（5）

| 工具 | 路由 | 能力 |
|---|---|---|
| HTTP 报文解析 | `#/http-parser` | 解析 HTTP 请求/响应报文，拆解首行、Header、Body；不发送请求 |
| cURL ↔ 代码 | `#/curl-code` | curl 转 fetch / axios / Python / Go / Java / Postman，支持基础反向 |
| JSON → 代码模型 | `#/json-model` | 根据 JSON 推断结构并生成 TypeScript / Go / Java / Python 模型 |
| 身份证 / 银行卡校验 | `#/id-validate` | 身份证校验位与出生日期、银行卡 Luhn 与卡组织识别 |
| 接口调试 | `#/api-client` | Postman 风格：请求集合、环境变量、历史保存到本地 JSON，可经本地代理发送 |

### 命令参考（28）

| 工具 | 路由 | 能力 |
|---|---|---|
| Git 命令 | `#/git` | 常用 Git 命令速查：**关键词搜索**、按分类筛选，查看命令含义、用法与示例（基础/分支/合并/远程/撤销/暂存/标签/子模块/排查等） |
| Linux 命令 | `#/linux` | 常用 Linux Shell 命令速查：**关键词搜索**、按分类筛选，查看命令含义、用法与示例；**每条命令都带「常用选项」清单（逐项说明作用）与多组实用示例**（共 140+ 条命令，含防火墙 `iptables`/`nft`/`ufw`/`firewalld`、抓包 `tcpdump`/`nmap`、包管理 `apt`/`dnf`/`pacman`、性能诊断 `vmstat`/`iostat`/`strace`、Shell 语法、容器与备份加密等） |
| Windows 命令 | `#/windows` | 常用 Windows（CMD / PowerShell）命令速查：**关键词搜索**、按分类筛选，查看命令含义、用法与示例（含 `more`、`pushd/popd`、`sort`/`clip`、`icacls`、`route`/`Test-NetConnection`/`Resolve-DnsName`/`Get-Date` 等补充） |
| Docker 命令 | `#/docker` | 常用 Docker / Docker Compose 命令速查：关键词搜索、分类筛选、命令含义与示例 |
| Shell 脚本 | `#/shell` | Bash / Zsh 脚本语法与常用 Shell 命令速查：变量、参数展开、条件、循环、函数、数组、字符串处理、重定向与管道、进程与作业、脚本健壮性、调试等 |
| npm 命令 | `#/npm` | 常用 npm / npx 命令速查：项目初始化、依赖安装与维护、脚本运行、信息查询、发布、配置、缓存、审计与安全、工作区 |
| Maven 命令 | `#/maven` | 常用 Maven 命令速查：生命周期、依赖分析、多模块、版本发布、配置调试与常见问题 |
| Python / pip | `#/python` | 常用 Python 与 pip 命令速查：虚拟环境、包管理、运行调试、测试、标准库与语法片段 |
| curl 命令 | `#/curl` | 常用 curl 命令速查：请求方法与请求头、认证、文件上传下载、重定向与代理、HTTPS 调试与常用片段 |
| Kubernetes / kubectl | `#/kubectl` | 常用 kubectl 命令速查：上下文、资源查看、创建修改、日志排查、扩缩容与滚动、配置密钥、网络存储与权限 |
| Gradle 命令 | `#/gradle` | 常用 Gradle 命令速查：构建、任务、依赖管理、多项目、测试、发布、Wrapper、配置调试与性能优化 |
| Terraform 命令 | `#/terraform` | 常用 Terraform 命令速查：初始化、计划与应用、状态管理、资源操作、变量输出、工作区、导入迁移、模块与调试 |
| Helm 命令 | `#/helm` | 常用 Helm 命令速查：仓库、安装升级、回滚卸载、查看调试、打包发布、模板渲染、依赖管理与配置 |
| Redis CLI | `#/redis` | 常用 Redis 命令速查：连接、字符串、哈希、列表、集合、有序集合、键管理、过期、发布订阅、事务脚本与运维 |
| MySQL / PostgreSQL | `#/database` | MySQL 与 PostgreSQL 命令行速查：连接、库表、查询、索引、权限、备份恢复、性能诊断与常用片段 |
| Vim 快捷键 | `#/vim` | Vim 模式切换、移动、编辑、复制粘贴、撤销重做、搜索替换、分屏、标签页、宏与常用配置 |
| tmux 命令 | `#/tmux` | tmux 会话、窗口、面板、复制模式、配置与脚本化布局速查 |
| SSH / SCP / rsync | `#/ssh` | SSH 连接、密钥管理、端口转发、配置文件、SCP、rsync、免密与调试速查 |
| Makefile | `#/make` | make 用法与 Makefile 语法：变量、规则、自动变量、函数、条件循环、模式规则与常用片段 |
| Nginx 命令 | `#/nginx` | Nginx 启停重载、配置检查、日志、反向代理、负载均衡、静态资源、缓存压缩、HTTPS、限流与安全 |
| systemd / journalctl | `#/systemd` | systemd 服务管理、单元文件、定时器、journalctl 日志查询、开机目标、资源限制与调试排查 |
| 云 CLI | `#/cloud` | AWS / GCP / Azure 常用 CLI：认证、S3/GCS/Blob 存储、EC2/GCE/VM 计算、IAM/权限与通用片段 |
| HTTP 状态 / MIME | `#/http-ref` | HTTP 状态码（1xx–5xx）、请求方法、常用请求响应头与 MIME 类型参考 |
| Ansible 命令 | `#/ansible` | Ansible ad-hoc、Playbook 结构、变量与事实、模块、角色与集合、条件循环、模板、Vault 加密与排错 |
| Kafka 命令 | `#/kafka` | Kafka 启停脚本、Topic 管理、生产消费、消费组与偏移重置、分区副本与 ISR、KRaft 与排错 |
| Elasticsearch | `#/elasticsearch` | ES 集群健康、索引与映射、文档 CRUD、查询 DSL、聚合、别名模板、快照恢复、安全与排错 |
| MongoDB 命令 | `#/mongodb` | MongoDB 连接、CRUD、更新操作符、聚合管道、索引与 explain、事务、复制集分片、备份与权限 |
| GitHub Actions | `#/github-actions` | 工作流语法、触发事件、作业步骤、矩阵构建、缓存产物、密钥环境、权限安全、复用工作流与常用 CI 片段 |

左侧导航切换，URL 会同步为 `#/工具 id`，可直接收藏或分享；刷新后停留在上次使用的工具，浏览器前进/后退可切换。分组与上面表格一致，合并过的工具保留旧路由（如 `#/jwt` 自动跳到 `#/jwt-sign`）。

命令速查页（Git / Linux / Windows / Docker 及新增的各命令页）的分类栏按当前窗口宽度自适应：一行放不下的分类自动收进「更多」下拉，分类栏始终只占一行，不会挤占或遮挡下面的命令列表；选中下拉里的分类后，「更多」会直接显示该分类名。

**每个页签都支持搜索与高亮**：工具页内的「查找」按钮或 `Ctrl/⌘ + F` 会在当前页签打开查找条（`Ctrl/⌘ + H` 直接聚焦替换框），`Enter` / `Shift + Enter` 在命中之间跳转，`Esc` 关闭。**文本域里的命中会真的被涂上颜色**（深浅两色区分「全部命中」与「当前命中」），而不是只靠选区。JSON 页签使用它自己的双侧查找。

**每个页签都支持撤销 / 重做**：工具页内的按钮，键盘上是 `Ctrl/⌘ + Z` 撤销、`Ctrl + Y`（或 `Ctrl/⌘ + Shift + Z`）重做。连续输入会按时间合并成一步，撤销后光标与滚动位置一起还原。

所有页签的选项统一为**左侧标签、右侧控件**（与 JSON 工具栏一致），模式类选项做成并排的分段按钮而不是下拉框。

## 打开方式

需要 Node.js 18+，项目零第三方依赖，不用 `npm install`：

```powershell
npm start
```

然后访问 <http://127.0.0.1:8080/>。换端口用 `PORT=8081 npm start`。

服务只监听 `127.0.0.1`，提供：托管静态前端、会话登录与 CSRF 校验、`/api/workspace` 按用户读写工作区、`/api/proxy` 转发接口请求、`/api/auth` 本地计算认证头。

> 已有工具本身仍全部在浏览器里执行，不依赖服务端。`npm start` 是统一入口，同时也让「接口调试」能保存到磁盘、能绕过浏览器 CORS。本地直开（无后端）时自动进入离线模式，不显示登录页。
> AES 与 SHA/HMAC 依赖浏览器 WebCrypto（`crypto.subtle`）；`http://127.0.0.1` 属于安全上下文，加密类工具可正常使用。

**放到公网服务器**：见 [DEPLOY.md](DEPLOY.md)。服务端提供应用内登录（scrypt 密码 + 会话 cookie + CSRF），工作区按用户隔离在 `data/users/<用户名哈希>/`，脚本执行默认关闭，代理按用户限流。账号用 `npm run users -- add <用户名>` 创建。Node 只监听回环地址，由 Nginx/Caddy 负责 HTTPS 与转发。

**Docker 部署**：见 [DOCKER.md](DOCKER.md)。`Dockerfile` + `docker-compose.yml` + GitHub Actions 会把镜像推到 `ghcr.io`，服务器 `docker compose pull` 即可升级；数据放在命名卷里。

## 快捷键

各工具的主操作统一为 `Ctrl/⌘ + Enter`，具体动作随工具变化（转换、重新计算、加密、格式化、用当前时间、重新生成等），侧边栏底部会显示当前工具的快捷键。

所有页签通用：

- `Ctrl/⌘ + Z` 撤销，`Ctrl + Y` / `Ctrl/⌘ + Shift + Z` 重做
- `Ctrl/⌘ + F` 查找，`Ctrl/⌘ + H` 查找并聚焦替换框
- `Enter` / `Shift + Enter` 在命中间跳转，`Esc` 关闭查找条

JSON 页额外支持：

- `Ctrl/⌘ + Enter` 格式化
- `Ctrl/⌘ + Shift + M` 压缩
- `Ctrl/⌘ + Z` 撤销
- `Ctrl/⌘ + F` 双侧查找，`Ctrl/⌘ + H` 聚焦替换
- `Enter` / `Shift + Enter` / `F3` 在匹配间跳转，`Esc` 关闭查找
- 方向键 / `Home` 在分隔条聚焦时调整左右宽度

所有快捷键只在对应工具激活时生效，不会劫持浏览器默认行为。

## 各工具说明

### JSON 格式化

- **格式化 / 压缩**：2 空格、4 空格、Tab 三种缩进；压缩后显示体积变化
- **语法校验**：精确到行、列的中文报错，并在行号栏标记错误行
- **树形视图**：可折叠节点，显示对象键数与数组长度
- **双侧查找替换**：输入区与结果区共享查询词，两侧同时高亮；支持区分大小写、正则、单次/全部替换
- **层级折叠**：行号栏 `+ / −` 折叠任意跨行对象或数组，折叠摘要形如 `… 5 个键 }`
- **括号聚焦**：点击 `{}` / `[]` 高亮成对括号并强调该层内容
- **大文件保护**：超 4000 行改用按行着色，超 5000 行不提供折叠，超 8000 行分段渲染
- **转义 / 去转义**、**导入 / 导出**、**撤销**、**键名排序**、**明暗主题 + 4 套配色（亮蓝洋红 / 靛蓝紫 / 亮青绿 / 橙粉）**、**自动保存草稿**

解析器为自研实现，格式化时复用原始字面量，因此**大整数不会丢精度**，`1.0`、`1e+10` 等写法也不会被改写。

### SQL 格式化 / 语法检查

**支持 16 种数据库方言**，语法着色、关键字大小写、语法检查、关键字提示都按所选方言进行：

| 分组 | 方言 |
|---|---|
| 标准 | 标准 SQL（ANSI） |
| 开源系 | MySQL · MariaDB · TiDB · OceanBase · PostgreSQL · SQLite · ClickHouse |
| 国产系 | **金仓 KingbaseES** · **达梦 DM8** · openGauss / GaussDB |
| 商业系 | Oracle · SQL Server · IBM Db2 |
| 大数据系 | Apache Hive · Spark SQL |

- 方言下拉按分组展示，每个方言带版本提示；勾选「自动识别方言」时会根据 SQL 特征（反引号、`::`、`ROWNUM`、`TOP n`、`PREWHERE`、`WITH UR`、`PRAGMA` 等）自动切换
- 选择会记在 `localStorage`，下次打开仍是上次的方言

自研 tokenizer 会按方言裁剪规则，能正确区分：

- 字符串 `'...'`（含 `''` 与 `\'` 转义）、前缀字符串 `E'...'` / `N'...'` / `X'...'` / `Q'...'`
- 引号标识符 `"..."`、`` `...` ``（MySQL 系）、`[...]`（SQL Server）—— 只在支持的方言里才当标识符，PostgreSQL 里的 `arr[1]` 仍然按数组下标处理
- 行注释 `--`、`#`（MySQL 系）与块注释 `/* ... */`
- 参数占位符 `?`、`:name`、`$1`、`@var`、`@@global`，以及 PostgreSQL 美元引用 `$$...$$`
- 数字（含 `0x` 十六进制与科学计数）、各方言特有的多字符运算符（`::`、`->>`、`#>>`、`@>`、`<=>`、`||`、`!~*` 等）

格式化规则：顶层子句（SELECT / FROM / WHERE / GROUP BY / ORDER BY / JOIN / UNION 等）各占一行，逗号断行，`AND` / `OR` / `CASE` / `WHEN` 缩进；函数参数保持单行，子查询另起一行缩进。

**输出为彩色语法高亮**：关键字、类型、函数、字符串、数字、注释、参数各有独立配色（明暗主题各一套），并带行号，长 SQL 可直接对着行号定位。

**语法检查**：底部面板实时列出问题，每条都带「错误 / 警告」标签、中文说明与 `行:列`，点一下就把光标与滚动定位到出错位置，同时在输入框里用波浪线标出对应片段。覆盖的检查包括：

- 未闭合的字符串、注释、引号标识符、方括号标识符
- 括号不配对（多了 / 少了）、`CASE` 与 `END` 不配对
- 尾逗号（`, FROM`、`, )`、语句以逗号结尾）
- 子句顺序颠倒（`WHERE` 写到 `GROUP BY` 后面等）
- `JOIN` 缺 `ON` / `USING`、`ON` 前面没有 `JOIN`
- `INSERT` 缺 `VALUES` / `SELECT`、`FROM` 后缺表名、`WHERE` 等关键字后面缺内容
- `UPDATE` / `DELETE` 没有 `WHERE`（全表操作提醒）
- 把关键字当列名使用、类型长度参数不合理、`SELECT *`
- **方言差异提示**：例如在 MySQL 里写 `SELECT TOP 10`、在 Oracle 里写 `LIMIT`、在 MySQL 里写 `ROWNUM`，都会给出「这个库应该怎么写」的提示

检查器用启发式而非完整语法分析：它**从不抛异常**，任何畸形输入都会被降级成一条诊断继续检查；超过 200k 字符只检查前面部分。

**关键字提示补全**：输入时自动弹出候选（关键字 / 类型 / 函数按当前方言过滤），`↑` `↓` 选择、`Enter` 或 `Tab` 补全、`Esc` 关闭，`Ctrl + Space` 可以手动唤出。

**语义安全**：格式化与压缩只改变空白与关键字大小写，不改变 token 序列（`tests.html` 用 token 签名校验，8 个方言各跑一遍）。压缩时行注释必须删除或保留换行，否则会把后续 SQL 注释掉，因此默认移除注释并提示数量。

### 哈希 / MD5

- MD5 为纯 JS 实现（WebCrypto 不提供 MD5），支持 UTF-8 与超长输入
- SHA-1/256/384/512 与 HMAC 使用浏览器内置实现
- 同时输出 Hex 与 Base64，可切换大小写，支持逐条或全部复制
- 空输入也会给出空串的摘要（这是正确结果，不是错误）

> MD5 与 SHA-1 已被证明存在碰撞，只能用于校验完整性，不要用于密码存储或签名。

### AES 加解密

| 模式 | 填充 | IV / Nonce | 说明 |
|---|---|---|---|
| CBC | PKCS#7（由 WebCrypto 自动完成） | 16 字节 | 与 Java / OpenSSL 的 `PKCS5Padding` 互通 |
| CTR | 无 | 16 字节计数器 | 流式，密文与明文等长 |
| GCM | 无（自带 16 字节 tag） | 12 字节 | 带认证，解密失败即说明密钥、IV 或数据有问题 |

- 密钥支持 UTF-8 / Hex / Base64，长度必须为 16 / 24 / 32 字节（AES-128/192/256）
- 密文输出支持 Base64 / Hex；勾选「IV 前置到密文」会把 IV 拼在密文前，解密时自动切分
- 解密结果若不是有效 UTF-8，会按十六进制展示并提示
- 密钥、IV、明文不写入 `localStorage`，刷新即清空

### 时间戳

- 当前时间实时刷新（可暂停），以紧凑网格展示秒级、毫秒级、本地时间与 UTC
- 时间戳 → 时间：按位数自动识别 10 位=秒、13 位=毫秒、16 位=微秒，也可手动指定
- 时间 → 时间戳：输 `2026-11-19 22:03:34`、`2026/11/19`、`2026-11-19T14:03:34Z` 等格式，可选择输入时区
- 输出**秒级、毫秒级**、本地时间（含星期与时区偏移）、ISO 8601、UTC、RFC 2822、相对时间
- 严格校验：不存在的日期（如 `2026-02-29`）、`24:00`、夏令时空档都会报错，不会静默进位
- 支持 1970 年之前的负时间戳；时区换算基于 `Intl.DateTimeFormat`，无需时区数据库
- 值区域采用「主值 + 副行」两行布局并按需换行，**长时区名与毫秒不会被截断**

### JWT 解码 / 签名 / 验签

工具内分「签名 / 验签 / 解码」三种模式，解码模式不碰 WebCrypto，`file://` 下也能用。

**解码**

- 自动去掉 `Bearer ` 前缀，解码 Header 与 Payload 并格式化展示
- 展示 `alg` / `typ` / `kid`，把 `exp` / `iat` / `nbf` 转成本地时间并标注是否过期、是否生效
- 签名段只显示字节数，并明确提示**未验签**

**签名 / 验签**

- 算法：HS256/384/512（HMAC 密钥）、RS256/384/512（PKCS#8 / SPKI PEM，也接受 PKCS#1 与证书）
- 签名前可用「加 exp」一键写入 `iat` / `exp`；验签会同时校验时间声明
- 篡改 Payload 或换错密钥都会明确给出「签名无效」，不会静默通过

> 解码模式只做展示，不证明 token 可信；要确认可信必须用密钥或公钥校验签名。

### UUID / 随机串

- UUID v4：批量 1–100 条，可选大写、去掉连字符
- NanoID 风格：自定义字符集与长度，使用拒绝采样避免取模偏差
- 随机密码：可选小写、大写、数字、符号，保证每类至少出现一个后打乱
- 随机源为 `crypto.getRandomValues`；不可用时直接报错，不会退回可预测的 `Math.random`

### 正则测试

- 修饰符 `i`（忽略大小写）、`m`（多行）、`s`（dotAll）、`u`（Unicode）、`y`（粘性）、`g`（全局），一键开关
- 支持 `/pattern/flags` 斜杠写法，会自动拆出正则与修饰符
- 始终列举全部匹配（内部按全局查找），高亮显示并列出位置、匹配文本、数字捕获组与命名组
- 正则非法时给中文提示，且不会清空已输入内容
- 替换：支持 `$1` `$&`` $` `` `$'` `$$` 与 `$<name>`，可单次或全部替换
- 拆分：按当前正则拆分文本并列出结果
- 示例库与语法速查表，可一键填充；当前正则可导出为 JavaScript / Java / Python 代码
- 零宽匹配会手动推进 `lastIndex`，不会死循环；文本上限 200K 字符，列表最多显示 200 条、最多记录 1000 条匹配

> JavaScript 正则无法中断执行，复杂的嵌套量词（如 `(a*)*`）仍可能让页面卡住，这是语言限制，请避免对超长文本使用高回溯风险的正则。

### 进制与文本

- **进制转换**：输入支持负号与 `0x` / `0b` / `0o` 前缀，输出 2/8/10/16/36 进制；使用 `BigInt` 解析，64 位以上整数不丢精度
- **文本格式化**：
  - 命名：`camelCase`、`PascalCase`、`snake_case`、`kebab-case`、`CONSTANT_CASE`
  - 大小写：全大写、全小写、标题格式
  - 行处理：去首尾空白、去空行、去重行、行排序、反转行
  - 统计：字符、字节、行、词；中文等 CJK 字符原样保留

### 便签

**文档管理**

- 多文档标签页：新建、重命名、复制、删除、切换，最多 30 个
- 侧栏列表可按**更新时间 / 名称 / 长度**排序，选择会被记住
- **锁定便签**：锁定后编辑器只读，标签与列表都会显示锁标记，避免误改；锁定状态写入本机
- 自动保存到 `localStorage`（约 600ms 防抖），`Ctrl/⌘ + S` 立即保存，刷新或关页面都不丢；顶栏有「已保存 / 未保存」状态点

**编辑**

- **行号 + 语法着色**：JavaScript / SQL / JSON / Java / Python / XML / CSS / Markdown / Shell / Properties 共 10 种语言，可随时切换
- **撤销 / 重做**：`Ctrl/⌘ + Z` 与 `Ctrl + Y`（或 `Ctrl/⌘ + Shift + Z`），工具栏与顶栏都有按钮；切换便签时历史栈独立，不会把别的便签内容撤回来
- 当前行在行号栏高亮；`Tab` 缩进两个空格，`Shift + Tab` 反缩进，选中多行时整块缩进
- **点击行号选中整行**
- **行操作**：上移行、下移行、复制行、删除行、注释 / 取消注释（按语言自动选 `//`、`--`、`#` 或 `<!-- -->`），支持多行选区；快捷键 `Alt + ↑/↓`、`Ctrl + D`、`Ctrl + /`、`Ctrl + Shift + K`
- 可切换自动换行与行号显示

**查找与检索**

- **查找高亮**：`Ctrl/⌘ + F` 查找、`Ctrl/⌘ + H` 替换，命中在编辑器里真实着色，当前命中单独强调；`Enter` / `Shift + Enter` 跳转时编辑器会跟着滚动
- **跨便签搜索**：侧栏搜索框一次搜全部便签的名称与内容，结果按「便签名 · 第 N 行」列出带上下文的片段，点一下即跳到对应便签、选中该处并同步打开查找条；结果超过 80 条会提示剩余数量
- 全部替换会先确认，完成后提示替换数量

**导入导出**

- 导入本地文本文件为新便签（自动猜语言）
- 导出当前便签，扩展名按语言决定（`.md` / `.sql` / `.json` / `.txt`）
- **全部导出**为一个 JSON 备份文件，可再**全部导入**合并回来（按 id 与名称去重，冲突时生成「副本」）

**统计**

- 实时统计字符、词、行、字节、选中字符数，并估算阅读时间（约 400 字 / 分钟）
- 内容只存在本机浏览器，不上传

### 接口调试

Postman 风格的接口调试工具，数据保存到磁盘文件而不是浏览器存储。

**集合与文件夹**

- 左侧「请求集合」支持**文件夹分组**：新建、重命名、删除、折叠 / 展开，文件夹头显示内嵌请求数
- 用工具栏的文件夹按钮新建；文件夹上右键可「重命名 / 在此新建请求 / 删除」
- **拖拽**：把请求拖到文件夹头即归档，拖到列表空白处即移出；文件夹之间也可拖动排序
- 删除文件夹不会删请求，里面的请求会落到「未分组」
- 搜索会跨文件夹命中并自动展开匹配项

**请求**

- 方法 `GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS`，URL 支持 `{{变量}}`
- `Params / Headers / Body / Auth / 脚本` 五个面板，键值行可勾选启停、增删
- Body 支持 raw（JSON / 文本，可选 Content-Type）、`form-data`、`x-www-form-urlencoded`
- `Ctrl/⌘ + Enter` 发送，`Ctrl/⌘ + S` 保存，`Ctrl/⌘ + F` 聚焦 URL；发送中可取消

**认证**

| 类型 | 说明 |
|---|---|
| None | 不附加认证 |
| Bearer | 直接把 token 放 `Authorization: Bearer` |
| Basic | 用户名 + 密码，自动 base64 |
| **API Key** | 自定义 Key 名称与值，可选放 Header 或 Query |
| **JWT** | 本地签发 HS256 JWT，payload 支持 `{{变量}}`，可自动加 `iat` / `exp` |
| **AWS v4** | AWS Signature V4 签名，支持 Region / Service / STS Session Token |

Headers 里手写的 `Authorization` 优先，不会被认证设置覆盖。API Key / JWT / AWS v4 由服务端计算，会自动切到代理模式。

**脚本（Pre-request / Tests）**

服务端 `vm` 沙箱执行，2 秒超时，只运行可信脚本。可用 `pm.*` 与 CryptoJS：

```js
// Pre-request：动态签名
var ts = String(Date.now());
pm.variables.set("sign", CryptoJS.MD5("secret" + ts).toString());
pm.request.headers.add({ key: "X-Sign", value: "{{sign}}" });

// Tests：断言 + 提取变量
pm.test("状态 200", () => pm.response.to.have.status(200));
pm.test("业务码为 0", () => pm.expect(pm.response.json().code).to.eql(0));
pm.environment.set("token", pm.response.json().data.token);   // 供后续请求使用
```

支持的 `pm` 子集：

| 对象 | 方法 |
|---|---|
| `pm.variables` | `get` / `set` / `unset` / `has` / `toObject`，取值优先级 local > environment > globals |
| `pm.environment` / `pm.globals` | `get` / `set` / `unset` / `has` / `clear` / `toObject` |
| `pm.request` | `url` / `method`（可读写）、`headers.add / upsert / remove / get / has / all`、`body.raw` |
| `pm.response` | `code` / `status` / `responseTime` / `size` / `headers.*` / `text()` / `json()` / `to.have.*` / `to.be.*` |
| `pm.test` / `pm.expect` | 断言；`expect` 支持 `eql` `equal` `above` `below` `least` `most` `closeTo` `a` `include` `property` `lengthOf` 与 `.not` `.to` `.be` 链 |
| 内置 | `CryptoJS`（MD5/SHA1/SHA256/SHA512 与 Hmac，Hex/Base64/Utf8/Latin1 编码）、`console.log`、`uuid()`、`btoa` / `atob` |

脚本结果在响应区的 **Tests** 页签：逐条断言红绿、失败原因、`console` 输出；有失败时页签标红。Pre-request 失败会中断请求并显示原因。

**响应**

- 状态码带颜色、耗时、体积，并标注是「代理」还是「直连」
- `Pretty`（JSON 自动美化）、`Raw`、`Preview`、`Headers` 四个视图
- Preview 用 `sandbox=""` 的 iframe 渲染，响应里的脚本不会执行；所有文本都走 `textContent`，不做 HTML 拼接

**保存**

- 工作区包含请求集合、环境变量、全局变量、当前选中请求与最近 50 条历史
- `保存` 写入当前用户的 `data/users/<用户名哈希>/api-client-workspace.json`（服务端「临时文件 + rename」原子写入；本地单用户模式下仍是 `data/api-client-workspace.json`）
- `重新载入` 丢弃未保存改动重新读取；`导出 / 导入` 走普通 JSON 文件，可离线备份
- 该数据文件已加入 `.gitignore`，避免把 token / 密码提交进仓库

**环境变量**

- 顶部选择环境，`{{name}}` 在 URL、Params、Headers、Body、Auth 中统一替换
- 全局变量对所有环境生效，同名时环境变量优先
- 尚未新建环境时写环境变量会被拦下并提示，不会静默丢失

**代理**

- 勾选「经本地代理发送」后请求经 `POST /api/proxy` 转发，绕过浏览器 CORS
- 代理拒绝非 http/https、本机、内网、链路本地（含云元数据 `169.254.169.254`）与解析到内网的域名
- 不跟随重定向、30 秒超时、请求与响应各限 32 MB
- 取消发送只会中断浏览器到代理这一段，已发出的上游请求不会被收回

**与 Postman 的差异**

已覆盖：文件夹分组与拖拽、请求方法、URL / Params / Headers / Body、六种认证（含 API Key / JWT / AWS v4）、Pre-request 与 Tests 脚本、多环境变量与全局变量、响应美化 / 原文 / 预览 / 响应头、断言结果、请求历史、导入导出、取消与超时、代理绕过 CORS。

尚未实现（按需再补）：

| 能力 | 说明 |
|---|---|
| 集合级变量与继承 | 目前只有全局 + 环境两级 |
| Cookie 管理 | 不维护 cookie jar，每次请求独立 |
| 请求链编排（Runner） | 可以靠 Tests 里 `pm.environment.set` 手动串，但没有批量运行器 |
| 文件上传 | `form-data` 只支持文本字段 |
| OAuth 2.0 / Digest / NTLM / Hawk | 认证暂到 API Key / JWT / AWS v4 |
| JWT RS256 / ES256 签名 | 仅支持 HS256 |
| 从请求生成代码 | 可用同项目的 `cURL ↔ 代码` 工具 |
| 导入 Postman v2.1 collection | 不支持 |
| 团队协作与同步 | 数据是本机单文件 |

### 颜色转换

左侧是拾色器，右侧是取值与方案，任何一处改动都会立刻同步到其他位置。

- **取色面**：横轴饱和度、纵轴明度，点拖即可选中；灰色时保留原色相，拖明暗不会让色相跳回 0
- **色相 / 透明度滑杆**：真彩渐变色带 + 可键盘操作的透明 range，`0%` 全透明、`100%` 不透明
- **通道直改**：HEX / RGB / HSL / HSV / CMYK 五组数字框，改任意一个通道整组生效，每组的复制按钮复制对应 CSS 语法
- **明暗刻度**：按当前色相生成 50–900 十级，点击即取值，可直接当 Tailwind 调色板参考
- **配色方案**：基色、互补、类似 ±30°、三角 +120° / +240°，点击复制 HEX
- **对比度**：WCAG 2.1 实时算出比值，并给出正文 AA/AAA、大字 AA/AAA 四档结论；示例区直接用当前前景 / 背景色渲染
- 支持「屏幕取色」（`EyeDropper`，Chrome / Edge）、随机配色、最近使用色，以及 `#RRGGBB` / `rgb()` / `hsl()` / `hsv()` / `cmyk()` / 颜色名多种输入

### CSS 渐变生成器

- **三种类型**：线性（角度 0–360）、径向（`circle at 50% 50%`）、锥形（`from Xdeg at 50% 50%`）
- **色标编辑**：每个色标有取色器、HEX 输入、位置滑杆；点「添加」在末尾两色之间插入，删除时至少保留两个
- 拖动位置时先只刷新预览，停手 700ms 后按位置重排，避免行在拖动中跳动
- **7 组预设**：天蓝→靛紫、日落、极光、翡翠、玻璃高光、霓虹径向、色相环
- 输出 CSS / Tailwind（`bg-[…]`，空格转下划线）/ React `style` 对象，底部色标胶囊点击即复制单个 HEX

### CSS 阴影与圆角

- **多层阴影**：每层独立调 X / Y / 模糊 / 扩散 / 不透明度与颜色，可标记内阴影，最多叠任意层
- **7 组阴影预设**：柔和、卡片、浮层、内阴影、双层立体、彩色光晕、霓虹描边
- **圆角**：勾选「四角联动」时统一调整，取消后左上 / 右上 / 左下 / 右下各自独立；8 组预设含对话气泡、叶子、不规则
- 生成时会自动压缩重复值：四角相同输出 `12px`，对角相同输出 `12px 8px`
- 输出 CSS / Tailwind / React，棋盘格舞台实时预览

### 图片调色板提取

- **算法**：先把像素聚成 5 bit/通道的直方图桶，再按像素量加权做中位切分，渐变里占比小的颜色不会被大色块吞掉
- 色数 2–16 可调；排序支持按占比、按明度、按色相
- 输出四选一：CSS 变量（`--palette-1…n`）、Tailwind `theme.extend.colors`、带 rgb / hsl / 占比的 JSON、纯 HEX 列表
- 每个色块显示 HEX、占比与色相，点击复制；采样前把图缩到 220px 边长，大图也不卡

### 色盲模拟

- 用 Machado 2009 严重度 1.0 矩阵模拟红色盲（Protanopia）、绿色盲（Deuteranopia）、蓝色盲（Tritanopia）、全色盲（Achromatopsia）
- 每个颜色上下两块：上为模拟后颜色，下为原始色块 + `原色 → 模拟色`
- 自动两两比较模拟后的 ΔE，低于 26 的列为「区分度偏低」并排序，最多列 8 对
- 内置 8 个常用色示例，可加 / 删 / 改名 / 手改 HEX，上限 12 色
- 报告可一键复制，包含每种颜色的模拟结果与低区分度清单

### 图片 Base64

**图片 → Base64**

- **批量**：多选或一次拖入多张，顶部胶囊切换当前图片，每张带缩略色块，可单独移除
- **先转码再编码**：可选保持原格式 / 转 JPEG / 转 WebP / 转 PNG，并调质量，转完再编码，体积直接减半以上
- **11 种输出片段**：DataURL、纯 Base64、CSS、SCSS（自动生成变量名）、HTML（带 width/height）、JSX、Vue、Markdown、JSON、SQL（INSERT，已转义单引号）、XML
- **Base64 选项**：每行 64 / 76 字符换行，URL-safe 变体（`-` `_`、去 padding）
- **内联适用性判断**：根据 DataURL 字符数给出「适合内联 / 体积偏大 / 建议独立文件」三档结论
- 「复制全部 / 导出全部」按当前标签批量产出，文件名自动标注

**Base64 → 图片**

- 粘贴 DataURL 或裸 Base64 即可预览；没有 `data:` 前缀时按**文件魔数**识别真实格式（PNG / JPEG / GIF / WebP / BMP / ICO / AVIF），不再一律当 PNG
- 声明的 MIME 与真实魔数不一致时会明确提示
- 可直接下载还原成图片文件

### 去水印

- 在图上拖拽框出要擦掉的文字或标志，也可拖动八向把手调整选区
- **六种修复方式**：
  - **智能擦除（默认）** —— 只识别并替换偏离局部背景的水印像素，背景里的图案 / 纹理原样保留；可调**阈值**（默认 18）与检测方向（深色 / 浅色 / 双向）
  - 环带修复 —— 取选区外一圈环带的平均色整块覆盖，适合纯色 / 渐变背景
  - 环形中值 —— 取选区外一圈像素的中值，适合纹理背景上的小水印
  - 邻近克隆 —— Shift + 点击设置取样点，再从该偏移复制像素覆盖；取样点落在选区内时自动改到选区上方
  - 模糊羽化 —— 把选区糊掉并羽化边缘
  - 纯色填充 —— 用指定颜色覆盖，可调羽化
- 可多次框选、多次应用，每次都记入操作记录；**撤销 / 重做** 完整恢复像素与记录
- 右侧拖动分隔条对比「修复前 / 修复后」，输出 PNG
- 所有计算在 Canvas 本地完成；超大图会等比缩小到 400 万像素内并提示

### 图片裁剪

- 画布上直接**拖拽移动**裁剪框，或拖八个把手缩放；也可以在右侧 X / Y / 宽 / 高 数字框精确输入
- 8 种比例：自由、1:1、4:3、3:4、16:9、9:16、3:2、2:1；锁定后改宽高会按比例联动
- 4 组尺寸预设：头像 512、网页横幅 1200×400、封面 900×383、朋友圈 1080×1080，预设可同时设置圆形
- 旋转 90°（左右各一）、水平 / 垂直翻转，旋转后自动重设裁剪框到中央
- **圆形裁剪**用于头像；选 JPEG / WebP 时多出背景色选项，透明区域会用该色填充
- 输出 PNG / JPEG / WebP + 质量滑杆，文件名自动带裁剪尺寸，如 `photo-crop-480x480.png`
- 画布有三分线与棋盘格，框外压暗；导出预览与统计实时更新

### 图片压缩 / 格式转换

- **批量**：多选 / 多拖，左侧缩略图带体积角标，右侧批量表逐行显示 `原名 原大小 → 输出大小 节省%`，点任意行切到该图
- **5 组预设**：网页 1600 / 社交 1080 / 缩略 480 / 头像 256 / 原尺寸
- **质量滑杆** 30–100，仅 JPEG / WebP 生效；PNG 时自动隐藏并提示无损
- **限体积**：填目标 KB 后先二分质量逼近，仍超标则按面积等比缩放并最多迭代 4 次，直到命中目标或触底
- **拖动对比**：上下叠放原图与输出图，拖中间分隔条看差异
- **体积条** + 结论条：显示压缩率，并在 PNG→JPEG 丢透明、未压小等情况下给出提示
- 输出文件名自动带目标尺寸，如 `photo-480x320.webp`；「下载全部」逐个触发下载

## 自检

打开 `tests.html` 可以跑完整自检，覆盖：

- Base64 / Hex / Base64URL / PKCS#7 往返与非法输入
- MD5 RFC 1321 全向量、SHA-1/256/384/512 与 HMAC（RFC 4231）标准向量
- AES-CBC（NIST SP 800-38A）、AES-CTR（NIST F.5.1）、AES-GCM（NIST 用例，含 tag 校验）
- SQL 格式化的 token 序列不变性与幂等性、注释安全性，**8 种方言各跑一遍**
- SQL 方言表完整性、别名解析、方言自动识别
- SQL 语法检查：未闭合字符串 / 注释 / 括号、尾逗号、子句顺序、`JOIN` 缺 `ON`、`INSERT` 缺 `VALUES`、无 `WHERE` 的全表操作、方言差异提示、诊断排序与偏移范围
- 日期解析、时区换算、时间戳单位识别、BigInt 进制、命名转换、JWT 解码
- 语法着色：HTML 转义安全、还原原文、10 种语言的方言识别

页面顶部显示「通过 X 项 · 失败 Y 项」，失败项会列出期望值与实际值；`<title>` 也会变成 `PASS/FAIL`，便于自动化检查。全部用例都是标准测试向量，或与浏览器原生实现交叉验证。

命令行另有 `npm run check`（无需安装依赖）：对所有 JS 做语法检查，并校验 `js/tools-manifest.js` 的 id、文件是否存在、以及是否有工具脚本漏登记。

`server.js` 的接口也可手动验证（服务启动后）：

```powershell
curl http://127.0.0.1:8080/api/health
curl http://127.0.0.1:8080/api/workspace
```

`npm test` 额外跑服务端单元测试（无需安装依赖）：

- `scripts/pm-runtime.test.js`：`pm` 兼容层、断言链、CryptoJS 与 Node `crypto` 对拍、死循环超时、沙箱隔离、日志截断
- `scripts/auth.test.js`：API Key、JWT 签发与验签、AWS SigV4 官方测试向量、错误分支

## 文件结构

```text
dataUtils/
├── index.html            # 外壳：侧边栏（品牌 / 导航 / 底部操作）、JSON 视图、JS 挂载点
├── server.js             # 本地服务：静态托管 + /api/workspace + /api/proxy + /api/auth（零依赖）
├── tests.html            # 纯前端自检页（标准测试向量）
├── package.json          # npm start / check / test，无第三方依赖
├── scripts/check.js      # 语法检查 + 工具清单完整性检查
├── scripts/pm-runtime.js # Postman 风格脚本沙箱（vm + pm.* + CryptoJS）
├── scripts/auth.js       # API Key / JWT / AWS SigV4 计算
├── scripts/pm-runtime.test.js # 沙箱单元测试
├── scripts/auth.test.js  # 认证单元测试
├── data/
│   ├── api-client-workspace.example.json # 接口调试工作区模板
│   └── api-client-workspace.json         # 实际数据（已 gitignore）
├── css/
│   ├── style.css         # 设计变量、JSON 工具样式
│   ├── shell.css         # 外壳布局、侧边导航、通用工具组件
│   ├── enhance.css       # 语法配色、查找条、分段按钮、行布局修正、便签编辑器
│   ├── premium.css       # 质感增强层（高对比面板、光晕与阴影）
│   ├── theme-overrides.css # macOS 风格主题、多套配色、铺满布局修正
│   └── api-client.css    # 接口调试工具专用布局
└── js/
    ├── tools-manifest.js # 工具元数据清单（脚本按需加载的依据）
    ├── toolbox.js        # 工具注册表、hash 路由、通用 UI、全局查找
    ├── app.js            # JSON 工具交互与渲染
    ├── json-tools.js     # JSON 解析 / 序列化 / 统计
    ├── data/
    │   ├── git-data.js / windows-data.js / docker-data.js
    │   └── linux-data.js # 大体积命令数据，随对应工具按需加载
    ├── lib/
    │   ├── bytes.js      # UTF-8 / Hex / Base64 / PKCS#7 / 安全随机数
    │   ├── md5.js        # 纯 JS MD5
    │   ├── date-format.js# 严格日期解析、时区格式化、相对时间
    │   ├── sql-format.js # SQL tokenizer + 格式化 / 压缩（按方言）
    │   ├── sql-dialects.js # 16 种数据库方言的关键字 / 类型 / 函数 / 运算符与识别
    │   ├── sql-lint.js   # SQL 语法检查（启发式，带行列号与修复建议）
    │   ├── history.js    # 通用撤销 / 重做（含全局快捷键）
    │   ├── text-mirror.js # 文本域镜像层：查找高亮与错误波浪线
    │   ├── completer.js  # 文本域关键字提示补全弹层
    │   ├── webcrypto.js  # WebCrypto 封装与错误归一化
    │   ├── radix.js      # BigInt 任意进制解析与输出
    │   ├── text-case.js  # 命名风格与行级文本处理
    │   ├── jwt.js        # JWT 分段解码（自检页复用）
    │   ├── syntax.js     # 10 种语言的语法着色（sticky 正则扫描）
    │   ├── codeview.js   # 带行号的只读 / 可编辑代码视图
    │   └── finder.js     # 通用查找替换控制器
    └── tools/
        ├── encode.js  ├── hash.js   ├── crypto.js
        ├── timestamp.js ├── jwt-sign.js ├── sql.js
        ├── uuid.js    ├── regex.js  ├── text.js
        ├── notes.js   ├── git.js
        ├── api-client.js # 接口调试工具
        ├── linux.js   └── windows.js
```

## 实现说明

- **零依赖**：不引用任何第三方库、字体或 CDN，断网可用；`server.js` 只用 Node 内置模块
- **无构建**：全部为普通 `<script>`，`js/lib/*` 采用 UMD 包装，既能在浏览器挂到全局，也能被 Node `require` 用于测试
- **统一入口**：`npm start` 启动本地服务，磁盘保存与代理走 `/api/*`；除「接口调试」外的工具不需要服务端参与
- **脚本沙箱**：`scripts/pm-runtime.js` 用 `vm` 执行 Pre-request / Tests，超时 2 秒、脚本上限 64 KB、日志上限 100 条；沙箱内没有 `require` / `process`，`console.log` 会被收集而不是打到服务端终端
- **认证本地计算**：API Key、JWT（HS256）、AWS SigV4 都在服务端用 `crypto` 计算，不联网、不向第三方发送凭据
- **数据落盘**：`/api/workspace` 写临时文件再 `rename`，避免写一半损坏；数据文件不参与静态托管，也不提交 git
- **代理防护**：只接受 http/https，拦截本机 / 内网 / 链路本地与解析到内网的域名，不跟随重定向，限大小与超时
- **认证在代理链路内完成**：签名与 JWT 在服务端计算后再发出，前端不会把密钥拼进 URL 或日志
- **静态防护**：拒绝目录穿越与任何以 `.` 开头的文件或目录，`data/` 不对外
- **工具脚本按需加载**：启动时只读取 `js/tools-manifest.js` 里的元数据渲染导航，首次打开某个工具时才注入它的脚本；命令参考类工具的大体积数据放在 `js/data/`，由清单的 `extra` 在 UI 脚本前加载（`linux.js` 还会先加载 `linux-ext.js`）
- **路由与懒挂载**：`toolbox.js` 提供注册表与 hash 路由，每个工具的 `mount()` 只在首次进入时执行一次，切换工具只切换 `hidden`，输入内容与滚动位置都会保留；工具合并后旧 id 可在 `ALIASES` 里登记，旧收藏链接会自动跳到新地址
- **统一主操作**：工具声明 `run()` 后自动获得 `Ctrl/⌘ + Enter`
- **统一查找**：工具声明 `find(options)` 后自动获得 `Ctrl/⌘ + F`；返回 `false` 表示「不处理」，由外壳兜底挂到视图里第一个可编辑文本域。文本域的高亮由 `text-mirror.js` 叠一层排版一致的透明文本实现，不干扰输入、选区与滚动
- **统一撤销**：`history.js` 给每个文本域一份独立历史栈并接管 `Ctrl+Z / Ctrl+Y`；工具只要 `Toolbox.setHistoryTarget(id, textarea)` 登记主文本域，工具内按钮就作用于它。按钮状态用事件订阅更新，不再定时轮询
- **状态隔离**：每个工具在 `mount()` 内创建私有状态，工具之间不共享 DOM 或变量
- **错误隔离**：某个工具挂载失败会降级为该工具的提示，不影响其它工具与 JSON 页
- **缓存参数**：CSS 用各自文件后的 `?v=`；按需加载的工具脚本统一使用 `window.TOOLBOX_ASSET_VERSION`，改动后递增即可绕过缓存

新增一个工具的步骤：在 `js/tools/` 下新建脚本并调用 `Toolbox.register({ id, group, title, desc, icon, mount, run, find })`，再在 `js/tools-manifest.js` 里补一条 `{ id, group, title, desc, icon, keywords, shortcuts, file }`；**不要再**在 `index.html` 里单独引入该脚本。样式优先复用 `shell.css` / `enhance.css` 中的 `t-*`、`seg`、`code-view` 组件与 `style.css` 中的 `.btn` / `.mini` / `.tab`。

需要行号或彩色输出时，用 `Toolbox.ui.codeView({ language, value })` 或 `codeEditor(...)`；需要查找替换时，用 `Finder.attach(host, { targets, label })` 并在工具的 `find` 里返回 `controller.show(replace)`。

## 隐私与安全

- 除「接口调试」外，所有计算都在浏览器本地完成，工具不会发起网络请求
- 加密密钥、IV、明文、JWT 原文、SQL 与 JSON 内容都不会写入 `localStorage`；只有主题、分栏比例、JSON 草稿、工具选项与**便签内容**会保存
- 便签内容存在本机浏览器的 `localStorage` 里，明文可读；不要在便签里长期存放密码或密钥，公用电脑上用完请删除
- 「接口调试」按你的要求把请求集合、环境变量、历史写入当前用户的工作区文件（`data/users/<用户名哈希>/api-client-workspace.json`），**明文保存**，且已加入 `.gitignore`。分享或提交前请确认其中没有真实 token / 密码
- 接口调试只在 `npm start` 后可用保存与代理；未启动服务时状态栏会明确提示，仍可通过「导出 / 导入」管理数据
- **脚本沙箱只防误操作，不是安全边界**：`Pre-request` / `Tests` 脚本在你本机的 Node 进程里运行，只应执行你自己写的或可信来源的脚本，不要直接粘贴来历不明的 collection 脚本
- **API Key / JWT 密钥 / AWS 凭据** 会随请求一起写入当前用户的工作区文件（明文），该文件已 gitignore
- MD5 / SHA-1 仅用于校验，不适合密码或签名
- CBC 不提供完整性校验，需要防篡改时请选 GCM
- JWT 工具的「解码」模式不验签，不要用它判断 token 是否可信；需要校验时切到「验签」并填入密钥或公钥
- 剪贴板「粘贴」按钮需要浏览器授权，仅在用户点击时读取

## 已知限制

- 不做 RSA / EC 非对称加解密，不做 AES-ECB、DES/3DES、RC4（WebCrypto 不支持，需额外自研实现）
- GCM 暂不支持 AAD
- JWT 只支持 HS256/384/512 与 RS256/384/512，不支持 ES / PS / EdDSA；验签不检查 `aud` / `iss`
- SQL 工具不绑定具体方言，也不做语义校验；`#` 仅在行首或后跟空白时视为注释（避免与 PostgreSQL 的 `#` 运算符冲突）
- 正则测试无法中断超长回溯，请控制文本长度与正则复杂度
- WebCrypto 相关功能依赖安全上下文（`http://127.0.0.1` 或 https）
- **接口调试不跟随重定向**：3xx 会作为响应返回，需要时请改填最终地址
- **代理不能访问内网与本机**，这是有意的 SSRF 防护；确需调试本地接口请关闭代理走直连（受 CORS 约束）
- 取消请求只中断浏览器到代理的连接，服务端已发出的上游请求不会被收回
- 浏览器直连时读不到 `Set-Cookie` 等受保护响应头，只有代理模式能拿到更完整的响应头
- 脚本沙箱的 `setTimeout` 被禁用，异步代码只能用 `await`；总执行时间仍受 2 秒上限约束
- JWT 只签发 HS256；需要 RS256 / ES256 请用同项目的「JWT 解码 / 签名」工具
- AWS SigV4 支持 S3 与通用 AWS 服务，但不处理分块上传（chunked upload）与预签名 URL 生成

## 浏览器支持

在 Chrome / Edge 桌面与 390px 窄屏下验证，使用 ES2015+ 与 WebCrypto；不支持 IE。核心工具（JSON、Base64、SQL、时间戳、进制）在较旧浏览器中也可工作，加密与摘要功能需要 WebCrypto。
