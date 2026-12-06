/* nginx.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 nginx.js 之前载入，挂到 window.NginxData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '启停与重载', '配置检查', '日志', '常用配置', '反向代理',
    '负载均衡', '静态资源', '缓存与压缩', 'HTTPS', '限流与安全', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'nginx',
      title: '启动 Nginx',
      cat: '启停与重载',
      desc: '按默认配置启动 master 进程；已在运行时直接执行会报地址占用，应改用 reload。',
      usage: 'nginx [-c 配置文件]',
      example: 'nginx\nnginx -c /etc/nginx/nginx.conf\n\n# 前台运行，便于容器或调试\nnginx -g "daemon off;"',
      tags: ['nginx', '启动', 'master', 'daemon']
    },
    {
      cmd: 'nginx -s reload',
      title: '平滑重载配置',
      cat: '启停与重载',
      desc: '向 master 进程发送 HUP，重新加载配置并平滑替换 worker，已有连接不会被立即断开。',
      usage: 'nginx -s reload',
      example: 'nginx -t && nginx -s reload\n\n# 等价信号\nkill -HUP $(cat /run/nginx.pid)',
      tags: ['reload', '重载', 'HUP', '平滑']
    },
    {
      cmd: 'nginx -s stop',
      title: '快速停止',
      cat: '启停与重载',
      desc: '发送 TERM 立即停止所有进程，不等待请求处理完，适合紧急维护。',
      usage: 'nginx -s stop',
      example: 'nginx -s stop\n\n# 等价信号\nkill -TERM $(cat /run/nginx.pid)',
      tags: ['stop', '停止', 'TERM', '紧急']
    },
    {
      cmd: 'nginx -s quit',
      title: '优雅停止',
      cat: '启停与重载',
      desc: '发送 QUIT，等待当前请求处理完再退出，发布和重启时优先使用。',
      usage: 'nginx -s quit',
      example: 'nginx -s quit\n\n# 等待现有连接结束后退出\nkill -QUIT $(cat /run/nginx.pid)',
      tags: ['quit', '优雅', '停止', 'QUIT']
    },
    {
      cmd: 'nginx -s reopen',
      title: '重新打开日志',
      cat: '启停与重载',
      desc: '发送 USR1，让 Nginx 重新打开日志文件，配合 logrotate 完成日志切割。',
      usage: 'nginx -s reopen',
      example: 'mv /var/log/nginx/access.log /var/log/nginx/access.log.1\nnginx -s reopen\n\n# logrotate 中常用\n# postrotate\n#   nginx -s reopen\n# endscript',
      tags: ['reopen', '日志', '切割', 'USR1']
    },
    {
      cmd: 'systemctl reload nginx',
      title: '用 systemd 重载',
      cat: '启停与重载',
      desc: '通过服务管理器重载配置，等价于 nginx -s reload，但会走单元文件定义的 ExecReload。',
      usage: 'systemctl reload nginx',
      example: 'systemctl reload nginx\nsystemctl restart nginx\nsystemctl status nginx\njournalctl -u nginx -n 50',
      tags: ['systemctl', 'reload', '服务', 'systemd']
    },
    {
      cmd: 'systemctl status nginx',
      title: '查看服务状态',
      cat: '启停与重载',
      desc: '查看 Nginx 是否运行、主 PID、最近日志与退出码，排查启动失败时先看这里。',
      usage: 'systemctl status nginx',
      example: 'systemctl status nginx\nsystemctl is-active nginx\nsystemctl is-enabled nginx\njournalctl -u nginx -xe',
      tags: ['status', '状态', '排查', 'systemd']
    },
    {
      cmd: 'nginx -t',
      title: '检查配置语法',
      cat: '配置检查',
      desc: '测试配置文件语法和路径是否有效，输出 syntax is ok / test is successful。改配置后先执行。',
      usage: 'nginx -t',
      example: 'nginx -t\nnginx -t -c /etc/nginx/nginx.conf\n\n# 重载前固定流程\nnginx -t && nginx -s reload',
      tags: ['-t', '检查', '语法', '测试']
    },
    {
      cmd: 'nginx -T',
      title: '输出完整配置',
      cat: '配置检查',
      desc: '测试配置并把合并 include 后的完整配置打印到标准输出，便于确认最终生效内容。',
      usage: 'nginx -T',
      example: 'nginx -T\nnginx -T | less\nnginx -T > /tmp/nginx-full.conf',
      tags: ['-T', '完整配置', 'include', '排查']
    },
    {
      cmd: 'nginx -c',
      title: '指定配置文件',
      cat: '配置检查',
      desc: '使用非默认配置文件启动或测试，路径可为相对或绝对路径。',
      usage: 'nginx -c <配置文件>',
      example: 'nginx -c /etc/nginx/nginx.conf\nnginx -t -c ./conf/nginx.conf\nnginx -c /opt/app/nginx.conf -g "daemon off;"',
      tags: ['-c', '配置文件', '指定', '路径']
    },
    {
      cmd: 'nginx -g',
      title: '设置全局指令',
      cat: '配置检查',
      desc: '在命令行传入全局配置，如 daemon off、worker_processes；常用于容器前台运行。',
      usage: 'nginx -g "<指令>"',
      example: 'nginx -g "daemon off;"\nnginx -g "worker_processes 2;"\nnginx -g "pid /tmp/nginx.pid; daemon off;"',
      tags: ['-g', '全局', 'daemon', '容器']
    },
    {
      cmd: 'access_log',
      title: '访问日志',
      cat: '日志',
      desc: '定义访问日志路径与格式；off 可关闭。支持按 server/location 覆盖，也可写多个目标。',
      usage: 'access_log <路径> [格式];',
      example: 'access_log /var/log/nginx/access.log main;\naccess_log /var/log/nginx/api.log api buffer=32k flush=5s;\n\nlocation /health {\n    access_log off;\n}',
      tags: ['access_log', '访问日志', '格式', 'buffer']
    },
    {
      cmd: 'error_log',
      title: '错误日志',
      cat: '日志',
      desc: '设置错误日志路径与级别，级别从 debug 到 emerg。排查 502、权限、上游超时主要看它。',
      usage: 'error_log <路径> [级别];',
      example: 'error_log /var/log/nginx/error.log warn;\nerror_log /var/log/nginx/debug.log debug;\n\n# 关闭错误日志（不推荐）\nerror_log /dev/null;',
      tags: ['error_log', '错误日志', '级别', '排查']
    },
    {
      cmd: 'log_format',
      title: '自定义日志格式',
      cat: '日志',
      desc: '定义日志字段组合，可加入 $request_time、$upstream_response_time、$http_x_forwarded_for 等变量。',
      usage: 'log_format <名称> \'<格式>\';',
      example: 'log_format main \'$remote_addr - $remote_user [$time_local] "$request" \'\n                \'$status $body_bytes_sent "$http_referer" \'\n                \'$http_user_agent $request_time $upstream_response_time\';\n\naccess_log /var/log/nginx/access.log main;',
      tags: ['log_format', '格式', '耗时', '上游']
    },
    {
      cmd: 'tail -f access.log',
      title: '实时查看日志',
      cat: '日志',
      desc: '跟踪访问日志变化，配合 grep 过滤状态码或接口，快速观察线上请求。',
      usage: 'tail -f <日志文件>',
      example: 'tail -f /var/log/nginx/access.log\ntail -f /var/log/nginx/error.log\n\n# 只看 5xx\ntail -f /var/log/nginx/access.log | grep " 5[0-9][0-9] "',
      tags: ['tail', '实时', '日志', 'grep']
    },
    {
      cmd: 'server { ... }',
      title: '虚拟主机',
      cat: '常用配置',
      desc: 'server 块定义一个站点，包含 listen、server_name 和若干 location；可配置多个实现多站点。',
      usage: 'server {\n    listen 80;\n    server_name example.com;\n}',
      example: 'server {\n    listen 80;\n    server_name example.com www.example.com;\n\n    root /var/www/example;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ =404;\n    }\n}',
      tags: ['server', '虚拟主机', '站点', '块']
    },
    {
      cmd: 'location / { ... }',
      title: '路径匹配',
      cat: '常用配置',
      desc: '按 URI 前缀、正则或精确匹配分发请求。= 精确、^~ 前缀优先、~ 区分大小写正则、~* 不区分。',
      usage: 'location [=|~|~*|^~] <模式> { ... }',
      example: 'location = /health { return 200 "ok"; }\nlocation ^~ /static/ { root /var/www; }\nlocation ~* \\.(jpg|png|css|js)$ { expires 7d; }\nlocation / { proxy_pass http://backend; }',
      tags: ['location', '匹配', '正则', '优先级']
    },
    {
      cmd: 'listen',
      title: '监听端口',
      cat: '常用配置',
      desc: '指定监听地址与端口，可加 ssl、http2、default_server、ipv6only 等参数。',
      usage: 'listen <地址>:<端口> [参数];',
      example: 'listen 80;\nlisten 127.0.0.1:8080;\nlisten 443 ssl http2;\nlisten [::]:80 default_server;',
      tags: ['listen', '端口', 'ssl', 'http2']
    },
    {
      cmd: 'server_name',
      title: '域名匹配',
      cat: '常用配置',
      desc: '匹配请求 Host，支持精确域名、通配符和正则。未匹配时落到 default_server。',
      usage: 'server_name <域名...>;',
      example: 'server_name example.com;\nserver_name www.example.com example.com;\nserver_name *.example.com;\nserver_name ~^www\\d+\\.example\\.com$;',
      tags: ['server_name', '域名', 'Host', '通配符']
    },
    {
      cmd: 'include mime.types',
      title: '引入 MIME 类型',
      cat: '常用配置',
      desc: '加载扩展名到 Content-Type 的映射，静态资源返回正确类型通常依赖它。',
      usage: 'include mime.types;',
      example: 'http {\n    include       mime.types;\n    default_type  application/octet-stream;\n}\n\n# 也可引入自定义片段\ninclude /etc/nginx/conf.d/*.conf;',
      tags: ['include', 'mime.types', 'Content-Type', '配置']
    },
    {
      cmd: 'worker_processes',
      title: '工作进程数',
      cat: '常用配置',
      desc: '设置 worker 进程数量，auto 通常等于 CPU 核心数。修改后需 reload 或重启。',
      usage: 'worker_processes <数量|auto>;',
      example: 'worker_processes auto;\nworker_processes 4;\n\n# 绑定 CPU\nworker_cpu_affinity auto;',
      tags: ['worker_processes', '进程', 'CPU', '性能']
    },
    {
      cmd: 'worker_connections',
      title: '单进程连接数',
      cat: '常用配置',
      desc: '每个 worker 可同时处理的最大连接数，需放在 events 块中，总容量约为进程数乘该值。',
      usage: 'events {\n    worker_connections <数量>;\n}',
      example: 'events {\n    worker_connections 1024;\n    multi_accept on;\n    use epoll;\n}',
      tags: ['worker_connections', '连接数', 'events', '并发']
    },
    {
      cmd: 'sendfile',
      title: '零拷贝发送文件',
      cat: '常用配置',
      desc: '开启后由内核直接发送静态文件，减少用户态拷贝；大文件和高并发静态站点收益明显。',
      usage: 'sendfile on;',
      example: 'sendfile on;\ntcp_nopush on;\ntcp_nodelay on;\n\n# 大文件可配合\naio on;',
      tags: ['sendfile', '静态', '性能', '零拷贝']
    },
    {
      cmd: 'keepalive_timeout',
      title: '长连接超时',
      cat: '常用配置',
      desc: '设置客户端长连接保持时间，0 表示关闭。配合 upstream keepalive 可复用后端连接。',
      usage: 'keepalive_timeout <秒>;',
      example: 'keepalive_timeout 65;\nkeepalive_timeout 0;\n\n# 第二个值用于响应头\nkeepalive_timeout 65s 60s;',
      tags: ['keepalive', '长连接', '超时', '连接复用']
    },
    {
      cmd: 'proxy_pass',
      title: '反向代理转发',
      cat: '反向代理',
      desc: '把请求转发到上游地址。URI 是否带路径会影响匹配部分是否被替换，配置时需特别注意。',
      usage: 'proxy_pass <http://上游>;',
      example: 'location /api/ {\n    proxy_pass http://127.0.0.1:3000/;\n}\n\n# 保留 /api 前缀\nlocation /api/ {\n    proxy_pass http://127.0.0.1:3000;\n}',
      tags: ['proxy_pass', '反向代理', '上游', 'URI']
    },
    {
      cmd: 'proxy_set_header Host',
      title: '传递 Host',
      cat: '反向代理',
      desc: '默认转发时 Host 会变成上游地址，通常需要显式传原始 Host，便于后端生成正确链接。',
      usage: 'proxy_set_header Host $host;',
      example: 'proxy_set_header Host $host;\n# 保留端口时\nproxy_set_header Host $http_host;\n# 上游按虚拟主机区分\nproxy_set_header Host backend.internal;',
      tags: ['Host', 'proxy_set_header', '请求头', '虚拟主机']
    },
    {
      cmd: 'proxy_set_header X-Real-IP',
      title: '传递客户端 IP',
      cat: '反向代理',
      desc: '把真实客户端地址传给上游，后端日志和限流依赖该头；需信任代理链时再解析 X-Forwarded-For。',
      usage: 'proxy_set_header X-Real-IP $remote_addr;',
      example: 'proxy_set_header X-Real-IP $remote_addr;\nproxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\nproxy_set_header X-Forwarded-Proto $scheme;',
      tags: ['X-Real-IP', '客户端IP', '请求头', '代理']
    },
    {
      cmd: 'proxy_set_header X-Forwarded-For',
      title: '追加转发链',
      cat: '反向代理',
      desc: '$proxy_add_x_forwarded_for 会在已有 XFF 后追加当前客户端地址，保留完整代理链。',
      usage: 'proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;',
      example: 'proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\nproxy_set_header X-Forwarded-Host $host;\nproxy_set_header X-Forwarded-Port $server_port;',
      tags: ['X-Forwarded-For', 'XFF', '代理链', '请求头']
    },
    {
      cmd: 'proxy_http_version 1.1',
      title: '使用 HTTP/1.1',
      cat: '反向代理',
      desc: '上游长连接和 WebSocket 需要 HTTP/1.1；默认 1.0 会导致连接无法复用。',
      usage: 'proxy_http_version 1.1;',
      example: 'proxy_http_version 1.1;\nproxy_set_header Connection "";\n\n# WebSocket\nproxy_set_header Upgrade $http_upgrade;\nproxy_set_header Connection "upgrade";',
      tags: ['HTTP/1.1', '长连接', 'WebSocket', '上游']
    },
    {
      cmd: 'proxy_read_timeout',
      title: '上游读超时',
      cat: '反向代理',
      desc: '等待上游响应的最长时间，默认 60s。长任务接口需要调大，否则会出现 504。',
      usage: 'proxy_read_timeout <时间>;',
      example: 'proxy_read_timeout 120s;\nproxy_connect_timeout 10s;\nproxy_send_timeout 60s;\n\nlocation /api/slow {\n    proxy_read_timeout 300s;\n}',
      tags: ['超时', '504', 'proxy_read_timeout', '长任务']
    },
    {
      cmd: 'proxy_buffering',
      title: '代理缓冲',
      cat: '反向代理',
      desc: '控制是否缓冲上游响应。流式输出、SSE 或大文件下载可关闭，避免响应被攒住。',
      usage: 'proxy_buffering on|off;',
      example: 'proxy_buffering off;\nproxy_max_temp_file_size 0;\n\nlocation /stream {\n    proxy_buffering off;\n    proxy_cache off;\n}',
      tags: ['proxy_buffering', '缓冲', 'SSE', '流式']
    },
    {
      cmd: 'upstream',
      title: '定义上游组',
      cat: '负载均衡',
      desc: '把多个后端地址组成命名组，proxy_pass 指向组名即可实现负载均衡与故障转移。',
      usage: 'upstream <名称> {\n    server <地址>;\n}',
      example: 'upstream backend {\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n}\n\nserver {\n    location / {\n        proxy_pass http://backend;\n    }\n}',
      tags: ['upstream', '上游组', '后端', '负载均衡']
    },
    {
      cmd: 'ip_hash',
      title: 'IP 哈希调度',
      cat: '负载均衡',
      desc: '按客户端 IP 哈希分配后端，同一 IP 固定落到同一台，适合无共享会话的场景。',
      usage: 'upstream <名称> {\n    ip_hash;\n    server ...;\n}',
      example: 'upstream backend {\n    ip_hash;\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n}',
      tags: ['ip_hash', '会话保持', '哈希', '调度']
    },
    {
      cmd: 'least_conn',
      title: '最少连接调度',
      cat: '负载均衡',
      desc: '把新请求分配给当前连接数最少的后端，适合请求耗时差异较大的服务。',
      usage: 'upstream <名称> {\n    least_conn;\n    server ...;\n}',
      example: 'upstream backend {\n    least_conn;\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n}',
      tags: ['least_conn', '最少连接', '调度', '均衡']
    },
    {
      cmd: 'server ... weight=',
      title: '加权轮询',
      cat: '负载均衡',
      desc: '默认轮询按权重分配请求，权重越高分到越多，适合机器配置不一致的集群。',
      usage: 'server <地址> weight=<权重>;',
      example: 'upstream backend {\n    server 10.0.0.11:8080 weight=3;\n    server 10.0.0.12:8080 weight=1;\n    server 10.0.0.13:8080 backup;\n}',
      tags: ['weight', '权重', '轮询', 'backup']
    },
    {
      cmd: 'server ... backup',
      title: '备用后端',
      cat: '负载均衡',
      desc: '标记 backup 的服务器平时不接流量，只有主服务器全部不可用时才启用。',
      usage: 'server <地址> backup;',
      example: 'upstream backend {\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n    server 10.0.0.13:8080 backup;\n}',
      tags: ['backup', '备用', '故障转移', '高可用']
    },
    {
      cmd: 'keepalive',
      title: '上游长连接池',
      cat: '负载均衡',
      desc: '在 upstream 中开启到后端的连接复用，需同时设置 proxy_http_version 1.1 和 Connection 头。',
      usage: 'upstream <名称> {\n    keepalive <数量>;\n}',
      example: 'upstream backend {\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n    keepalive 32;\n}\n\nserver {\n    location / {\n        proxy_http_version 1.1;\n        proxy_set_header Connection "";\n        proxy_pass http://backend;\n    }\n}',
      tags: ['keepalive', '连接池', '复用', '性能']
    },
    {
      cmd: 'root',
      title: '站点根目录',
      cat: '静态资源',
      desc: '把 URI 拼接到 root 后面得到文件路径；location 中 root 会保留完整 URI。',
      usage: 'root <目录>;',
      example: 'server {\n    root /var/www/html;\n    location /assets/ {\n        root /var/www;\n        # /assets/a.png -> /var/www/assets/a.png\n    }\n}',
      tags: ['root', '根目录', '静态', '路径']
    },
    {
      cmd: 'alias',
      title: '路径别名',
      cat: '静态资源',
      desc: '用 alias 替换匹配到的 location 前缀，目录结尾建议保持一致，避免路径拼接错误。',
      usage: 'location <路径> {\n    alias <目录>;\n}',
      example: 'location /static/ {\n    alias /data/files/;\n    # /static/a.png -> /data/files/a.png\n}\n\nlocation = /favicon.ico {\n    alias /var/www/favicon.ico;\n}',
      tags: ['alias', '别名', '路径', '静态']
    },
    {
      cmd: 'index',
      title: '默认首页',
      cat: '静态资源',
      desc: '请求目录时依次尝试的索引文件，找不到时可能返回 403 或交给后续处理。',
      usage: 'index <文件...>;',
      example: 'index index.html index.htm;\n\nlocation / {\n    index index.html;\n    try_files $uri $uri/ =404;\n}',
      tags: ['index', '首页', '目录', '静态']
    },
    {
      cmd: 'try_files',
      title: '按顺序尝试文件',
      cat: '静态资源',
      desc: '依次检查文件或目录，最后一个参数作为兜底（内部跳转、=404 或命名 location）。SPA 常用。',
      usage: 'try_files <候选...> <兜底>;',
      example: 'location / {\n    try_files $uri $uri/ /index.html;\n}\n\nlocation /api/ {\n    try_files $uri @backend;\n}\n\nlocation @backend {\n    proxy_pass http://backend;\n}',
      tags: ['try_files', 'SPA', '兜底', '路由']
    },
    {
      cmd: 'autoindex',
      title: '目录列表',
      cat: '静态资源',
      desc: '开启后浏览器可看到目录文件列表，仅建议用于内部文件服务，公网暴露需谨慎。',
      usage: 'autoindex on|off;',
      example: 'location /files/ {\n    alias /data/files/;\n    autoindex on;\n    autoindex_exact_size off;\n    autoindex_localtime on;\n}',
      tags: ['autoindex', '目录', '列表', '文件服务']
    },
    {
      cmd: 'location ~* \\.(js|css|png)$',
      title: '静态资源匹配',
      cat: '静态资源',
      desc: '用不区分大小写的正则匹配常见静态扩展名，统一设置缓存和日志策略。',
      usage: 'location ~* \\.(扩展名)$ { ... }',
      example: 'location ~* \\.(js|css|png|jpg|jpeg|gif|svg|woff2?)$ {\n    expires 30d;\n    add_header Cache-Control "public, immutable";\n    access_log off;\n}',
      tags: ['正则', '静态资源', '扩展名', '缓存']
    },
    {
      cmd: 'gzip on',
      title: '开启 gzip 压缩',
      cat: '缓存与压缩',
      desc: '对文本响应做 gzip 压缩，减少传输体积；已压缩的图片、视频不要再压。',
      usage: 'gzip on;',
      example: 'gzip on;\ngzip_comp_level 5;\ngzip_min_length 1k;\ngzip_vary on;\ngzip_proxied any;',
      tags: ['gzip', '压缩', '传输', '性能']
    },
    {
      cmd: 'gzip_types',
      title: '指定压缩类型',
      cat: '缓存与压缩',
      desc: '默认只压缩 text/html，需要显式添加 JS、CSS、JSON、SVG 等 MIME 类型。',
      usage: 'gzip_types <MIME...>;',
      example: 'gzip_types text/plain text/css application/json\n           application/javascript text/xml application/xml\n           image/svg+xml;',
      tags: ['gzip_types', 'MIME', '压缩', '类型']
    },
    {
      cmd: 'gzip_min_length',
      title: '压缩最小长度',
      cat: '缓存与压缩',
      desc: '小于该长度的响应不压缩，避免小文件压缩后反而变大，通常设为 1k。',
      usage: 'gzip_min_length <大小>;',
      example: 'gzip_min_length 1k;\ngzip_buffers 16 8k;\ngzip_http_version 1.1;',
      tags: ['gzip_min_length', '小文件', '阈值', '压缩']
    },
    {
      cmd: 'expires',
      title: '设置缓存过期',
      cat: '缓存与压缩',
      desc: '通过 Expires 和 Cache-Control 控制浏览器缓存时间；负值表示不缓存，max 表示长期缓存。',
      usage: 'expires <时间>;',
      example: 'location ~* \\.(css|js|png)$ {\n    expires 30d;\n}\n\nlocation = /index.html {\n    expires -1;\n}\n\nlocation /api/ {\n    expires off;\n}',
      tags: ['expires', '缓存', '浏览器', 'Cache-Control']
    },
    {
      cmd: 'add_header Cache-Control',
      title: '自定义缓存头',
      cat: '缓存与压缩',
      desc: '精确控制 Cache-Control，如 public、private、no-store、immutable；注意 add_header 的继承规则。',
      usage: 'add_header Cache-Control "<值>";',
      example: 'location ~* \\.(js|css)$ {\n    add_header Cache-Control "public, max-age=31536000, immutable";\n}\n\nlocation /api/ {\n    add_header Cache-Control "no-store";\n}',
      tags: ['Cache-Control', '缓存头', 'immutable', 'no-store']
    },
    {
      cmd: 'proxy_cache_path',
      title: '定义代理缓存目录',
      cat: '缓存与压缩',
      desc: '在 http 块中声明缓存路径、内存索引大小、磁盘上限与失效时间，需先创建目录。',
      usage: 'proxy_cache_path <目录> keys_zone=<名称>:<大小> ...;',
      example: 'proxy_cache_path /var/cache/nginx levels=1:2\n                 keys_zone=api_cache:10m\n                 max_size=1g inactive=60m\n                 use_temp_path=off;',
      tags: ['proxy_cache_path', '缓存目录', 'keys_zone', '磁盘']
    },
    {
      cmd: 'proxy_cache',
      title: '启用代理缓存',
      cat: '缓存与压缩',
      desc: '在 location 中引用缓存区，配合 proxy_cache_valid、proxy_cache_key 控制缓存键与时长。',
      usage: 'proxy_cache <名称>;',
      example: 'proxy_cache api_cache;\nproxy_cache_key "$scheme$request_method$host$request_uri";\nproxy_cache_valid 200 10m;\nproxy_cache_valid 404 1m;\nadd_header X-Cache-Status $upstream_cache_status;',
      tags: ['proxy_cache', '缓存', 'upstream_cache_status', '命中']
    },
    {
      cmd: 'listen 443 ssl',
      title: '启用 HTTPS 监听',
      cat: 'HTTPS',
      desc: '在 server 中监听 443 并开启 ssl，HTTP/2 可写在同一行（新版本用 http2 on）。',
      usage: 'listen 443 ssl [http2];',
      example: 'server {\n    listen 443 ssl http2;\n    server_name example.com;\n\n    ssl_certificate /etc/nginx/ssl/fullchain.pem;\n    ssl_certificate_key /etc/nginx/ssl/privkey.pem;\n}',
      tags: ['443', 'ssl', 'https', 'http2']
    },
    {
      cmd: 'ssl_certificate',
      title: '证书文件',
      cat: 'HTTPS',
      desc: '指定服务器证书链文件，通常包含站点证书和中间证书，顺序为站点在前。',
      usage: 'ssl_certificate <证书路径>;',
      example: 'ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;\nssl_certificate /etc/nginx/ssl/example.crt;\n\n# 检查证书与私钥是否匹配\nopenssl x509 -noout -modulus -in cert.pem | openssl md5',
      tags: ['ssl_certificate', '证书', 'fullchain', 'HTTPS']
    },
    {
      cmd: 'ssl_certificate_key',
      title: '私钥文件',
      cat: 'HTTPS',
      desc: '指定与证书匹配的私钥，权限应限制为 root 或 nginx 用户可读。',
      usage: 'ssl_certificate_key <私钥路径>;',
      example: 'ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;\n\n# 权限\nchmod 600 /etc/nginx/ssl/privkey.pem\nchown root:root /etc/nginx/ssl/privkey.pem',
      tags: ['ssl_certificate_key', '私钥', '权限', 'HTTPS']
    },
    {
      cmd: 'ssl_protocols',
      title: '协议版本',
      cat: 'HTTPS',
      desc: '只启用安全的 TLS 版本，建议 TLSv1.2 与 TLSv1.3，禁用 SSLv3、TLSv1.0/1.1。',
      usage: 'ssl_protocols <版本...>;',
      example: 'ssl_protocols TLSv1.2 TLSv1.3;\nssl_prefer_server_ciphers off;\nssl_ciphers HIGH:!aNULL:!MD5;',
      tags: ['ssl_protocols', 'TLS', '版本', '安全']
    },
    {
      cmd: 'ssl_session_cache',
      title: '会话复用',
      cat: 'HTTPS',
      desc: '缓存 TLS 会话，减少重复握手开销；shared 可在多个 worker 间共享。',
      usage: 'ssl_session_cache shared:<名称>:<大小>;',
      example: 'ssl_session_cache shared:SSL:10m;\nssl_session_timeout 1d;\nssl_session_tickets off;',
      tags: ['ssl_session_cache', '会话', '复用', '性能']
    },
    {
      cmd: 'return 301 https://',
      title: 'HTTP 跳转 HTTPS',
      cat: 'HTTPS',
      desc: '在 80 端口 server 中把请求永久重定向到 HTTPS，保留原始 URI。',
      usage: 'return 301 https://$host$request_uri;',
      example: 'server {\n    listen 80;\n    server_name example.com www.example.com;\n    return 301 https://$host$request_uri;\n}\n\n# 临时跳转用 302',
      tags: ['301', '跳转', 'HTTPS', '重定向']
    },
    {
      cmd: 'limit_req_zone',
      title: '定义请求限速区',
      cat: '限流与安全',
      desc: '在 http 块中按 key 定义令牌桶，rate 为每秒/每分钟速率，需配合 limit_req 使用。',
      usage: 'limit_req_zone <key> zone=<名称>:<大小> rate=<速率>;',
      example: 'limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;\nlimit_req_zone $server_name zone=global_limit:10m rate=100r/s;',
      tags: ['limit_req_zone', '限流', '令牌桶', 'rate']
    },
    {
      cmd: 'limit_req',
      title: '应用请求限流',
      cat: '限流与安全',
      desc: '在 location 中启用限流，burst 允许突发排队，nodelay 让突发立即处理，超出返回 503。',
      usage: 'limit_req zone=<名称> burst=<数量> [nodelay];',
      example: 'location /api/ {\n    limit_req zone=api_limit burst=20 nodelay;\n    limit_req_status 429;\n    proxy_pass http://backend;\n}',
      tags: ['limit_req', '限流', 'burst', '429']
    },
    {
      cmd: 'limit_conn_zone',
      title: '定义连接数区',
      cat: '限流与安全',
      desc: '按 key 统计并发连接数，常用于限制单 IP 同时连接数，防止资源被占满。',
      usage: 'limit_conn_zone <key> zone=<名称>:<大小>;',
      example: 'limit_conn_zone $binary_remote_addr zone=conn_limit:10m;\nlimit_conn_zone $server_name zone=server_conn:10m;',
      tags: ['limit_conn_zone', '并发', '连接数', '防刷']
    },
    {
      cmd: 'limit_conn',
      title: '应用连接数限制',
      cat: '限流与安全',
      desc: '在 location 中限制每个 key 的并发连接数，超出时返回 503（可自定义状态码）。',
      usage: 'limit_conn <名称> <数量>;',
      example: 'location /download/ {\n    limit_conn conn_limit 5;\n    limit_conn_status 429;\n    alias /data/files/;\n}',
      tags: ['limit_conn', '并发限制', '下载', '429']
    },
    {
      cmd: 'client_max_body_size',
      title: '上传大小限制',
      cat: '限流与安全',
      desc: '限制请求体大小，默认 1m。上传大文件或收到 413 时应调大该值。',
      usage: 'client_max_body_size <大小>;',
      example: 'client_max_body_size 20m;\n\nlocation /upload/ {\n    client_max_body_size 200m;\n    proxy_pass http://backend;\n}',
      tags: ['client_max_body_size', '上传', '413', '大小']
    },
    {
      cmd: 'allow / deny',
      title: 'IP 访问控制',
      cat: '限流与安全',
      desc: '按来源地址放行或拒绝，规则自上而下匹配，最后可用 deny all 兜底。',
      usage: 'allow <地址|网段>;\ndeny <地址|网段>;',
      example: 'location /admin/ {\n    allow 10.0.0.0/8;\n    allow 192.168.1.0/24;\n    deny all;\n}\n\n# 只拒绝某个 IP\ndeny 203.0.113.10;',
      tags: ['allow', 'deny', '访问控制', 'IP']
    },
    {
      cmd: 'auth_basic',
      title: '基础认证',
      cat: '限流与安全',
      desc: '启用 HTTP Basic Auth，需配合 auth_basic_user_file；适合内部工具，不建议作为唯一安全措施。',
      usage: 'auth_basic "<提示>";\nauth_basic_user_file <密码文件>;',
      example: 'location /admin/ {\n    auth_basic "Restricted";\n    auth_basic_user_file /etc/nginx/.htpasswd;\n}\n\n# 生成密码文件\n# htpasswd -c /etc/nginx/.htpasswd admin',
      tags: ['auth_basic', '认证', 'htpasswd', '内部']
    },
    {
      cmd: 'server_tokens off',
      title: '隐藏版本号',
      cat: '限流与安全',
      desc: '关闭错误页和响应头中的 Nginx 版本信息，减少暴露面；不会隐藏 Server: nginx 本身。',
      usage: 'server_tokens off;',
      example: 'server_tokens off;\n\n# 同时补充安全响应头\nadd_header X-Content-Type-Options nosniff;\nadd_header X-Frame-Options SAMEORIGIN;\nadd_header Referrer-Policy strict-origin-when-cross-origin;',
      tags: ['server_tokens', '版本号', '安全', '响应头']
    },
    {
      cmd: '静态站点片段',
      title: '静态站点配置',
      cat: '常用片段',
      desc: '完整的静态站点 server 块：根目录、首页、缓存与 404 处理。',
      usage: 'server { ... }',
      example: 'server {\n    listen 80;\n    server_name static.example.com;\n    root /var/www/static;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ =404;\n    }\n\n    location ~* \\.(css|js|png|jpg|svg|woff2)$ {\n        expires 30d;\n        add_header Cache-Control "public";\n    }\n}',
      tags: ['静态站点', '片段', 'root', '缓存']
    },
    {
      cmd: '反向代理片段',
      title: '反向代理配置',
      cat: '常用片段',
      desc: '把站点请求转发到本地应用，包含常用请求头、超时和 WebSocket 支持。',
      usage: 'server { location / { proxy_pass ...; } }',
      example: 'server {\n    listen 80;\n    server_name app.example.com;\n\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n        proxy_http_version 1.1;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n    }\n}',
      tags: ['反向代理', '片段', 'proxy_pass', 'WebSocket']
    },
    {
      cmd: 'SPA 路由片段',
      title: '单页应用路由',
      cat: '常用片段',
      desc: '前端 history 路由回退到 index.html，同时避免把静态资源和 API 请求也回退。',
      usage: 'location / { try_files $uri $uri/ /index.html; }',
      example: 'server {\n    listen 80;\n    root /var/www/spa;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ /index.html;\n    }\n\n    location /api/ {\n        proxy_pass http://backend;\n    }\n}',
      tags: ['SPA', 'history', '前端路由', 'try_files']
    },
    {
      cmd: 'HTTPS 完整片段',
      title: 'HTTPS 完整配置',
      cat: '常用片段',
      desc: '包含证书、协议、会话缓存、HSTS 与 HTTP 跳转的完整 HTTPS 站点模板。',
      usage: 'server { listen 443 ssl; ... }',
      example: 'server {\n    listen 80;\n    server_name example.com;\n    return 301 https://$host$request_uri;\n}\n\nserver {\n    listen 443 ssl http2;\n    server_name example.com;\n\n    ssl_certificate /etc/nginx/ssl/fullchain.pem;\n    ssl_certificate_key /etc/nginx/ssl/privkey.pem;\n    ssl_protocols TLSv1.2 TLSv1.3;\n    ssl_session_cache shared:SSL:10m;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n    }\n}',
      tags: ['HTTPS', '片段', '证书', 'HSTS']
    },
    {
      cmd: '维护页片段',
      title: '维护模式',
      cat: '常用片段',
      desc: '通过存在性检查快速切换维护页，返回 503 并带上维护页面，不影响后续恢复。',
      usage: 'if (-f <标记文件>) { return 503; }',
      example: 'server {\n    listen 80;\n    server_name example.com;\n\n    if (-f /etc/nginx/maintenance.on) {\n        return 503;\n    }\n\n    error_page 503 /maintenance.html;\n    location = /maintenance.html {\n        root /var/www;\n        internal;\n    }\n}',
      tags: ['维护', '503', 'error_page', '开关']
    },
    {
      cmd: 'nginx -v',
      title: '查看版本号',
      cat: '配置检查',
      desc: '只输出版本号，信息写到标准错误；脚本里取值需要重定向 2>&1。',
      usage: 'nginx -v',
      example: 'nginx -v\nnginx -v 2>&1\n\n# 输出示例\n# nginx version: nginx/1.24.0',
      tags: ['-v', '版本', 'version', '脚本']
    },
    {
      cmd: 'nginx -V',
      title: '查看编译参数',
      cat: '配置检查',
      desc: '输出版本、编译参数、模块列表和配置路径，排查模块是否编入时必用；输出同样在标准错误。',
      usage: 'nginx -V',
      example: 'nginx -V 2>&1\n\n# 只看模块\nnginx -V 2>&1 | tr " " "\\n" | grep -E "with-|prefix"\n\n# 确认是否带 http_ssl_module\nnginx -V 2>&1 | grep -o with-http_ssl_module',
      tags: ['-V', '编译参数', '模块', 'configure']
    },
    {
      cmd: 'open_log_file_cache',
      title: '缓存日志文件句柄',
      cat: '日志',
      desc: '缓存日志文件描述符，减少高并发下反复 open/close；与 open_log_file_cache off 相对。',
      usage: 'open_log_file_cache max=<数量> inactive=<时间> min_uses=<次数> valid=<时间>;',
      example: 'open_log_file_cache max=1000 inactive=60s min_uses=2 valid=60s;\n\n# 日志目录频繁轮转时可关闭\nopen_log_file_cache off;',
      tags: ['open_log_file_cache', '日志', '句柄', '性能']
    },
    {
      cmd: 'worker_rlimit_nofile',
      title: 'Worker 文件句柄上限',
      cat: '常用配置',
      desc: '在 main 上下文设置单个 worker 可打开的文件数，需不低于 worker_connections 的两倍左右。',
      usage: 'worker_rlimit_nofile <数量>;',
      example: 'worker_rlimit_nofile 65535;\n\nevents {\n    worker_connections 10240;\n}\n\n# systemd 管理的 Nginx 还需同步\n# LimitNOFILE=65535',
      tags: ['worker_rlimit_nofile', '文件句柄', 'ulimit', '性能']
    },
    {
      cmd: 'keepalive_requests',
      title: '单连接最大请求数',
      cat: '常用配置',
      desc: '一条长连接最多处理多少个请求后关闭，默认 1000；过高会放大单连接占用，过低增加握手。',
      usage: 'keepalive_requests <数量>;',
      example: 'keepalive_requests 1000;\nkeepalive_requests 2000;\n\n# 与超时一起观察\nkeepalive_timeout 65s;',
      tags: ['keepalive_requests', '长连接', '请求数', '复用']
    },
    {
      cmd: 'types { }',
      title: '自定义 MIME 映射',
      cat: '常用配置',
      desc: '在 http、server 或 location 中追加扩展名到 Content-Type 的映射，常用于 WASM、字体等新类型。',
      usage: 'types {\n    <MIME> <扩展名...>;\n}',
      example: 'types {\n    text/html            html htm;\n    application/wasm     wasm;\n    font/woff2           woff2;\n    application/manifest+json webmanifest;\n}',
      tags: ['types', 'MIME', 'Content-Type', '扩展名']
    },
    {
      cmd: 'charset',
      title: '设置响应字符集',
      cat: '常用配置',
      desc: '为指定类型的响应添加 charset，避免中文页面乱码；可用 charset_types 调整生效范围。',
      usage: 'charset <字符集>;',
      example: 'charset utf-8;\ncharset_types text/html text/plain text/css application/json;\n\n# 关闭继承来的 charset\ncharset off;',
      tags: ['charset', 'utf-8', '编码', '乱码']
    },
    {
      cmd: 'proxy_redirect',
      title: '重写上游跳转地址',
      cat: '反向代理',
      desc: '改写上游返回的 Location 和 Refresh 头中的地址，避免把内部地址暴露给客户端。',
      usage: 'proxy_redirect <上游地址> <替换地址>;',
      example: 'proxy_redirect http://backend:8080/ /;\nproxy_redirect http://127.0.0.1:3000/ https://app.example.com/;\n\n# 保持上游原样\nproxy_redirect off;\n# 使用默认替换\nproxy_redirect default;',
      tags: ['proxy_redirect', 'Location', '跳转', '反向代理']
    },
    {
      cmd: 'proxy_buffers',
      title: '上游响应缓冲区',
      cat: '反向代理',
      desc: '设置每个连接的响应缓冲区块数量和大小，缓冲不足会写临时文件，影响大响应性能。',
      usage: 'proxy_buffers <数量> <大小>;',
      example: 'proxy_buffers 8 16k;\nproxy_buffer_size 16k;\nproxy_busy_buffers_size 32k;\n\n# 大响应或下载场景可适当调大\nproxy_max_temp_file_size 1024m;',
      tags: ['proxy_buffers', '缓冲区', '响应', '性能']
    },
    {
      cmd: 'proxy_busy_buffers_size',
      title: '忙碌缓冲区上限',
      cat: '反向代理',
      desc: '限制正在向客户端发送时占用的缓冲区总量，通常设为 proxy_buffers 单块大小的两倍。',
      usage: 'proxy_busy_buffers_size <大小>;',
      example: 'proxy_buffers 8 16k;\nproxy_busy_buffers_size 32k;\n\n# 调大后可减少上游等待，但更占内存\nproxy_busy_buffers_size 64k;',
      tags: ['proxy_busy_buffers_size', '缓冲', '上游', '内存']
    },
    {
      cmd: 'proxy_hide_header',
      title: '隐藏上游响应头',
      cat: '反向代理',
      desc: '在转发给客户端前移除指定响应头，常用于隐藏后端版本、框架和调试信息。',
      usage: 'proxy_hide_header <响应头>;',
      example: 'proxy_hide_header X-Powered-By;\nproxy_hide_header X-AspNet-Version;\nproxy_hide_header Server;\n\n# 需要保留时用 proxy_pass_header\nproxy_pass_header Date;',
      tags: ['proxy_hide_header', '响应头', '隐藏', '安全']
    },
    {
      cmd: 'max_fails',
      title: '后端失败次数阈值',
      cat: '负载均衡',
      desc: 'upstream 中单个 server 在 fail_timeout 窗口内失败达到该次数后暂时摘除，0 表示不检查。',
      usage: 'server <地址> max_fails=<次数>;',
      example: 'upstream backend {\n    server 10.0.0.11:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.0.12:8080 max_fails=3 fail_timeout=30s;\n}\n\n# 配合重试\nproxy_next_upstream error timeout http_502;',
      tags: ['max_fails', '失败', '摘除', 'upstream']
    },
    {
      cmd: 'fail_timeout',
      title: '失败统计与摘除时长',
      cat: '负载均衡',
      desc: '既是失败次数的统计窗口，也是服务器被摘除后的等待时间；超时后重新尝试该后端。',
      usage: 'server <地址> max_fails=<次数> fail_timeout=<时间>;',
      example: 'upstream backend {\n    server 10.0.0.11:8080 max_fails=2 fail_timeout=10s;\n    server 10.0.0.12:8080 max_fails=2 fail_timeout=10s;\n}\n\n# 快速恢复用较短时间，避免抖动用较长时间',
      tags: ['fail_timeout', '摘除', '恢复', '健康检查']
    },
    {
      cmd: 'return 302',
      title: '临时重定向',
      cat: '常用配置',
      desc: '返回 302 临时跳转，浏览器不会长期缓存；可指向相对路径或完整 URL。',
      usage: 'return 302 <目标地址>;',
      example: 'location = /old {\n    return 302 /new;\n}\n\nlocation = /login {\n    return 302 https://sso.example.com/login?next=$request_uri;\n}',
      tags: ['302', '临时跳转', '重定向', 'return']
    },
    {
      cmd: 'return 404',
      title: '直接返回 404',
      cat: '常用配置',
      desc: '不查磁盘直接返回 404，也可返回空响应体；常用于屏蔽敏感路径或统一错误响应。',
      usage: 'return 404;',
      example: 'location ~ /\\.(git|env|svn) {\n    return 404;\n}\n\nlocation = /hidden {\n    return 404 "not found";\n}',
      tags: ['404', '拒绝', '敏感文件', 'return']
    },
    {
      cmd: 'rewrite',
      title: 'URI 重写',
      cat: '常用配置',
      desc: '按正则重写 URI，last 重新匹配 location、break 停止、redirect 返回 302、permanent 返回 301。',
      usage: 'rewrite <正则> <替换> [last|break|redirect|permanent];',
      example: 'rewrite ^/user/(\\d+)$ /profile?id=$1 last;\nrewrite ^/old/(.*)$ /new/$1 permanent;\n\n# 去掉末尾斜杠\nrewrite ^/(.*)/$ /$1 permanent;',
      tags: ['rewrite', '重写', 'last', 'permanent']
    },
    {
      cmd: 'gzip_static',
      title: '发送预压缩文件',
      cat: '缓存与压缩',
      desc: '存在同名 .gz 文件时直接返回，省去实时压缩 CPU；通常由构建流程预生成。',
      usage: 'gzip_static on|off|always;',
      example: 'gzip_static on;\n\n# 客户端不支持 gzip 时解压返回（需模块支持）\ngunzip on;\n\n# 构建时预压缩\n# gzip -k -9 dist/app.js',
      tags: ['gzip_static', '预压缩', '.gz', '静态']
    },
    {
      cmd: 'etag',
      title: '控制 ETag',
      cat: '缓存与压缩',
      desc: '开启或关闭 ETag 响应头；多台后端生成规则不一致时，关闭可避免协商缓存失效。',
      usage: 'etag on|off;',
      example: 'etag on;\n\n# 多实例或动态内容关闭\netag off;\n\n# 配合条件请求\nif_modified_since exact;',
      tags: ['etag', '缓存', '协商缓存', '响应头']
    },
    {
      cmd: 'if_modified_since',
      title: 'If-Modified-Since 处理',
      cat: '缓存与压缩',
      desc: '控制如何比较 If-Modified-Since：exact 精确、before 只认更早、off 忽略；影响 304 命中。',
      usage: 'if_modified_since off|exact|before;',
      example: 'if_modified_since exact;\nif_modified_since before;\n\n# 忽略客户端条件，始终返回完整响应\nif_modified_since off;',
      tags: ['if_modified_since', '304', '条件请求', '缓存']
    },
    {
      cmd: 'ssl_dhparam',
      title: 'DH 参数文件',
      cat: 'HTTPS',
      desc: '为 TLS1.2 的 DHE 套件提供 DH 参数；文件不存在或过短会导致握手失败。',
      usage: 'ssl_dhparam <文件路径>;',
      example: 'ssl_dhparam /etc/nginx/ssl/dhparam.pem;\n\n# 生成 2048 位参数（耗时较长）\n# openssl dhparam -out /etc/nginx/ssl/dhparam.pem 2048\n\n# 只用 ECDHE 时可不配置',
      tags: ['ssl_dhparam', 'DH', 'DHE', 'TLS']
    },
    {
      cmd: 'ssl_stapling',
      title: 'OCSP Stapling',
      cat: 'HTTPS',
      desc: '由服务器代取 OCSP 响应并随握手下发，减少客户端额外请求；需配置信任链和 DNS 解析器。',
      usage: 'ssl_stapling on;\nssl_stapling_verify on;',
      example: 'ssl_stapling on;\nssl_stapling_verify on;\nssl_trusted_certificate /etc/nginx/ssl/chain.pem;\nresolver 8.8.8.8 1.1.1.1 valid=300s;\nresolver_timeout 5s;',
      tags: ['ssl_stapling', 'OCSP', '证书', 'HTTPS']
    },
    {
      cmd: 'client_body_buffer_size',
      title: '请求体缓冲区',
      cat: '限流与安全',
      desc: '接收请求体的内存缓冲区大小，超出部分写入临时文件；上传场景适当调大可减少磁盘 IO。',
      usage: 'client_body_buffer_size <大小>;',
      example: 'client_body_buffer_size 128k;\nclient_body_temp_path /var/cache/nginx/client_temp;\n\nlocation /upload/ {\n    client_body_buffer_size 1m;\n    client_max_body_size 200m;\n}',
      tags: ['client_body_buffer_size', '请求体', '上传', '缓冲']
    },
    {
      cmd: 'client_header_buffer_size',
      title: '请求头缓冲区',
      cat: '限流与安全',
      desc: '接收请求行的初始缓冲区大小，默认 1k；Cookie 或 Authorization 很大时需要调大。',
      usage: 'client_header_buffer_size <大小>;',
      example: 'client_header_buffer_size 4k;\nlarge_client_header_buffers 4 16k;\n\n# 出现 400 Request Header Or Cookie Too Large 时调整',
      tags: ['client_header_buffer_size', '请求头', 'Cookie', '400']
    },
    {
      cmd: 'large_client_header_buffers',
      title: '大请求头缓冲区',
      cat: '限流与安全',
      desc: '当初始请求头缓冲区不够时使用的大缓冲区，数量和大小共同决定单请求头上限。',
      usage: 'large_client_header_buffers <数量> <大小>;',
      example: 'large_client_header_buffers 4 16k;\nlarge_client_header_buffers 8 32k;\n\n# 过大请求头应结合 WAF 一起限制\nclient_header_timeout 15s;',
      tags: ['large_client_header_buffers', '请求头', '大小', '400']
    },
    {
      cmd: 'limit_rate',
      title: '单连接限速',
      cat: '限流与安全',
      desc: '限制单个连接的响应传输速率，单位字节每秒（可用 k/m）；limit_rate_after 控制起始阈值。',
      usage: 'limit_rate <速率>;\nlimit_rate_after <大小>;',
      example: 'location /download/ {\n    limit_rate 200k;\n    limit_rate_after 1m;\n}\n\n# 按变量动态限速\n# set $rate 100k;\n# limit_rate $rate;',
      tags: ['limit_rate', '限速', '带宽', '下载']
    },
    {
      cmd: 'satisfy',
      title: '组合访问控制',
      cat: '限流与安全',
      desc: '决定 access 与 auth 两类模块是全部满足还是任一满足，默认 all。',
      usage: 'satisfy all|any;',
      example: 'location /admin/ {\n    satisfy any;\n    allow 10.0.0.0/8;\n    deny all;\n    auth_basic "Restricted";\n    auth_basic_user_file /etc/nginx/.htpasswd;\n}\n\n# 内网直接放行，外网走密码',
      tags: ['satisfy', 'all', 'any', '访问控制']
    },
    {
      cmd: 'map',
      title: '变量映射',
      cat: '常用配置',
      desc: '在 http 块中根据源变量生成新变量，常用于 Connection 头、灰度标记和条件分支，比 if 更安全。',
      usage: 'map <源变量> <目标变量> {\n    <匹配> <值>;\n    default <值>;\n}',
      example: 'map $http_upgrade $connection_upgrade {\n    default upgrade;\n    ""      close;\n}\n\nmap $http_user_agent $is_bot {\n    default 0;\n    ~*(bot|crawler|spider) 1;\n}',
      tags: ['map', '变量', '映射', 'WebSocket']
    },
    {
      cmd: 'geo',
      title: '按 IP 生成变量',
      cat: '常用配置',
      desc: '根据客户端地址段生成变量值，常用于内网判断、分流和日志标记；支持 CIDR 与 default。',
      usage: 'geo [<源变量>] <目标变量> {\n    default <值>;\n    <网段> <值>;\n}',
      example: 'geo $is_internal {\n    default 0;\n    10.0.0.0/8 1;\n    192.168.0.0/16 1;\n}\n\n# 日志中输出\nlog_format main "$remote_addr $is_internal $request";',
      tags: ['geo', 'IP', '网段', '内网']
    },
    {
      cmd: 'split_clients',
      title: '按比例分流',
      cat: '负载均衡',
      desc: '按哈希百分比把请求分到不同取值，适合灰度发布和 A/B 测试；比例之和应为 100%。',
      usage: 'split_clients <字符串> <目标变量> {\n    <百分比>% <值>;\n    * <值>;\n}',
      example: 'split_clients "${remote_addr}${http_user_agent}" $variant {\n    10%     "canary";\n    90%     "stable";\n    *       "stable";\n}\n\n# 在 upstream 或日志中使用 $variant',
      tags: ['split_clients', '分流', '灰度', 'AB测试']
    },
    {
      cmd: 'resolver',
      title: '配置 DNS 解析器',
      cat: '反向代理',
      desc: '为变量形式的 proxy_pass、OCSP 等提供运行时 DNS 解析；不配置时变量域名无法解析。',
      usage: 'resolver <DNS地址...> [valid=<时间>];',
      example: 'resolver 8.8.8.8 1.1.1.1 valid=30s ipv6=off;\nresolver_timeout 5s;\n\n# 变量形式的上游\nset $backend "http://api.internal:8080";\nproxy_pass $backend;',
      tags: ['resolver', 'DNS', '变量', 'proxy_pass']
    },
    {
      cmd: 'sub_filter',
      title: '替换响应内容',
      cat: '反向代理',
      desc: '在返回给客户端前替换响应体文本，需要关闭上游压缩并设置 sub_filter_types；只处理文本。',
      usage: 'sub_filter <原文本> <新文本>;',
      example: 'sub_filter "</head>" "<script src=/config.js></script></head>";\nsub_filter_once off;\nsub_filter_types text/html text/css application/javascript;\n\n# 上游压缩会阻止替换\nproxy_set_header Accept-Encoding "";',
      tags: ['sub_filter', '替换', '响应体', '反向代理']
    },
    {
      cmd: 'health_check',
      title: '主动健康检查',
      cat: '负载均衡',
      desc: '定期探测后端可用性并自动摘除故障节点，属于 NGINX Plus 功能；开源版需依赖被动检查或第三方模块。',
      usage: 'health_check [interval=<时间>] [fails=<次数>] [passes=<次数>] [uri=<路径>];',
      example: 'upstream backend {\n    zone backend 64k;\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n    health_check interval=5s fails=3 passes=2 uri=/health;\n}',
      tags: ['health_check', '健康检查', 'Plus', '故障转移']
    },
    {
      cmd: 'stub_status',
      title: '基础状态页',
      cat: '常用配置',
      desc: '输出连接数、请求数和读写状态，仅建议限制为本机或内网访问；更细指标需 Plus 或 exporter。',
      usage: 'location = /nginx_status {\n    stub_status;\n}',
      example: 'location = /nginx_status {\n    stub_status;\n    allow 127.0.0.1;\n    deny all;\n}\n\n# curl http://127.0.0.1/nginx_status\n# Active connections: 3',
      tags: ['stub_status', '状态页', '监控', '连接数']
    },
    {
      cmd: 'limit_except',
      title: '按方法限制访问',
      cat: '限流与安全',
      desc: '只对除指定方法外的请求应用内部访问规则，例如只允许内网执行写操作。',
      usage: 'limit_except <方法...> {\n    <访问规则>\n}',
      example: 'location /api/ {\n    limit_except GET HEAD {\n        allow 10.0.0.0/8;\n        deny all;\n    }\n    proxy_pass http://backend;\n}',
      tags: ['limit_except', '方法', '访问控制', '写操作']
    },
    {
      cmd: 'valid_referers',
      title: 'Referer 防盗链',
      cat: '限流与安全',
      desc: '校验 Referer 来源，配合 $invalid_referer 变量拒绝外站盗用图片或下载资源。',
      usage: 'valid_referers none|blocked|server_names|<域名...>;',
      example: 'location ~* \\.(jpg|png|gif|mp4)$ {\n    valid_referers none blocked server_names *.example.com;\n    if ($invalid_referer) {\n        return 403;\n    }\n}',
      tags: ['valid_referers', '防盗链', 'Referer', '403']
    }
  ];

  window.NginxData = { CATS: CATS, COMMANDS: COMMANDS };
})();
