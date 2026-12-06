/* curl.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 curl.js 之前载入，挂到 window.CurlData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '基础请求', '请求方法', '请求头与数据', '认证', '文件上传下载',
    '响应控制', '重定向与代理', 'HTTPS 与调试', '常用片段',
    '超时与重试', 'HTTP 版本', '其他'
  ];

  var COMMANDS = [
    {
      cmd: 'curl URL',
      title: '发起 GET 请求',
      cat: '基础请求',
      desc: '最基础用法，默认 GET 并把响应体输出到 stdout。URL 含 & 时记得加引号。',
      usage: 'curl [options] URL',
      example: 'curl https://example.com\ncurl "https://api.example.com/users?page=1&size=20"\ncurl -s https://example.com | head',
      tags: ['GET', '请求', '基础', 'http']
    },
    {
      cmd: 'curl -s',
      title: '静默模式',
      cat: '响应控制',
      desc: '不显示进度和错误信息，只输出响应体。-S 配合 -s 在出错时仍显示错误；脚本中常用 -sS。',
      usage: 'curl -s URL',
      example: 'curl -s https://example.com\ncurl -sS https://example.com\ncurl -s -o /dev/null -w "%{http_code}\\n" https://example.com',
      tags: ['silent', '静默', '脚本', '错误']
    },
    {
      cmd: 'curl -f',
      title: 'HTTP 错误时失败',
      cat: '响应控制',
      desc: 'HTTP 状态码 >= 400 时返回非 0 退出码，便于脚本判断。--fail-with-body 仍保留响应体。',
      usage: 'curl -f URL',
      example: 'curl -fsS https://api.example.com/health\ncurl --fail-with-body https://api.example.com\n\nif ! curl -fsS https://api.example.com >/dev/null; then\n  echo "request failed"\nfi',
      tags: ['fail', '状态码', '脚本', '错误']
    },
    {
      cmd: 'curl -o / -O / -OJ',
      title: '保存响应',
      cat: '文件上传下载',
      desc: '-o 指定文件名；-O 用 URL 最后一段作为文件名；-J 配合 -O 使用 Content-Disposition 文件名。',
      usage: 'curl -o file URL / curl -O URL',
      example: 'curl -o page.html https://example.com\ncurl -O https://example.com/file.zip\ncurl -OJ https://example.com/download?id=1\ncurl -o - https://example.com | head',
      tags: ['下载', '保存', '文件名', 'output']
    },
    {
      cmd: 'curl -L',
      title: '跟随重定向',
      cat: '重定向与代理',
      desc: '默认不跟随 3xx；-L 自动跟随，--max-redirs 限制次数。',
      usage: 'curl -L URL',
      example: 'curl -L https://example.com\ncurl -L --max-redirs 3 https://example.com\ncurl -sIL https://example.com',
      tags: ['重定向', 'redirect', '3xx', '跟随']
    },
    {
      cmd: 'curl -I',
      title: '只获取响应头',
      cat: '响应控制',
      desc: '发送 HEAD 请求，只显示响应头。排查状态码、缓存、服务器类型很方便。',
      usage: 'curl -I URL',
      example: 'curl -I https://example.com\ncurl -sI https://example.com | head\ncurl -I -X GET https://example.com',
      tags: ['HEAD', '响应头', '状态码', '排查']
    },
    {
      cmd: 'curl -X',
      title: '指定请求方法',
      cat: '请求方法',
      desc: '显式指定 GET/POST/PUT/PATCH/DELETE/OPTIONS 等。GET 用 -G 更合适；POST 通常直接用 -d。',
      usage: 'curl -X METHOD URL',
      example: 'curl -X GET https://api.example.com/users\ncurl -X DELETE https://api.example.com/users/1\ncurl -X PUT -H "Content-Type: application/json" -d "{\\"name\\":\\"a\\"}" https://api.example.com/users/1',
      tags: ['method', 'PUT', 'DELETE', 'PATCH']
    },
    {
      cmd: 'curl -H',
      title: '添加请求头',
      cat: '请求头与数据',
      desc: '可多次使用。JSON 请求要设置 Content-Type；空值形式 -H "X: " 可删除默认头。',
      usage: 'curl -H "Header: value" URL',
      example: 'curl -H "Content-Type: application/json" https://api.example.com\ncurl -H "Accept: application/json" -H "X-Trace-Id: abc" https://api.example.com\ncurl -H "User-Agent: my-cli/1.0" https://example.com',
      tags: ['header', '请求头', 'JSON', 'Content-Type']
    },
    {
      cmd: 'curl -d',
      title: '发送表单数据',
      cat: '请求头与数据',
      desc: '默认 Content-Type 为 application/x-www-form-urlencoded，并自动转为 POST。可重复 -d 拼接。',
      usage: 'curl -d "k=v&k2=v2" URL',
      example: 'curl -d "username=alice&password=123" https://example.com/login\ncurl -d "a=1" -d "b=2" https://example.com\ncurl -d @data.txt https://example.com',
      tags: ['POST', '表单', 'data', 'urlencoded']
    },
    {
      cmd: 'curl --data-raw / --data-binary',
      title: '发送原始请求体',
      cat: '请求头与数据',
      desc: '--data-raw 不把 @ 当文件；--data-binary 原样发送文件内容（保留换行）。发送 JSON 常用。',
      usage: 'curl --data-raw \'{"a":1}\' URL',
      example: 'curl -H "Content-Type: application/json" --data-raw \'{"a":1}\' https://api.example.com\ncurl -H "Content-Type: application/json" --data-binary @body.json https://api.example.com\ncurl --data-binary @file.bin https://example.com/upload',
      tags: ['raw', 'binary', 'JSON', '请求体']
    },
    {
      cmd: 'curl --data-urlencode',
      title: '自动 URL 编码',
      cat: '请求头与数据',
      desc: '对表单值进行 URL 编码，避免空格、中文、特殊字符出错。可配合 -G 拼到 query。',
      usage: 'curl --data-urlencode "k=v" URL',
      example: 'curl --data-urlencode "q=hello world" https://example.com/search\ncurl -G --data-urlencode "q=中文 搜索" https://example.com/search\ncurl --data-urlencode "name=@name.txt" https://example.com',
      tags: ['urlencode', '编码', '中文', 'query']
    },
    {
      cmd: 'curl --json',
      title: '发送 JSON（简写）',
      cat: '请求头与数据',
      desc: 'curl 7.82+ 提供，自动设置 Content-Type: application/json 和 Accept，并发送数据。',
      usage: 'curl --json \'{"a":1}\' URL',
      example: 'curl --json \'{"name":"alice"}\' https://api.example.com/users\ncurl --json @body.json https://api.example.com/users\n\n# 旧版本等价写法\ncurl -H "Content-Type: application/json" -d \'{"a":1}\' URL',
      tags: ['json', 'POST', 'Content-Type', '简写']
    },
    {
      cmd: 'curl -F',
      title: '上传 multipart 表单',
      cat: '文件上传下载',
      desc: '模拟浏览器表单上传；@file 上传文件，type= 指定 MIME，filename= 指定文件名。',
      usage: 'curl -F "file=@path" URL',
      example: 'curl -F "file=@photo.jpg" https://example.com/upload\ncurl -F "file=@a.png;type=image/png" https://example.com/upload\ncurl -F "name=alice" -F "avatar=@a.png" https://example.com/profile',
      tags: ['multipart', '上传', 'form', '文件']
    },
    {
      cmd: 'curl -u',
      title: 'Basic 认证',
      cat: '认证',
      desc: '用户名:密码 进行 HTTP Basic 认证。密码含特殊字符时用引号；也可只写用户名，curl 会提示输入密码。',
      usage: 'curl -u user:pass URL',
      example: 'curl -u alice:secret https://api.example.com\ncurl -u alice https://api.example.com\ncurl -u "alice:p@ss" https://api.example.com',
      tags: ['basic', '认证', 'auth', '用户名']
    },
    {
      cmd: 'curl -H "Authorization: Bearer ..."',
      title: 'Bearer Token',
      cat: '认证',
      desc: '在请求头中携带令牌。避免把真实 token 写进命令历史，可从环境变量读取。',
      usage: 'curl -H "Authorization: Bearer $TOKEN" URL',
      example: 'curl -H "Authorization: Bearer $TOKEN" https://api.example.com/me\ncurl -H "Authorization: Bearer $(cat token.txt)" https://api.example.com\ncurl --oauth2-bearer "$TOKEN" https://api.example.com',
      tags: ['token', 'Bearer', '认证', 'OAuth']
    },
    {
      cmd: 'curl -b / -c',
      title: '发送与保存 Cookie',
      cat: '认证',
      desc: '-b 发送 cookie（字符串或文件）；-c 把响应 cookie 写入文件。会话调试常用。',
      usage: 'curl -b cookies.txt -c cookies.txt URL',
      example: 'curl -c cookies.txt https://example.com/login\ncurl -b cookies.txt https://example.com/profile\ncurl -b "session=abc; theme=dark" https://example.com\ncurl -b cookies.txt -c cookies.txt -L https://example.com',
      tags: ['cookie', '会话', 'session', '登录']
    },
    {
      cmd: 'curl -A / -e',
      title: 'User-Agent 与 Referer',
      cat: '请求头与数据',
      desc: '-A 设置 User-Agent；-e 设置 Referer。部分站点会校验这些头。',
      usage: 'curl -A "UA" -e "URL" TARGET',
      example: 'curl -A "Mozilla/5.0" https://example.com\ncurl -e "https://google.com" https://example.com\ncurl -H "User-Agent: my-cli/1.0" https://example.com',
      tags: ['User-Agent', 'Referer', 'header', '爬虫']
    },
    {
      cmd: 'curl -G',
      title: '把数据拼到 Query',
      cat: '请求方法',
      desc: '把 -d/--data-urlencode 的数据作为 query string 附加到 GET URL，而不是请求体。',
      usage: 'curl -G --data-urlencode "k=v" URL',
      example: 'curl -G --data-urlencode "q=hello world" https://example.com/search\ncurl -G -d "page=1" -d "size=20" https://api.example.com/users\ncurl -G --data-urlencode "q=中文" https://example.com/search',
      tags: ['GET', 'query', '参数', 'urlencode']
    },
    {
      cmd: 'curl --url-query',
      title: '追加 Query 参数',
      cat: '请求方法',
      desc: 'curl 7.87+，向 URL 追加查询参数，不改变请求方法；可多次使用。',
      usage: 'curl --url-query "k=v" URL',
      example: 'curl --url-query "page=1" --url-query "size=20" https://api.example.com/users\ncurl --url-query "q=hello world" https://example.com/search',
      tags: ['query', '参数', 'GET', 'url']
    },
    {
      cmd: 'curl -x',
      title: '使用代理',
      cat: '重定向与代理',
      desc: '通过 HTTP/HTTPS/SOCKS 代理访问；--proxy-user 指定代理认证；--noproxy 排除地址。',
      usage: 'curl -x proxy URL',
      example: 'curl -x http://127.0.0.1:7890 https://example.com\ncurl -x socks5h://127.0.0.1:1080 https://example.com\ncurl -x http://proxy:8080 --proxy-user user:pass https://example.com\ncurl --noproxy localhost,127.0.0.1 https://example.com',
      tags: ['proxy', '代理', 'socks5', '网络']
    },
    {
      cmd: 'curl -k',
      title: '忽略证书校验',
      cat: 'HTTPS 与调试',
      desc: '跳过 TLS 证书验证，仅用于自签名测试环境。生产环境不要使用，优先配置 --cacert。',
      usage: 'curl -k URL',
      example: 'curl -k https://localhost:8443\ncurl --insecure https://self-signed.example.com\ncurl --cacert ./ca.pem https://internal.example.com',
      tags: ['insecure', '证书', 'TLS', '自签名']
    },
    {
      cmd: 'curl --cacert',
      title: '指定 CA 证书',
      cat: 'HTTPS 与调试',
      desc: '使用自定义 CA 证书验证服务端；客户端证书用 --cert 和 --key。',
      usage: 'curl --cacert ca.pem URL',
      example: 'curl --cacert ./ca.pem https://internal.example.com\ncurl --cert client.pem --key client.key https://mtls.example.com\ncurl --cert-type P12 --cert client.p12:pass https://mtls.example.com',
      tags: ['CA', '证书', 'mTLS', '客户端证书']
    },
    {
      cmd: 'curl -v',
      title: '详细调试输出',
      cat: 'HTTPS 与调试',
      desc: '显示请求头、响应头、TLS 握手等过程。-vv 更详细；--trace 输出完整报文。',
      usage: 'curl -v URL',
      example: 'curl -v https://example.com\ncurl -v -X POST -d "a=1" https://example.com\ncurl --trace out.txt https://example.com\ncurl --trace-ascii out.txt https://example.com',
      tags: ['verbose', '调试', '握手', '报文']
    },
    {
      cmd: 'curl -w',
      title: '自定义输出信息',
      cat: '响应控制',
      desc: '用变量输出状态码、耗时、大小等。常配合 -o /dev/null 只看指标。',
      usage: 'curl -w "format" URL',
      example: 'curl -s -o /dev/null -w "%{http_code}\\n" https://example.com\ncurl -s -o /dev/null -w "code=%{http_code} time=%{time_total}s size=%{size_download}\\n" https://example.com\ncurl -s -w "\\n--- %{time_total}s ---\\n" https://example.com',
      tags: ['write-out', '状态码', '耗时', '指标']
    },
    {
      cmd: 'curl --retry',
      title: '失败重试',
      cat: '响应控制',
      desc: '对瞬时错误自动重试；--retry-delay 设置间隔，--retry-max-time 限制总时长，--retry-all-errors 包含 4xx/5xx。',
      usage: 'curl --retry 3 URL',
      example: 'curl --retry 3 https://api.example.com\ncurl --retry 5 --retry-delay 2 --retry-all-errors https://api.example.com\ncurl --retry 3 --retry-max-time 30 https://api.example.com',
      tags: ['retry', '重试', '网络', '稳定性']
    },
    {
      cmd: 'curl --max-time',
      title: '设置超时',
      cat: '响应控制',
      desc: '--max-time 限制整个请求；--connect-timeout 只限制连接阶段。脚本中建议都设置。',
      usage: 'curl --max-time 10 URL',
      example: 'curl --max-time 10 https://api.example.com\ncurl --connect-timeout 3 --max-time 15 https://api.example.com\ncurl -m 5 -sS https://api.example.com',
      tags: ['timeout', '超时', '连接', '脚本']
    },
    {
      cmd: 'curl --limit-rate',
      title: '限速下载',
      cat: '文件上传下载',
      desc: '限制传输速率，单位可带 k/m/g。避免占满带宽。',
      usage: 'curl --limit-rate 1m -O URL',
      example: 'curl --limit-rate 500k -O https://example.com/big.iso\ncurl --limit-rate 1m -o file.zip https://example.com/file.zip',
      tags: ['限速', '下载', '带宽', 'rate']
    },
    {
      cmd: 'curl -T',
      title: '上传文件',
      cat: '文件上传下载',
      desc: '使用 PUT 上传文件；配合 -C - 断点续传。FTP/SFTP/HTTP 均可。',
      usage: 'curl -T file URL',
      example: 'curl -T file.bin https://example.com/upload/file.bin\ncurl -T file.bin -u user:pass ftp://ftp.example.com/\ncurl -C - -T big.iso https://example.com/big.iso',
      tags: ['上传', 'PUT', '断点续传', 'FTP']
    },
    {
      cmd: 'curl -C -',
      title: '断点续传',
      cat: '文件上传下载',
      desc: '从已有文件大小处继续下载/上传。配合 -O 或 -o 使用。',
      usage: 'curl -C - -O URL',
      example: 'curl -C - -O https://example.com/big.iso\ncurl -C - -o partial.zip https://example.com/file.zip',
      tags: ['续传', '断点', '下载', '大文件']
    },
    {
      cmd: 'curl --resolve',
      title: '强制域名解析',
      cat: 'HTTPS 与调试',
      desc: '把指定域名解析到指定 IP，不修改 hosts。测试新节点或证书时很有用。',
      usage: 'curl --resolve host:port:ip URL',
      example: 'curl --resolve api.example.com:443:10.0.0.5 https://api.example.com/health\ncurl --resolve example.com:80:127.0.0.1 http://example.com',
      tags: ['resolve', 'DNS', 'hosts', '测试']
    },
    {
      cmd: 'curl --http1.1 / --http2',
      title: '指定 HTTP 版本',
      cat: 'HTTPS 与调试',
      desc: '强制使用 HTTP/1.1 或 HTTP/2 排查协议差异；--http2-prior-knowledge 用于明文 h2c。',
      usage: 'curl --http1.1 URL',
      example: 'curl --http1.1 https://example.com\ncurl --http2 https://example.com\ncurl --http2-prior-knowledge http://localhost:8080',
      tags: ['HTTP/2', 'HTTP/1.1', '协议', '调试']
    },
    {
      cmd: 'curl --compressed',
      title: '请求并解压压缩响应',
      cat: '响应控制',
      desc: '发送 Accept-Encoding 并自动解压 gzip/deflate/br，节省带宽。',
      usage: 'curl --compressed URL',
      example: 'curl --compressed https://example.com\ncurl --compressed -H "Accept-Encoding: gzip, br" https://example.com',
      tags: ['压缩', 'gzip', 'brotli', '带宽']
    },
    {
      cmd: 'curl -D',
      title: '保存响应头到文件',
      cat: '响应控制',
      desc: '把响应头写入文件，响应体仍正常输出。调试缓存、cookie、重定向链时有用。',
      usage: 'curl -D headers.txt URL',
      example: 'curl -D headers.txt -o body.html https://example.com\ncurl -sD - -o /dev/null https://example.com',
      tags: ['响应头', 'dump', 'header', '调试']
    },
    {
      cmd: 'curl --next',
      title: '一次执行多个请求',
      cat: '常用片段',
      desc: '用 --next 分隔多个独立请求，各自使用自己的选项。',
      usage: 'curl URL1 --next URL2',
      example: 'curl -s https://api.example.com/a --next -s https://api.example.com/b\ncurl -H "X: 1" https://example.com --next -H "X: 2" https://example.com',
      tags: ['next', '多请求', '批量', '组合']
    },
    {
      cmd: 'curl --parallel',
      title: '并行请求',
      cat: '常用片段',
      desc: '并行执行多个 URL，--parallel-max 限制并发数。适合批量探测。',
      usage: 'curl --parallel URL1 URL2 ...',
      example: 'curl --parallel --parallel-max 4 -s -o /dev/null -w "%{url_effective} %{http_code}\\n" https://a.example.com https://b.example.com\ncurl --parallel -Z https://example.com/1 https://example.com/2',
      tags: ['parallel', '并发', '批量', '探测']
    },
    {
      cmd: 'curl --config',
      title: '使用配置文件',
      cat: '常用片段',
      desc: '从文件读取 curl 参数，避免命令过长或敏感信息进入历史。每行一个参数。',
      usage: 'curl --config curlrc URL',
      example: 'curl --config ./curlrc https://api.example.com\n\n# curlrc 示例\n# -H "Authorization: Bearer xxx"\n# --compressed\n# --max-time 10',
      tags: ['config', '配置', '参数', '安全']
    },
    {
      cmd: 'curl --unix-socket',
      title: '通过 Unix Socket 请求',
      cat: '常用片段',
      desc: '访问 Docker、systemd 等本地 Unix socket 服务。',
      usage: 'curl --unix-socket /path.sock URL',
      example: 'curl --unix-socket /var/run/docker.sock http://localhost/version\ncurl --unix-socket /run/systemd/private http://localhost/',
      tags: ['unix-socket', 'docker', '本地', 'socket']
    },
    {
      cmd: 'curl -s -o /dev/null -w "%{http_code}"',
      title: '只取状态码',
      cat: '常用片段',
      desc: '丢弃响应体，只输出 HTTP 状态码。健康检查、批量探测最常用的一行。',
      usage: 'curl -s -o /dev/null -w "%{http_code}" URL',
      example: 'curl -s -o /dev/null -w "%{http_code}\\n" https://example.com\ncurl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" https://example.com\nfor u in a b c; do echo -n "$u "; curl -s -o /dev/null -w "%{http_code}\\n" "https://$u.example.com"; done',
      tags: ['状态码', '健康检查', '探测', 'write-out']
    },
    {
      cmd: 'curl --version',
      title: '查看 curl 版本',
      cat: '基础请求',
      desc: '输出 curl 版本号、支持的协议和特性（如 HTTP/2、HTTP/3、SSL 后端），排查兼容性问题时先看这里。',
      usage: 'curl --version',
      example: 'curl --version\n# 查看版本与特性\n\ncurl --version | head -n 1\n# 只取第一行\n\ncurl -V\n# 短选项写法',
      tags: ['version', '版本', '特性', '协议']
    },
    {
      cmd: 'curl --help',
      title: '查看帮助',
      cat: '基础请求',
      desc: '列出全部选项；--help all 显示完整列表，--help 类别 可查看某一类选项。',
      usage: 'curl --help [类别]',
      example: 'curl --help\n# 查看常用选项\n\ncurl --help all\n# 查看全部选项\n\ncurl --help auth\n# 查看认证相关选项',
      tags: ['help', '帮助', '选项', '文档']
    },
    {
      cmd: 'curl URL1 URL2',
      title: '一次请求多个 URL',
      cat: '基础请求',
      desc: '在一条命令中依次请求多个 URL，默认按顺序执行；配合 -o 可为每个 URL 指定输出文件。',
      usage: 'curl [选项] URL1 URL2 ...',
      example: 'curl -s https://example.com https://example.org\n# 依次请求两个地址\n\ncurl -s -o a.html https://example.com -o b.html https://example.org\n# 分别保存响应\n\ncurl -s -w "%{url_effective} %{http_code}\\n" -o /dev/null https://a.example.com https://b.example.com\n# 批量查看状态码',
      tags: ['多URL', '批量', '顺序', '请求']
    },
    {
      cmd: 'curl --url',
      title: '显式指定 URL',
      cat: '基础请求',
      desc: '用 --url 传入地址，适合在配置文件中使用或避免 URL 被误认为选项；可多次出现。',
      usage: 'curl --url URL',
      example: 'curl --url https://example.com\n# 显式指定地址\n\ncurl --url https://example.com --url https://example.org\n# 请求多个地址\n\ncurl --config curlrc\n# 配置文件中可写 url = "https://example.com"',
      tags: ['url', '地址', 'config', '参数']
    },
    {
      cmd: 'curl -i',
      title: '显示响应头与响应体',
      cat: '响应控制',
      desc: '把响应头和响应体一起输出，方便直接看到状态码、Content-Type 和 Cookie。',
      usage: 'curl -i URL',
      example: 'curl -i https://example.com\n# 输出响应头与响应体\n\ncurl -si https://example.com | head -n 20\n# 静默并只看前 20 行\n\ncurl -i -X POST -d "a=1" https://example.com/api\n# 查看 POST 响应头',
      tags: ['响应头', 'include', '状态码', '调试']
    },
    {
      cmd: 'curl -sS',
      title: '静默但显示错误',
      cat: '响应控制',
      desc: '-s 关闭进度条，-S 在出错时仍输出错误信息，是脚本中最常用的组合。',
      usage: 'curl -sS URL',
      example: 'curl -sS https://example.com\n# 静默请求但保留错误\n\ncurl -sS -o /dev/null -w "%{http_code}\\n" https://example.com\n# 只取状态码\n\ncurl -sS --fail-with-body https://api.example.com/data\n# 失败时保留响应体',
      tags: ['silent', 'show-error', '脚本', '错误']
    },
    {
      cmd: 'curl --fail-with-body',
      title: '失败时保留响应体',
      cat: '响应控制',
      desc: 'HTTP 状态码 >= 400 时返回非 0 退出码，同时仍输出响应体，便于查看服务端错误详情。',
      usage: 'curl --fail-with-body URL',
      example: 'curl -sS --fail-with-body https://api.example.com/data\n# 失败时保留错误响应\n\ncurl --fail-with-body -o error.json https://api.example.com/data\n# 把错误响应写入文件',
      tags: ['fail', '响应体', '错误', '脚本']
    },
    {
      cmd: 'curl -w "%{json}"',
      title: '以 JSON 输出请求指标',
      cat: '响应控制',
      desc: 'curl 7.70+ 支持 %{json}，一次性输出状态码、耗时、大小、URL 等结构化信息，便于配合 jq 处理。',
      usage: 'curl -s -o /dev/null -w "%{json}" URL',
      example: 'curl -s -o /dev/null -w "%{json}\\n" https://example.com\n# 输出完整 JSON 指标\n\ncurl -s -o /dev/null -w "%{json}" https://example.com | jq .http_code\n# 配合 jq 取状态码',
      tags: ['json', 'write-out', '指标', 'jq']
    },
    {
      cmd: 'curl --form-string',
      title: '原样发送表单字段',
      cat: '文件上传下载',
      desc: '与 -F 类似，但把值原样作为字符串，不解析 @ 和 <，适合发送包含特殊字符的普通字段。',
      usage: 'curl --form-string "name=value" URL',
      example: 'curl --form-string "note=hello @world" https://example.com/upload\n# @ 不会被当作文件\n\ncurl --form-string "json={\\"a\\":1}" https://example.com/upload\n# 发送包含 JSON 的字段',
      tags: ['form-string', 'multipart', '表单', '上传']
    },
    {
      cmd: 'curl --remote-name-all',
      title: '所有 URL 都按远程文件名保存',
      cat: '文件上传下载',
      desc: '对后续所有 URL 生效的 -O，批量下载时无需给每个地址单独加 -O。',
      usage: 'curl --remote-name-all URL1 URL2 ...',
      example: 'curl --remote-name-all https://example.com/a.zip https://example.com/b.zip\n# 按远程文件名保存全部文件\n\ncurl --remote-name-all -O https://example.com/a.zip https://example.com/b.zip\n# 与 -O 组合使用',
      tags: ['remote-name-all', '批量下载', '文件名', '下载']
    },
    {
      cmd: 'curl -J',
      title: '使用响应头中的文件名',
      cat: '文件上传下载',
      desc: '配合 -O 使用，优先采用 Content-Disposition 中的 filename，下载接口时能得到真实文件名。',
      usage: 'curl -OJ URL',
      example: 'curl -OJ https://example.com/download?id=1\n# 使用 Content-Disposition 文件名\n\ncurl -O -J -L https://example.com/download?id=1\n# 跟随重定向并保存',
      tags: ['remote-header-name', 'Content-Disposition', '下载', '文件名']
    },
    {
      cmd: 'curl --create-dirs',
      title: '自动创建输出目录',
      cat: '文件上传下载',
      desc: '配合 -o 使用，输出路径中的目录不存在时自动创建，适合按层级保存下载结果。',
      usage: 'curl --create-dirs -o 路径/文件 URL',
      example: 'curl --create-dirs -o out/2026/report.pdf https://example.com/report.pdf\n# 自动创建 out/2026 目录\n\ncurl --create-dirs -o backup/2026/data.zip https://example.com/data.zip\n# 按日期归档下载',
      tags: ['create-dirs', '目录', '下载', '输出']
    },
    {
      cmd: 'curl --max-redirs',
      title: '限制重定向次数',
      cat: '重定向与代理',
      desc: '配合 -L 使用，限制最多跟随多少次重定向，防止循环跳转或恶意跳转链。',
      usage: 'curl -L --max-redirs 次数 URL',
      example: 'curl -L --max-redirs 3 https://example.com\n# 最多跟随 3 次\n\ncurl -L --max-redirs 0 https://example.com\n# 禁止跟随重定向\n\ncurl -sIL --max-redirs 5 https://example.com',
      tags: ['max-redirs', '重定向', '限制', '循环']
    },
    {
      cmd: 'curl --location-trusted',
      title: '跨主机重定向也发送认证',
      cat: '重定向与代理',
      desc: '类似 -L，但跟随重定向时会把 Authorization 等凭据发送到新主机，仅在完全信任目标时使用。',
      usage: 'curl -L --location-trusted URL',
      example: 'curl -L --location-trusted -u user:pass https://example.com\n# 跨主机重定向保留认证\n\ncurl --location-trusted -H "Authorization: Bearer $TOKEN" https://example.com',
      tags: ['location-trusted', '重定向', '认证', '安全']
    },
    {
      cmd: 'curl --proxy-user',
      title: '代理认证',
      cat: '重定向与代理',
      desc: '向 HTTP/SOCKS 代理提供用户名和密码，也可只写用户名让 curl 提示输入。',
      usage: 'curl --proxy-user user:pass -x proxy URL',
      example: 'curl -x http://proxy:8080 --proxy-user alice:secret https://example.com\n# 代理 Basic 认证\n\ncurl -x http://proxy:8080 --proxy-user alice https://example.com\n# 交互式输入代理密码\n\ncurl -x http://proxy:8080 --proxy-ntlm --proxy-user DOMAIN\\alice:secret https://example.com\n# NTLM 代理认证',
      tags: ['proxy-user', '代理认证', 'proxy', 'ntlm']
    },
    {
      cmd: 'curl --socks5',
      title: '使用 SOCKS5 代理',
      cat: '重定向与代理',
      desc: '通过 SOCKS5 代理转发请求；--socks5-hostname 让代理解析域名，--socks5 则本地解析。',
      usage: 'curl --socks5 主机:端口 URL',
      example: 'curl --socks5 127.0.0.1:1080 https://example.com\n# 本地解析域名后走 SOCKS5\n\ncurl --socks5-hostname 127.0.0.1:1080 https://example.com\n# 由代理解析域名\n\ncurl --socks5-hostname user:pass@127.0.0.1:1080 https://example.com',
      tags: ['socks5', '代理', 'hostname', 'DNS']
    },
    {
      cmd: 'curl --noproxy',
      title: '跳过代理',
      cat: '重定向与代理',
      desc: '指定不走代理的主机列表，可用逗号分隔或 * 表示全部直连，优先级高于环境变量代理。',
      usage: 'curl --noproxy 主机列表 URL',
      example: 'curl --noproxy localhost,127.0.0.1 https://example.com\n# 本地地址直连\n\ncurl --noproxy "*" https://example.com\n# 忽略所有代理设置\n\ncurl --noproxy .internal.example.com https://api.internal.example.com',
      tags: ['noproxy', '代理', '直连', '排除']
    },
    {
      cmd: 'HTTPS_PROXY=... curl URL',
      title: '通过环境变量走代理',
      cat: '重定向与代理',
      desc: 'curl 会读取 http_proxy、https_proxy、all_proxy 和 no_proxy 环境变量，适合在脚本或 CI 中统一配置代理。',
      usage: 'HTTPS_PROXY=http://proxy:8080 curl URL',
      example: 'HTTPS_PROXY=http://proxy:8080 curl https://example.com\n# 仅为本次请求设置代理\n\nHTTPS_PROXY=http://proxy:8080 NO_PROXY=localhost,127.0.0.1 curl https://example.com\n# 同时设置代理排除\n\nexport HTTPS_PROXY=http://proxy:8080\n# 当前 shell 后续请求都走代理',
      tags: ['HTTPS_PROXY', '环境变量', '代理', 'CI']
    },
    {
      cmd: 'curl -X PATCH',
      title: '发送 PATCH 请求',
      cat: '请求方法',
      desc: 'PATCH 用于局部更新资源，通常配合 JSON 请求体和 Content-Type 使用。',
      usage: 'curl -X PATCH -H "Content-Type: application/json" -d \'{"k":"v"}\' URL',
      example: 'curl -X PATCH -H "Content-Type: application/json" -d \'{"name":"alice"}\' https://api.example.com/users/1\n# 局部更新字段\n\ncurl -X PATCH --json \'{"active":true}\' https://api.example.com/users/1\n# 使用 --json 简写',
      tags: ['PATCH', '局部更新', 'JSON', 'method']
    },
    {
      cmd: 'curl -X DELETE',
      title: '发送 DELETE 请求',
      cat: '请求方法',
      desc: 'DELETE 用于删除资源；部分接口需要携带请求体或认证头。',
      usage: 'curl -X DELETE URL',
      example: 'curl -X DELETE https://api.example.com/users/1\n# 删除指定资源\n\ncurl -X DELETE -H "Authorization: Bearer $TOKEN" https://api.example.com/users/1\n# 带认证删除\n\ncurl -X DELETE -d \'{"reason":"duplicate"}\' https://api.example.com/users/1\n# 携带删除原因',
      tags: ['DELETE', '删除', 'method', 'REST']
    },
    {
      cmd: 'curl -X PUT',
      title: '发送 PUT 请求',
      cat: '请求方法',
      desc: 'PUT 通常用于整体替换资源，需要发送完整表示；请求体多为 JSON。',
      usage: 'curl -X PUT -H "Content-Type: application/json" -d \'{"k":"v"}\' URL',
      example: 'curl -X PUT -H "Content-Type: application/json" -d \'{"name":"alice","age":30}\' https://api.example.com/users/1\n# 整体替换资源\n\ncurl -X PUT --json @user.json https://api.example.com/users/1\n# 从文件读取 JSON',
      tags: ['PUT', '替换', 'JSON', 'method']
    },
    {
      cmd: 'curl -X OPTIONS',
      title: '查看支持的请求方法',
      cat: '请求方法',
      desc: 'OPTIONS 可查看服务端允许的方法和 CORS 预检响应，调试跨域接口时常用。',
      usage: 'curl -X OPTIONS -i URL',
      example: 'curl -X OPTIONS -i https://api.example.com/users\n# 查看 Allow 响应头\n\ncurl -X OPTIONS -H "Origin: https://app.example.com" -H "Access-Control-Request-Method: POST" -i https://api.example.com/users\n# 模拟 CORS 预检',
      tags: ['OPTIONS', 'CORS', '预检', 'Allow']
    },
    {
      cmd: 'curl --digest',
      title: 'Digest 认证',
      cat: '认证',
      desc: '使用 HTTP Digest 认证，比 Basic 更安全；配合 -u 提供用户名密码。',
      usage: 'curl --digest -u user:pass URL',
      example: 'curl --digest -u alice:secret https://api.example.com\n# Digest 认证\n\ncurl --digest -u alice https://api.example.com\n# 交互式输入密码',
      tags: ['digest', '认证', 'auth', '摘要']
    },
    {
      cmd: 'curl --ntlm',
      title: 'NTLM 认证',
      cat: '认证',
      desc: '用于 Windows/IIS 环境的 NTLM 认证，可配合 --ntlm-wb 使用 Winbind 方式。',
      usage: 'curl --ntlm -u DOMAIN\\user:pass URL',
      example: 'curl --ntlm -u "DOMAIN\\alice:secret" https://intranet.example.com\n# NTLM 认证\n\ncurl --ntlm-wb -u "DOMAIN\\alice:secret" https://intranet.example.com\n# 使用 Winbind NTLM',
      tags: ['ntlm', 'Windows', 'IIS', '认证']
    },
    {
      cmd: 'curl --negotiate',
      title: 'Kerberos/Negotiate 认证',
      cat: '认证',
      desc: '使用 SPNEGO/Kerberos 进行企业域认证；加 --negotiate 后可用 -u : 使用当前票据。',
      usage: 'curl --negotiate -u : URL',
      example: 'curl --negotiate -u : https://intranet.example.com\n# 使用当前 Kerberos 票据\n\ncurl --negotiate -u : --delegation always https://intranet.example.com\n# 允许凭据委派',
      tags: ['negotiate', 'kerberos', 'SPNEGO', '企业']
    },
    {
      cmd: 'curl -E',
      title: '使用客户端证书',
      cat: '认证',
      desc: '-E 指定客户端证书与私钥（PEM/P12），用于 mTLS 双向认证；-E 等价于 --cert。',
      usage: 'curl -E cert.pem URL',
      example: 'curl -E client.pem https://mtls.example.com\n# PEM 证书（私钥可合并其中）\n\ncurl -E client.pem --key client.key https://mtls.example.com\n# 证书与私钥分开\n\ncurl -E client.p12:pass https://mtls.example.com\n# PKCS#12 证书',
      tags: ['cert', '客户端证书', 'mTLS', '认证']
    },
    {
      cmd: 'curl --key',
      title: '指定客户端私钥',
      cat: '认证',
      desc: '与 --cert 配合指定私钥文件，私钥有密码时可用 --pass 传入。',
      usage: 'curl --cert cert.pem --key key.pem URL',
      example: 'curl --cert client.pem --key client.key https://mtls.example.com\n# 证书与私钥分离\n\ncurl --cert client.pem --key client.key --pass secret https://mtls.example.com\n# 私钥带密码\n\ncurl --cert-type PEM --cert client.pem --key client.key https://mtls.example.com',
      tags: ['key', '私钥', 'mTLS', '证书']
    },
    {
      cmd: 'curl --cert-type',
      title: '指定证书类型',
      cat: '认证',
      desc: '告诉 curl 客户端证书格式，常用 PEM、DER、P12；P12 可直接在 --cert 中附带密码。',
      usage: 'curl --cert-type P12 --cert client.p12:pass URL',
      example: 'curl --cert-type PEM --cert client.pem --key client.key https://mtls.example.com\n# PEM 证书\n\ncurl --cert-type P12 --cert client.p12:secret https://mtls.example.com\n# PKCS#12 证书\n\ncurl --cert-type DER --cert client.der --key client.key https://mtls.example.com',
      tags: ['cert-type', 'P12', 'PEM', '证书']
    },
    {
      cmd: 'curl --tlsv1.2',
      title: '指定 TLS 版本',
      cat: 'HTTPS 与调试',
      desc: '强制使用 TLS 1.2 或更高版本，排查旧协议兼容性和安全基线时使用；可选 --tlsv1.3。',
      usage: 'curl --tlsv1.2 URL',
      example: 'curl --tlsv1.2 https://example.com\n# 至少 TLS 1.2\n\ncurl --tlsv1.3 https://example.com\n# 使用 TLS 1.3\n\ncurl --tls-max 1.2 https://example.com\n# 最高只允许 TLS 1.2',
      tags: ['TLS', 'tlsv1.2', 'HTTPS', '安全']
    },
    {
      cmd: 'curl --trace',
      title: '输出完整报文跟踪',
      cat: 'HTTPS 与调试',
      desc: '把发送和接收的原始字节写入文件，包含 TLS 细节，适合深入排查协议问题。',
      usage: 'curl --trace 文件 URL',
      example: 'curl --trace trace.txt https://example.com\n# 输出完整报文\n\ncurl --trace - https://example.com\n# 输出到标准输出\n\ncurl --trace trace.txt --trace-time https://example.com',
      tags: ['trace', '报文', '调试', 'TLS']
    },
    {
      cmd: 'curl --trace-ascii',
      title: '输出可读报文跟踪',
      cat: 'HTTPS 与调试',
      desc: '与 --trace 类似，但以 ASCII 形式输出，去掉了二进制乱码，阅读请求响应更方便。',
      usage: 'curl --trace-ascii 文件 URL',
      example: 'curl --trace-ascii trace.txt https://example.com\n# 输出可读报文\n\ncurl --trace-ascii - https://example.com\n# 直接打印到终端\n\ncurl --trace-ascii trace.txt --trace-time -v https://example.com',
      tags: ['trace-ascii', '报文', '可读', '调试']
    },
    {
      cmd: 'curl --trace-time',
      title: '跟踪信息带时间戳',
      cat: 'HTTPS 与调试',
      desc: '在 --trace 或 --trace-ascii 输出中加上时间戳，用于分析请求各阶段耗时。',
      usage: 'curl --trace-ascii 文件 --trace-time URL',
      example: 'curl --trace-ascii trace.txt --trace-time https://example.com\n# 报文带时间戳\n\ncurl --trace - --trace-time https://example.com\n# 标准输出查看',
      tags: ['trace-time', '时间戳', '耗时', '调试']
    },
    {
      cmd: 'curl -4 / -6',
      title: '强制 IPv4 或 IPv6',
      cat: 'HTTPS 与调试',
      desc: '限制只使用 IPv4（-4）或 IPv6（-6），排查 DNS 解析和网络连通性问题。',
      usage: 'curl -4 URL | curl -6 URL',
      example: 'curl -4 https://example.com\n# 只走 IPv4\n\ncurl -6 https://example.com\n# 只走 IPv6\n\ncurl -4 -v https://example.com 2>&1 | grep "Trying"',
      tags: ['IPv4', 'IPv6', '网络', '解析']
    },
    {
      cmd: 'curl --interface',
      title: '指定网络接口',
      cat: 'HTTPS 与调试',
      desc: '绑定指定的网卡、IP 或接口名发起请求，多网卡环境排查路由时很有用。',
      usage: 'curl --interface 接口 URL',
      example: 'curl --interface eth0 https://example.com\n# 绑定 eth0\n\ncurl --interface 192.168.1.10 https://example.com\n# 绑定源 IP\n\ncurl --interface "Wi-Fi" https://example.com\n# Windows 下可指定接口名',
      tags: ['interface', '网卡', '源IP', '路由']
    },
    {
      cmd: 'curl --connect-timeout',
      title: '限制连接超时',
      cat: '超时与重试',
      desc: '只限制建立连接阶段的超时时间，不限制整个请求；通常与 --max-time 一起使用。',
      usage: 'curl --connect-timeout 秒 URL',
      example: 'curl --connect-timeout 3 https://example.com\n# 连接最多等 3 秒\n\ncurl --connect-timeout 2 --max-time 10 https://api.example.com\n# 连接与总时长分别限制\n\ncurl -m 5 --connect-timeout 1 -sS https://api.example.com',
      tags: ['connect-timeout', '超时', '连接', '脚本']
    },
    {
      cmd: 'curl --retry-delay',
      title: '设置重试间隔',
      cat: '超时与重试',
      desc: '指定每次重试前的等待秒数；不设置时 curl 会使用指数退避。',
      usage: 'curl --retry 3 --retry-delay 2 URL',
      example: 'curl --retry 3 --retry-delay 2 https://api.example.com\n# 每次重试间隔 2 秒\n\ncurl --retry 5 --retry-delay 1 --retry-all-errors https://api.example.com\n# 所有错误都重试',
      tags: ['retry-delay', '重试', '间隔', '退避']
    },
    {
      cmd: 'curl --retry-max-time',
      title: '限制重试总时长',
      cat: '超时与重试',
      desc: '设置包含重试在内的总耗时上限，超过后不再重试，避免脚本长时间卡住。',
      usage: 'curl --retry 5 --retry-max-time 30 URL',
      example: 'curl --retry 5 --retry-max-time 30 https://api.example.com\n# 最多重试 30 秒\n\ncurl --retry 3 --retry-delay 2 --retry-max-time 20 https://api.example.com\n# 间隔 2 秒且总时长不超过 20 秒',
      tags: ['retry-max-time', '重试', '超时', '限制']
    },
    {
      cmd: 'curl --retry-all-errors',
      title: '所有错误都重试',
      cat: '超时与重试',
      desc: '默认只对瞬时网络错误重试；加上该选项后，HTTP 4xx/5xx 等错误也会重试（curl 7.71+）。',
      usage: 'curl --retry 3 --retry-all-errors URL',
      example: 'curl --retry 3 --retry-all-errors https://api.example.com\n# 包括 HTTP 错误在内都重试\n\ncurl --retry 5 --retry-delay 2 --retry-all-errors https://api.example.com\n# 自定义间隔',
      tags: ['retry-all-errors', '重试', 'HTTP错误', '稳定性']
    },
    {
      cmd: 'curl --retry-connrefused',
      title: '连接被拒绝也重试',
      cat: '超时与重试',
      desc: '把连接被拒绝视为可重试错误，适合等待刚启动的服务端口就绪。',
      usage: 'curl --retry 5 --retry-connrefused URL',
      example: 'curl --retry 5 --retry-connrefused https://api.example.com/health\n# 服务未就绪时持续重试\n\ncurl --retry 10 --retry-delay 1 --retry-connrefused http://localhost:8080/health\n# 等待本地服务启动',
      tags: ['retry-connrefused', '连接拒绝', '重试', '健康检查']
    },
    {
      cmd: 'curl --http3',
      title: '使用 HTTP/3',
      cat: 'HTTP 版本',
      desc: '通过 QUIC 使用 HTTP/3，需要 curl 编译时支持 HTTP/3；可配合 --http3-only 强制只走 HTTP/3。',
      usage: 'curl --http3 URL',
      example: 'curl --http3 https://example.com\n# 优先尝试 HTTP/3\n\ncurl --http3-only https://example.com\n# 只使用 HTTP/3\n\ncurl --http3 -I https://example.com\n# 查看响应头',
      tags: ['HTTP/3', 'QUIC', '协议', '调试']
    },
    {
      cmd: 'curl --http2-prior-knowledge',
      title: '明文 HTTP/2（h2c）',
      cat: 'HTTP 版本',
      desc: '不经过 HTTP/1.1 升级协商，直接用明文 HTTP/2 请求，适合测试支持 h2c 的内部服务。',
      usage: 'curl --http2-prior-knowledge URL',
      example: 'curl --http2-prior-knowledge http://localhost:8080\n# 明文 HTTP/2 请求\n\ncurl --http2-prior-knowledge -v http://localhost:8080/health\n# 查看协议协商结果',
      tags: ['HTTP/2', 'h2c', '明文', '调试']
    },
    {
      cmd: 'curl --http1.0',
      title: '使用 HTTP/1.0',
      cat: 'HTTP 版本',
      desc: '强制使用 HTTP/1.0，用于兼容老旧服务或复现代理、缓存对旧协议的处理差异。',
      usage: 'curl --http1.0 URL',
      example: 'curl --http1.0 https://example.com\n# 强制 HTTP/1.0\n\ncurl --http1.0 -v https://example.com\n# 查看请求行与响应\n\ncurl --http1.0 -H "Connection: close" https://example.com',
      tags: ['HTTP/1.0', '协议', '兼容', '调试']
    },
    {
      cmd: 'curl -N',
      title: '禁用输出缓冲',
      cat: '其他',
      desc: '实时输出响应数据，适合调试 SSE、长轮询和流式接口；默认输出到终端时会缓冲。',
      usage: 'curl -N URL',
      example: 'curl -N https://api.example.com/events\n# 实时查看流式输出\n\ncurl -N -H "Accept: text/event-stream" https://api.example.com/events\n# 调试 SSE\n\ncurl -sN https://api.example.com/stream | while read line; do echo "$line"; done',
      tags: ['no-buffer', 'SSE', '流式', '实时']
    },
    {
      cmd: 'curl --path-as-is',
      title: '保留路径中的 ../',
      cat: '其他',
      desc: '禁止 curl 自动规范化 URL 路径中的 .. 和 .，用于测试路径穿越或验证服务端规范化行为。',
      usage: 'curl --path-as-is URL',
      example: 'curl --path-as-is https://example.com/static/../admin\n# 原样发送路径\n\ncurl --path-as-is "https://example.com/a/../../etc/passwd"\n# 测试路径规范化',
      tags: ['path-as-is', '路径', '穿越', '测试']
    },
    {
      cmd: 'curl --max-filesize',
      title: '限制下载文件大小',
      cat: '其他',
      desc: '超过指定字节数时中止下载并返回错误，避免误下载超大文件或耗尽磁盘。',
      usage: 'curl --max-filesize 字节数 -O URL',
      example: 'curl --max-filesize 10485760 -O https://example.com/file.zip\n# 超过 10 MiB 中止\n\ncurl --max-filesize 1m -o file.bin https://example.com/file.bin\n# 支持 k/m/g 单位',
      tags: ['max-filesize', '大小限制', '下载', '安全']
    },
    {
      cmd: 'curl ... | jq',
      title: '配合 jq 解析 JSON',
      cat: '常用片段',
      desc: '把 curl 输出的 JSON 交给 jq 过滤字段，快速查看接口结果，避免肉眼翻长文本。',
      usage: 'curl -s URL | jq .',
      example: 'curl -s https://api.example.com/users | jq .\n# 格式化 JSON\n\ncurl -s https://api.example.com/users | jq ".[0].name"\n# 取第一个元素的 name\n\ncurl -s https://api.example.com/users | jq -r ".[] | .id"\n# 逐行输出 id',
      tags: ['jq', 'JSON', '解析', '管道']
    },
    {
      cmd: 'curl -X POST',
      title: '发送 POST 请求',
      cat: '请求方法',
      desc: '显式指定 POST。若已用 -d/-F，curl 会自动切到 POST，此时 -X POST 可省略；配合 -H 设置 Content-Type。',
      usage: 'curl -X POST -H "Content-Type: application/json" -d \'{"k":1}\' URL',
      example: 'curl -X POST https://api.example.com/users \\\n  -H "Content-Type: application/json" \\\n  -d \'{"name":"alice"}\'\n# 创建资源\n\ncurl -X POST -F "file=@a.txt" https://example.com/upload\n# 表单上传也是 POST',
      tags: ['POST', '方法', '创建', 'JSON']
    },
    {
      cmd: 'curl -X HEAD',
      title: '发送 HEAD 请求',
      cat: '请求方法',
      desc: 'HEAD 只取响应头。注意 -X HEAD 只改了方法，curl 仍会等待响应体，可能挂起；查看响应头应直接用 -I。',
      usage: 'curl -X HEAD URL  （更推荐 curl -I URL）',
      example: 'curl -I https://example.com\n# 推荐：正确获取响应头\n\ncurl -X HEAD -s -o /dev/null -w "%{http_code}\\n" https://example.com\n# 用 -X HEAD 时配合丢弃响应体\n\ncurl --head https://example.com',
      tags: ['HEAD', '方法', '响应头', '-I']
    },
    {
      cmd: 'curl -d @file',
      title: '从文件读取请求体',
      cat: '请求头与数据',
      desc: '-d @文件名 把文件内容作为请求体发送，会去掉换行；需要保留原样（如 JSON 换行）时用 --data-binary @文件名。',
      usage: 'curl -d @body.txt URL',
      example: 'curl -X POST https://api.example.com/login \\\n  -H "Content-Type: application/x-www-form-urlencoded" \\\n  -d @login.txt\n# 从文件读取表单\n\ncurl -H "Content-Type: application/json" --data-binary @body.json https://api.example.com\n# JSON 保留换行',
      tags: ['data', '文件', '请求体', 'POST']
    },
    {
      cmd: 'curl --cookie-jar',
      title: '把 Cookie 写入文件',
      cat: '认证',
      desc: '把响应中的 cookie 以 Netscape 格式写入文件，等价于 -c；与 -b 同一文件可复用会话，脚本中比手写 header 更稳。',
      usage: 'curl -c cookies.txt URL',
      example: 'curl -c cookies.txt -X POST -d "user=a&pass=b" https://example.com/login\n# 登录并保存 cookie\n\ncurl -b cookies.txt https://example.com/me\n# 带着会话访问\n\ncurl -b cookies.txt -c cookies.txt https://example.com/refresh\n# 读写同一文件，更新会话',
      tags: ['cookie', 'cookie-jar', '会话', '登录']
    },
    {
      cmd: 'curl -r',
      title: '范围请求下载',
      cat: '文件上传下载',
      desc: '请求资源的指定字节区间（HTTP Range），用于断点续传或只取文件片段；服务器需支持 Accept-Ranges。',
      usage: 'curl -r 起始-结束 URL',
      example: 'curl -r 0-1023 -o part1.bin https://example.com/big.iso\n# 下载前 1 KiB\n\ncurl -r 1024- -o rest.bin https://example.com/big.iso\n# 从第 1024 字节到结尾\n\ncurl -r -500 -o tail.bin https://example.com/big.iso\n# 取最后 500 字节',
      tags: ['range', '断点续传', '下载', '片段']
    }
  ];

  window.CurlData = { CATS: CATS, COMMANDS: COMMANDS };
})();
