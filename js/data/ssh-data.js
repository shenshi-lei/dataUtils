/* SSH 命令数据：独立成文件，供命令速查工具按需加载，挂到 window.SshData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', 'SSH 连接', '密钥管理', '端口转发', '配置文件', 'SCP', 'rsync', '免密与调试', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'ssh user@host',
      title: '登录远程主机',
      cat: 'SSH 连接',
      desc: '最基本的远程登录方式，默认使用 22 端口和当前用户名。',
      usage: 'ssh [user@]host',
      example: 'ssh root@192.168.1.10\nssh deploy@example.com\n\n# 不写用户名时使用本机当前用户名\nssh example.com\n\n# 指定端口\nssh -p 2222 deploy@example.com',
      tags: ['ssh', '登录', '远程', '连接']
    },
    {
      cmd: 'ssh -p <port>',
      title: '指定端口',
      cat: 'SSH 连接',
      desc: '连接非 22 端口的 SSH 服务；scp 对应的是大写 -P。',
      usage: 'ssh -p <port> user@host',
      example: 'ssh -p 2222 user@host\nssh -p 22022 deploy@example.com\n\n# 也可以写进 ~/.ssh/config\n# Host dev\n#   Port 2222',
      tags: ['端口', 'port', 'p', '连接']
    },
    {
      cmd: 'ssh -i <key>',
      title: '指定私钥',
      cat: 'SSH 连接',
      desc: '使用指定私钥文件登录，适合多套密钥或部署专用密钥。',
      usage: 'ssh -i <private_key> user@host',
      example: 'ssh -i ~/.ssh/id_ed25519 user@host\nssh -i ~/.ssh/deploy_key -p 2222 deploy@example.com\n\n# 私钥权限必须是 600\nchmod 600 ~/.ssh/deploy_key',
      tags: ['私钥', 'identity', 'i', '密钥']
    },
    {
      cmd: 'ssh -v',
      title: '调试连接过程',
      cat: 'SSH 连接',
      desc: '输出详细的握手与认证日志；-vv、-vvv 信息更详细，排查密钥和网络问题很有效。',
      usage: 'ssh -v user@host',
      example: 'ssh -v user@host\nssh -vvv user@host\n\n# 把调试日志写入文件\nssh -vvv user@host 2> ssh-debug.log',
      tags: ['调试', 'verbose', 'v', '日志']
    },
    {
      cmd: 'ssh -o <option>',
      title: '临时覆盖配置项',
      cat: 'SSH 连接',
      desc: '在命令行临时指定 ssh_config 选项，不修改配置文件，适合一次性连接。',
      usage: 'ssh -o Key=Value user@host',
      example: 'ssh -o StrictHostKeyChecking=no user@host\nssh -o ConnectTimeout=5 user@host\nssh -o Port=2222 user@host\nssh -o ProxyJump=bastion user@host\nssh -o User=deploy user@host',
      tags: ['option', 'o', '配置', '临时']
    },
    {
      cmd: 'ssh host command',
      title: '执行远程命令',
      cat: 'SSH 连接',
      desc: '不进入交互 shell，直接在远程执行一条命令并返回结果，适合脚本和巡检。',
      usage: 'ssh user@host "<command>"',
      example: 'ssh user@host "df -h"\nssh user@host "systemctl status nginx"\nssh user@host "uptime && whoami"\n\n# 需要交互或 sudo 时分配伪终端\nssh -t user@host "sudo bash"',
      tags: ['远程命令', 'command', '执行', '脚本']
    },
    {
      cmd: 'ssh -N',
      title: '不执行远程命令',
      cat: 'SSH 连接',
      desc: '只建立连接不打开 shell，通常与端口转发配合，常再加 -f 转入后台。',
      usage: 'ssh -N [-f] user@host',
      example: 'ssh -N -L 8080:localhost:80 user@host\nssh -f -N -D 1080 user@host\n\n# 检查隧道是否建立\nss -lntp | grep 8080',
      tags: ['-N', '隧道', '转发', '后台']
    },
    {
      cmd: 'ssh -X / -Y',
      title: 'X11 图形转发',
      cat: 'SSH 连接',
      desc: '把远程图形程序显示到本地；-X 使用不受信任转发，-Y 使用受信任转发。',
      usage: 'ssh -X user@host | ssh -Y user@host',
      example: 'ssh -X user@host\nssh -Y user@host\n\n# 远程启动图形程序\nssh -X user@host "firefox"\n\n# 服务端需开启 X11Forwarding yes',
      tags: ['X11', '图形', '转发', '-X']
    },
    {
      cmd: 'ssh-keygen -t ed25519 -C "<comment>"',
      title: '生成 Ed25519 密钥',
      cat: '密钥管理',
      desc: '生成现代的 Ed25519 密钥对，短小安全，是当前推荐的首选算法。',
      usage: 'ssh-keygen -t ed25519 -C "<comment>"',
      example: 'ssh-keygen -t ed25519 -C "me@example.com"\n\n# 默认生成\n# ~/.ssh/id_ed25519\n# ~/.ssh/id_ed25519.pub\n\n# 建议设置口令，直接回车则留空',
      tags: ['keygen', 'ed25519', '密钥', '生成']
    },
    {
      cmd: 'ssh-keygen -t rsa -b 4096',
      title: '生成 RSA 密钥',
      cat: '密钥管理',
      desc: '生成 4096 位 RSA 密钥，兼容老旧服务器；新环境优先使用 Ed25519。',
      usage: 'ssh-keygen -t rsa -b 4096 -C "<comment>"',
      example: 'ssh-keygen -t rsa -b 4096 -C "me@example.com"\n\n# 默认文件\n# ~/.ssh/id_rsa\n# ~/.ssh/id_rsa.pub',
      tags: ['rsa', 'keygen', '4096', '兼容']
    },
    {
      cmd: 'ssh-keygen -f <file> -N <passphrase>',
      title: '指定路径与口令生成密钥',
      cat: '密钥管理',
      desc: '非交互式指定私钥路径和口令，适合脚本批量生成；-N "" 表示空口令。',
      usage: 'ssh-keygen -t ed25519 -f <file> -N "<passphrase>"',
      example: 'ssh-keygen -t ed25519 -f ~/.ssh/deploy_key -N "" -C "deploy"\n\n# 空口令便于自动化，但私钥泄露风险更高\nchmod 600 ~/.ssh/deploy_key',
      tags: ['keygen', '路径', 'passphrase', '非交互']
    },
    {
      cmd: 'ssh-copy-id',
      title: '上传公钥到远程',
      cat: '密钥管理',
      desc: '把本地公钥追加到远程 ~/.ssh/authorized_keys，并自动修正权限，实现免密登录。',
      usage: 'ssh-copy-id [-i <pubkey>] [-p <port>] user@host',
      example: 'ssh-copy-id user@host\nssh-copy-id -i ~/.ssh/id_ed25519.pub user@host\nssh-copy-id -p 2222 user@host\n\n# 完成后测试\nssh user@host',
      tags: ['copy-id', '公钥', '免密', 'authorized_keys']
    },
    {
      cmd: 'eval "$(ssh-agent -s)"',
      title: '启动 ssh-agent',
      cat: '密钥管理',
      desc: '启动密钥代理并导出环境变量，之后 ssh-add 添加的私钥可在当前会话复用。',
      usage: 'eval "$(ssh-agent -s)"',
      example: 'eval "$(ssh-agent -s)"\nssh-add ~/.ssh/id_ed25519\nssh-add -l\n\n# 退出登录时清理\nssh-agent -k',
      tags: ['ssh-agent', '代理', '环境变量', 'agent']
    },
    {
      cmd: 'ssh-add',
      title: '把私钥加入代理',
      cat: '密钥管理',
      desc: '将私钥加载到 ssh-agent，避免每次连接都输入口令；-t 设置有效期。',
      usage: 'ssh-add [<key>]',
      example: 'ssh-add ~/.ssh/id_ed25519\nssh-add -l\nssh-add -t 3600 ~/.ssh/id_ed25519\n\n# 清空所有已加载密钥\nssh-add -D',
      tags: ['ssh-add', '私钥', 'agent', '口令']
    },
    {
      cmd: '~/.ssh/known_hosts',
      title: '管理已知主机指纹',
      cat: '密钥管理',
      desc: '记录已确认的服务器主机密钥；主机重装后指纹变化会报错，需要删除旧记录。',
      usage: 'ssh-keyscan <host> >> ~/.ssh/known_hosts',
      example: 'ssh-keyscan github.com >> ~/.ssh/known_hosts\n\n# 删除某主机的旧记录\nssh-keygen -R old-host\n\n# 查询记录\nssh-keygen -F github.com\n\n# 查看指纹\nssh-keygen -lf ~/.ssh/known_hosts',
      tags: ['known_hosts', '指纹', 'host key', '报错']
    },
    {
      cmd: 'ssh-keygen -p',
      title: '修改私钥口令',
      cat: '密钥管理',
      desc: '修改已有私钥的 passphrase；-N 可直接设置新口令，适合脚本。',
      usage: 'ssh-keygen -p -f <key>',
      example: 'ssh-keygen -p -f ~/.ssh/id_ed25519\n\n# 非交互设置新口令\nssh-keygen -p -f ~/.ssh/id_ed25519 -N "new-pass"\n\n# 移除口令\nssh-keygen -p -f ~/.ssh/id_ed25519 -N ""',
      tags: ['passphrase', '口令', '修改', 'keygen']
    },
    {
      cmd: 'ssh-keygen -y',
      title: '从私钥导出公钥',
      cat: '密钥管理',
      desc: '根据私钥重新生成对应的公钥内容，公钥丢失时可用它恢复。',
      usage: 'ssh-keygen -y -f <private_key>',
      example: 'ssh-keygen -y -f ~/.ssh/id_ed25519 > ~/.ssh/id_ed25519.pub\nchmod 644 ~/.ssh/id_ed25519.pub\n\n# 查看公钥指纹\nssh-keygen -lf ~/.ssh/id_ed25519.pub',
      tags: ['公钥', '导出', 'keygen', '恢复']
    },
    {
      cmd: 'ssh -L',
      title: '本地端口转发',
      cat: '端口转发',
      desc: '把本地端口映射到远程主机可访问的地址，常用于访问内网数据库或 Web 服务。',
      usage: 'ssh -L <local_port>:<target_host>:<target_port> user@host',
      example: 'ssh -L 8080:localhost:80 user@host\nssh -L 5432:db.internal:5432 user@bastion\n\n# 后台运行\nssh -f -N -L 8080:localhost:80 user@host\n\n# 访问\ncurl http://127.0.0.1:8080',
      tags: ['本地转发', '-L', '隧道', '端口']
    },
    {
      cmd: 'ssh -R',
      title: '远程端口转发',
      cat: '端口转发',
      desc: '把远程主机的端口映射回本地服务，适合把本地开发服务暴露给远程。',
      usage: 'ssh -R <remote_port>:<local_host>:<local_port> user@host',
      example: 'ssh -R 9000:localhost:3000 user@host\n\n# 让远程监听所有地址（服务端需 GatewayPorts yes）\nssh -R 0.0.0.0:9000:localhost:3000 user@host\n\n# 后台运行\nssh -f -N -R 9000:localhost:3000 user@host',
      tags: ['远程转发', '-R', '内网穿透', '端口']
    },
    {
      cmd: 'ssh -D',
      title: '动态 SOCKS5 代理',
      cat: '端口转发',
      desc: '在本地开一个 SOCKS5 代理端口，流量经 SSH 主机转发，可实现灵活代理。',
      usage: 'ssh -D <local_port> user@host',
      example: 'ssh -D 1080 -N user@host\n\n# 浏览器或系统代理设为\n# socks5://127.0.0.1:1080\n\n# 后台运行\nssh -f -N -D 1080 user@host',
      tags: ['动态转发', '-D', 'SOCKS5', '代理']
    },
    {
      cmd: 'ssh -L 多端口',
      title: '同时转发多个端口',
      cat: '端口转发',
      desc: '一条 SSH 命令可写多个 -L，把多个内网服务一起映射到本地。',
      usage: 'ssh -N -L p1:h1:p1 -L p2:h2:p2 user@host',
      example: 'ssh -N -L 8080:localhost:80 -L 3306:db.internal:3306 user@bastion\n\n# 后台运行\nssh -f -N -L 8080:localhost:80 -L 6379:redis.internal:6379 user@bastion',
      tags: ['多端口', '-L', '转发', '隧道']
    },
    {
      cmd: 'GatewayPorts yes',
      title: '允许远程转发对外监听',
      cat: '端口转发',
      desc: '服务端 sshd 默认只监听回环地址，开启 GatewayPorts 后 -R 才能绑定 0.0.0.0。',
      usage: 'GatewayPorts yes',
      example: '# /etc/ssh/sshd_config\nGatewayPorts yes\n\nsudo sshd -t\nsudo systemctl restart sshd\n\n# 客户端\nssh -R 0.0.0.0:9000:localhost:3000 user@host',
      tags: ['GatewayPorts', 'sshd', '远程转发', '监听']
    },
    {
      cmd: '~/.ssh/config',
      title: '主机别名配置',
      cat: '配置文件',
      desc: '为常用主机定义别名和连接参数，之后只需 ssh 别名即可，避免记长命令。',
      usage: 'Host <alias> ...',
      example: 'Host dev\n  HostName 192.168.1.10\n  User deploy\n  Port 2222\n  IdentityFile ~/.ssh/id_ed25519\n\n# 之后直接\nssh dev\nscp file dev:/tmp/',
      tags: ['config', '别名', 'Host', '配置']
    },
    {
      cmd: 'Host *',
      title: '全局默认配置',
      cat: '配置文件',
      desc: 'Host * 匹配所有主机，用来设置保活、密钥代理和默认选项。',
      usage: 'Host *',
      example: 'Host *\n  ServerAliveInterval 60\n  ServerAliveCountMax 3\n  AddKeysToAgent yes\n  IdentitiesOnly yes\n  TCPKeepAlive yes\n\n# 配置放在 ~/.ssh/config 顶部或底部均可，按首个匹配生效',
      tags: ['Host *', '全局', '默认', '配置']
    },
    {
      cmd: 'ProxyJump bastion',
      title: '通过跳板机连接',
      cat: '配置文件',
      desc: '在配置文件中指定跳板机，ssh 会自动建立两级连接，无需手动登录跳板机。',
      usage: 'ProxyJump <bastion>',
      example: 'Host bastion\n  HostName bastion.example.com\n  User ops\n\nHost internal\n  HostName 10.0.0.5\n  User deploy\n  ProxyJump bastion\n\nssh internal',
      tags: ['ProxyJump', '跳板机', '堡垒机', '内网']
    },
    {
      cmd: 'ServerAliveInterval 60',
      title: '连接保活',
      cat: '配置文件',
      desc: '定期发送保活包，防止 NAT 或防火墙断开空闲连接；配合 ServerAliveCountMax 控制重试次数。',
      usage: 'ServerAliveInterval 60',
      example: 'Host *\n  ServerAliveInterval 60\n  ServerAliveCountMax 3\n  TCPKeepAlive yes\n\n# 临时指定\nssh -o ServerAliveInterval=60 user@host',
      tags: ['保活', 'ServerAliveInterval', '断线', 'NAT']
    },
    {
      cmd: 'ControlMaster auto',
      title: '连接复用',
      cat: '配置文件',
      desc: '复用同一条 SSH 连接，后续连接几乎瞬间建立，批量 scp/ssh 时提升明显。',
      usage: 'ControlMaster auto',
      example: 'Host *\n  ControlMaster auto\n  ControlPath ~/.ssh/cm-%r@%h:%p\n  ControlPersist 10m\n\n# 查看已复用连接\nssh -O check user@host\n\n# 关闭复用连接\nssh -O exit user@host',
      tags: ['ControlMaster', '复用', '加速', '连接']
    },
    {
      cmd: 'Include ~/.ssh/config.d/*',
      title: '拆分配置文件',
      cat: '配置文件',
      desc: '把不同环境的主机配置拆到独立文件，用 Include 统一引入，便于版本管理。',
      usage: 'Include ~/.ssh/config.d/*',
      example: '# ~/.ssh/config\nInclude ~/.ssh/config.d/*\n\n# ~/.ssh/config.d/work\n# Host work\n#   HostName git.company.com\n#   User git',
      tags: ['Include', '拆分', 'config.d', '管理']
    },
    {
      cmd: 'chmod 600 ~/.ssh/id_ed25519',
      title: '修正密钥权限',
      cat: '配置文件',
      desc: 'SSH 对权限非常敏感，私钥必须 600、.ssh 目录 700，否则会拒绝使用。',
      usage: 'chmod 700 ~/.ssh && chmod 600 <key>',
      example: 'chmod 700 ~/.ssh\nchmod 600 ~/.ssh/id_ed25519\nchmod 644 ~/.ssh/id_ed25519.pub\nchmod 600 ~/.ssh/config\nchmod 600 ~/.ssh/authorized_keys',
      tags: ['权限', 'chmod', '600', '700']
    },
    {
      cmd: 'scp file user@host:path',
      title: '上传或下载文件',
      cat: 'SCP',
      desc: '基于 SSH 的文件复制；远程路径写成 user@host:path，下载时把远程放前面。',
      usage: 'scp <src> <dst>',
      example: 'scp app.tar.gz user@host:/opt/app/\nscp ./config.yml deploy@example.com:~/\n\n# 下载\nscp user@host:/var/log/app.log ./\nscp user@host:/tmp/report.csv ./reports/',
      tags: ['scp', '上传', '下载', '复制']
    },
    {
      cmd: 'scp -r',
      title: '递归复制目录',
      cat: 'SCP',
      desc: '复制整个目录，上传下载都适用；注意目标目录是否存在会影响结果。',
      usage: 'scp -r <dir> user@host:<path>',
      example: 'scp -r ./dist user@host:/var/www/\nscp -r user@host:/var/www/html ./backup/\n\n# 保留权限和时间戳\nscp -rp ./dist user@host:/var/www/',
      tags: ['scp', '目录', '递归', '-r']
    },
    {
      cmd: 'scp -P',
      title: 'scp 指定端口',
      cat: 'SCP',
      desc: 'scp 使用大写 -P 指定端口，小写 -p 表示保留文件属性，不要混淆。',
      usage: 'scp -P <port> <src> <dst>',
      example: 'scp -P 2222 file user@host:/tmp/\nscp -P 2222 user@host:/tmp/file ./\n\n# 同时保留属性\nscp -p -P 2222 file user@host:/tmp/',
      tags: ['scp', '端口', '-P', '大小写']
    },
    {
      cmd: 'scp -i',
      title: 'scp 指定私钥',
      cat: 'SCP',
      desc: '使用指定私钥进行 scp 认证，常用于部署密钥或非默认密钥。',
      usage: 'scp -i <key> <src> <dst>',
      example: 'scp -i ~/.ssh/deploy_key app.tar.gz user@host:/opt/\nscp -i ~/.ssh/deploy_key -P 2222 ./dist.zip user@host:/var/www/',
      tags: ['scp', '私钥', '-i', '认证']
    },
    {
      cmd: 'scp -C',
      title: '压缩传输',
      cat: 'SCP',
      desc: '传输时启用压缩，适合文本和日志；已压缩的文件收益不大。',
      usage: 'scp -C <src> <dst>',
      example: 'scp -C big.log user@host:/tmp/\nscp -r -C ./dist user@host:/var/www/\n\n# 限速可用 -l（单位 Kbit/s）\nscp -l 8000 big.iso user@host:/data/',
      tags: ['scp', '压缩', '-C', '限速']
    },
    {
      cmd: 'scp -3',
      title: '两台远程主机互传',
      cat: 'SCP',
      desc: '默认 scp 通过本地中转，-3 让两台远程主机直接传输，节省本地带宽。',
      usage: 'scp -3 <remote1>:<path> <remote2>:<path>',
      example: 'scp user1@host1:/data/a.txt user2@host2:/data/\n\n# 两台远程直接传输\nscp -3 user1@host1:/data/a.txt user2@host2:/data/',
      tags: ['scp', '-3', '远程互传', '中转']
    },
    {
      cmd: 'rsync -avz <src> <dst>',
      title: '增量同步',
      cat: 'rsync',
      desc: '最常用的 rsync 组合：-a 归档、-v 详细、-z 压缩，只传输有差异的部分。',
      usage: 'rsync -avz <src> <dst>',
      example: 'rsync -avz ./dist/ user@host:/var/www/app/\nrsync -avz user@host:/var/log/app/ ./logs/\n\n# 常用附加项\nrsync -avz --progress ./dist/ user@host:/var/www/app/',
      tags: ['rsync', '同步', '增量', 'avz']
    },
    {
      cmd: 'rsync --delete',
      title: '同步并删除多余文件',
      cat: 'rsync',
      desc: '让目标目录与源目录完全一致，删除目标中源已不存在的文件；执行前务必先演练。',
      usage: 'rsync -avz --delete <src> <dst>',
      example: 'rsync -avz --delete ./dist/ user@host:/var/www/app/\n\n# 先预演\nrsync -avz --delete --dry-run ./dist/ user@host:/var/www/app/\n\n# 只删除传输后多余的文件\nrsync -avz --delete-after ./dist/ user@host:/var/www/app/',
      tags: ['rsync', 'delete', '镜像', '危险']
    },
    {
      cmd: 'rsync --exclude',
      title: '排除文件或目录',
      cat: 'rsync',
      desc: '跳过不需要同步的内容，可多次指定，也可用 --exclude-from 读取规则文件。',
      usage: 'rsync -avz --exclude <pattern> <src> <dst>',
      example: 'rsync -avz --exclude "node_modules" --exclude ".git" ./ user@host:/srv/app/\nrsync -avz --exclude "*.log" --exclude "tmp/" ./ user@host:/srv/app/\n\n# 从文件读取规则\nrsync -avz --exclude-from=.rsyncignore ./ user@host:/srv/app/',
      tags: ['rsync', 'exclude', '排除', '忽略']
    },
    {
      cmd: 'rsync -e ssh -P',
      title: '指定 SSH 参数并显示进度',
      cat: 'rsync',
      desc: '-e 指定远程 shell 及端口、私钥，-P 等价于 --partial --progress，支持断点续传。',
      usage: 'rsync -avz -P -e "ssh -p <port>" <src> <dst>',
      example: 'rsync -avz -P -e "ssh -p 2222 -i ~/.ssh/deploy_key" ./dist/ user@host:/var/www/\n\n# 只保留部分传输的文件以便续传\nrsync -avz --partial --progress ./big/ user@host:/data/',
      tags: ['rsync', '-e', 'ssh', '进度']
    },
    {
      cmd: 'rsync --dry-run',
      title: '同步预演',
      cat: 'rsync',
      desc: '只显示将要进行的操作而不真正修改文件，配合 --delete 时尤其要先跑一遍。',
      usage: 'rsync -avz --dry-run <src> <dst>',
      example: 'rsync -avz --dry-run --delete ./dist/ user@host:/var/www/app/\n\n# 输出每项变更\nrsync -avz --dry-run --itemize-changes ./dist/ user@host:/var/www/app/',
      tags: ['rsync', 'dry-run', '预演', '安全']
    },
    {
      cmd: 'rsync 源路径末尾斜杠',
      title: '目录斜杠语义',
      cat: 'rsync',
      desc: '源路径末尾有斜杠表示同步目录内容，没有斜杠表示把目录本身放进目标。',
      usage: 'rsync -avz <src>/ <dst>/',
      example: 'rsync -avz ./dir user@host:/dst/   # 生成 /dst/dir\nrsync -avz ./dir/ user@host:/dst/  # 把 dir 的内容同步到 /dst/\n\n# 目标末尾斜杠只影响不存在目录的创建方式，建议始终写清楚',
      tags: ['rsync', '斜杠', '路径', '目录']
    },
    {
      cmd: 'rsync --partial --bwlimit',
      title: '断点续传与限速',
      cat: 'rsync',
      desc: '--partial 保留中断的临时文件，--append-verify 续传校验，--bwlimit 限制带宽。',
      usage: 'rsync -avz --partial --bwlimit=<KB/s> <src> <dst>',
      example: 'rsync -avz --partial --append-verify big.iso user@host:/data/\nrsync -avz --bwlimit=2000 ./data/ user@host:/backup/\n\n# 2000 表示约 2 MB/s',
      tags: ['rsync', '续传', '限速', 'bwlimit']
    },
    {
      cmd: '免密登录完整步骤',
      title: '配置免密登录',
      cat: '免密与调试',
      desc: '生成密钥、上传公钥、验证登录三步完成；仍提示密码时按权限和 sshd 配置排查。',
      usage: 'ssh-keygen -> ssh-copy-id -> ssh',
      example: 'ssh-keygen -t ed25519 -C "me@example.com"\nssh-copy-id user@host\nssh user@host\n\n# 仍要密码时检查\n# 1. 本地私钥权限 600\n# 2. 远程 ~/.ssh 700、authorized_keys 600\n# 3. sshd_config 中 PubkeyAuthentication yes',
      tags: ['免密', '公钥', '登录', '排查']
    },
    {
      cmd: 'ssh -T git@github.com',
      title: '测试代码托管平台认证',
      cat: '免密与调试',
      desc: '验证 GitHub/GitLab 的 SSH 密钥是否配置成功；-T 表示不分配伪终端。',
      usage: 'ssh -T git@github.com',
      example: 'ssh -T git@github.com\nssh -T git@gitlab.com\n\n# 成功时会返回用户名或欢迎信息\n# 详细排查\nssh -vT git@github.com',
      tags: ['github', 'gitlab', '测试', '认证']
    },
    {
      cmd: 'ssh -vvv user@host 2> debug.log',
      title: '保存详细调试日志',
      cat: '免密与调试',
      desc: '把三级别调试输出写入文件，便于分析认证失败、算法协商和网络超时。',
      usage: 'ssh -vvv user@host 2> debug.log',
      example: 'ssh -vvv user@host 2> ssh-debug.log\n\n# 查看关键行\ngrep -i "identity\\|authenticat\\|banner\\|timeout" ssh-debug.log\n\n# 指定私钥再调试\nssh -vvv -i ~/.ssh/id_ed25519 user@host 2> debug.log',
      tags: ['调试', '日志', 'vvv', '排查']
    },
    {
      cmd: 'Permission denied (publickey)',
      title: '公钥认证失败排查',
      cat: '免密与调试',
      desc: '最常见的 SSH 报错，按密钥是否加载、路径是否正确、服务端是否允许公钥逐项检查。',
      usage: 'ssh -v -i <key> user@host',
      example: '# 1. 确认代理中的密钥\nssh-add -l\n\n# 2. 指定私钥并看调试\nssh -v -i ~/.ssh/id_ed25519 user@host\n\n# 3. 检查服务端\n# /etc/ssh/sshd_config: PubkeyAuthentication yes\n# 远程 ~/.ssh 700，authorized_keys 600\n\n# 4. 查看服务端日志\nsudo tail -f /var/log/auth.log',
      tags: ['publickey', '失败', '排查', '权限']
    },
    {
      cmd: 'PubkeyAuthentication yes',
      title: '服务端启用公钥认证',
      cat: '免密与调试',
      desc: '在 sshd_config 中开启公钥认证并按需关闭密码登录，改完先 sshd -t 校验。',
      usage: 'PubkeyAuthentication yes',
      example: '# /etc/ssh/sshd_config\nPubkeyAuthentication yes\nPasswordAuthentication no\nPermitRootLogin prohibit-password\n\n# 校验并重启\nsudo sshd -t\nsudo systemctl restart sshd\n\n# 改配置前保留一个已登录会话，避免锁死',
      tags: ['sshd', '公钥', '认证', '服务端']
    },
    {
      cmd: 'IdentitiesOnly yes',
      title: '只使用指定密钥',
      cat: '免密与调试',
      desc: '避免 SSH 把代理里的所有密钥都试一遍，指定 IdentityFile 时建议同时开启。',
      usage: 'IdentitiesOnly yes',
      example: 'Host github.com\n  HostName github.com\n  User git\n  IdentityFile ~/.ssh/github_key\n  IdentitiesOnly yes\n\n# 命令行等价\nssh -o IdentitiesOnly=yes -i ~/.ssh/github_key git@github.com',
      tags: ['IdentitiesOnly', '多密钥', '指定', '配置']
    },
    {
      cmd: 'ssh -J',
      title: '命令行跳板机',
      cat: '常用片段',
      desc: '不写配置文件也能经跳板机连接目标机；-J 后可用逗号串联多级跳板。',
      usage: 'ssh -J <jump> user@target',
      example: 'ssh -J ops@bastion.example.com deploy@10.0.0.5\nssh -J ops@bastion:2222 deploy@10.0.0.5\n\n# 多级跳板\nssh -J a@h1,b@h2 user@target\n\n# 等价写法\nssh -o ProxyJump=ops@bastion.example.com deploy@10.0.0.5',
      tags: ['跳板机', 'ProxyJump', '-J', '内网']
    },
    {
      cmd: 'tar over ssh',
      title: '通过 SSH 流式传目录',
      cat: '常用片段',
      desc: '边打包边传输，不落地中间文件，适合大目录或磁盘空间紧张的场景。',
      usage: 'tar czf - <dir> | ssh user@host "tar xzf - -C <dst>"',
      example: 'tar czf - ./data | ssh user@host "tar xzf - -C /backup"\n\n# 反向：远程打包拉回本地\nssh user@host "tar czf - /data" | tar xzf - -C ./backup\n\n# 排除大文件\ntar czf - --exclude=node_modules ./app | ssh user@host "tar xzf - -C /srv"',
      tags: ['tar', '管道', '传输', '目录']
    },
    {
      cmd: 'ssh -L 13306:db.internal:3306',
      title: '隧道访问内网数据库',
      cat: '常用片段',
      desc: '把内网数据库映射到本地端口，再用本地客户端连接，避免直接暴露数据库。',
      usage: 'ssh -f -N -L <local>:<db_host>:<db_port> user@bastion',
      example: 'ssh -f -N -L 13306:db.internal:3306 user@bastion\nmysql -h 127.0.0.1 -P 13306 -u app -p\n\n# 用完关闭\npkill -f "13306:db.internal:3306"\n\n# 或记录 PID\nssh -f -N -L 13306:db.internal:3306 user@bastion\npgrep -af "13306:db.internal"',
      tags: ['数据库', '隧道', 'mysql', '-L']
    },
    {
      cmd: 'for h in host1 host2; do ssh ...; done',
      title: '批量对多台主机执行命令',
      cat: '常用片段',
      desc: '用 shell 循环批量巡检；生产环境建议配合并行工具并控制并发。',
      usage: 'for h in <hosts>; do ssh "$h" "<cmd>"; done',
      example: 'for h in web1 web2 web3; do\n  echo "== $h =="\n  ssh "$h" "uptime"\ndone\n\n# 从文件读取主机列表\nwhile read -r h; do ssh "$h" "hostname"; done < hosts.txt',
      tags: ['批量', '循环', '巡检', '多主机']
    },
    {
      cmd: 'sshfs user@host:/path ./mnt',
      title: '挂载远程目录',
      cat: '常用片段',
      desc: '通过 SSH 把远程目录挂载到本地，像本地文件一样编辑；需要安装 sshfs。',
      usage: 'sshfs user@host:/remote/path ./mnt',
      example: 'mkdir -p ./mnt\nsshfs user@host:/var/www ./mnt\n\n# 卸载\nfusermount -u ./mnt\n\n# macOS\n# umount ./mnt\n\n# 指定端口与密钥\nsshfs -p 2222 -o IdentityFile=~/.ssh/id_ed25519 user@host:/data ./mnt',
      tags: ['sshfs', '挂载', '远程目录', '文件']
    },
    {
      cmd: 'ssh -o ServerAliveInterval=60',
      title: '临时开启保活',
      cat: '常用片段',
      desc: '不改配置文件，单次连接就启用保活，适合临时排查断线问题。',
      usage: 'ssh -o ServerAliveInterval=60 -o ServerAliveCountMax=3 user@host',
      example: 'ssh -o ServerAliveInterval=60 -o ServerAliveCountMax=3 user@host\n\n# 写入配置长期生效\n# ~/.ssh/config\n# Host *\n#   ServerAliveInterval 60\n#   ServerAliveCountMax 3',
      tags: ['保活', 'ServerAliveInterval', '断线', '临时']
    },
    {
      cmd: 'cat <pubkey> | ssh user@host "cat >> ~/.ssh/authorized_keys"',
      title: '手动上传公钥',
      cat: '常用片段',
      desc: '没有 ssh-copy-id 时，用管道把公钥追加到远程 authorized_keys，并顺手修正权限。',
      usage: 'cat <pubkey> | ssh user@host "<append command>"',
      example: 'cat ~/.ssh/id_ed25519.pub | ssh user@host "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"\n\n# 验证\nssh user@host "wc -l ~/.ssh/authorized_keys"',
      tags: ['公钥', 'authorized_keys', '手动', '免密']
    },
    {
      cmd: 'ssh -C',
      title: '压缩传输',
      cat: 'SSH 连接',
      desc: '在 SSH 会话中启用压缩，适合文本日志、代码等可压缩数据；图片、压缩包等已压缩内容收益很小甚至更慢。',
      usage: 'ssh -C user@host',
      example: 'ssh -C user@host "cat /var/log/app.log" | gzip > app.log.gz\n# 远程读取日志并压缩传输\n\nssh -C user@host\n# 交互会话启用压缩\n\n# 也可写入配置长期生效\n# Compression yes',
      tags: ['-C', '压缩', '传输', 'Compression']
    },
    {
      cmd: 'ssh -q',
      title: '静默模式',
      cat: '常用片段',
      desc: '静默所有警告和诊断信息（不影响远程命令输出），适合脚本、批量巡检和管道场景，避免噪声污染结果。',
      usage: 'ssh -q user@host "<命令>"',
      example: 'ssh -q user@host "hostname"\n# 只输出结果，不打印警告\n\nfor h in web1 web2 web3; do\n  ssh -q "$h" "uptime"\ndone\n# 批量巡检时不刷屏',
      tags: ['-q', '静默', '脚本', '批量']
    },
    {
      cmd: 'ssh -A',
      title: '转发 SSH agent',
      cat: '密钥管理',
      desc: '把本地 ssh-agent 转发到远程会话，使远程主机能用本地已加载的密钥访问其他机器，无需在远程存放私钥。',
      usage: 'ssh -A user@host',
      example: 'eval "$(ssh-agent -s)"\nssh-add ~/.ssh/id_ed25519\nssh -A user@host\n# 登录后在远程执行 git clone 等免密操作\n\nssh -A user@host "git clone git@github.com:org/repo.git"\n# 远程直接使用本地 agent 认证',
      pitfalls: '1. 只把 agent 转发给可信主机；root 或有权限的用户可借用你的密钥。\n2. 远程需要 agent 转发，若服务端禁用则无效。\n3. 配置等价写法：ForwardAgent yes。',
      tags: ['-A', 'agent', '转发', '免密', 'ForwardAgent']
    },
    {
      cmd: 'ssh -4 / ssh -6',
      title: '强制使用 IPv4 或 IPv6',
      cat: 'SSH 连接',
      desc: '强制 SSH 只使用指定协议族，排查域名同时解析到 A/AAAA 记录时的连接问题很有用。',
      usage: 'ssh -4 user@host | ssh -6 user@host',
      example: 'ssh -4 user@host\n# 只用 IPv4 连接\n\nssh -6 user@host\n# 只用 IPv6 连接\n\nssh -v -4 user@host 2>&1 | grep -i "connect to"\n# 确认实际连接的地址族',
      tags: ['-4', '-6', 'IPv4', 'IPv6', '协议族']
    },
    {
      cmd: 'ssh -W',
      title: 'stdio 转发（配合 ProxyCommand）',
      cat: '端口转发',
      desc: '把标准输入输出接到目标主机的指定端口，常作为 ProxyCommand 的实现，让跳板机把 TCP 流转发给目标。',
      usage: 'ssh -W <host>:<port> <jump_host>',
      example: 'ssh -W 10.0.0.5:22 bastion\n# 通过 bastion 建立到目标 22 端口的裸通道\n\n# 典型用法：作为 ProxyCommand\nssh -o ProxyCommand="ssh -W %h:%p bastion" deploy@10.0.0.5\n# 经跳板机连接目标主机',
      pitfalls: '1. -W 本身不登录，只转发 stdio，交互使用通常看不到提示。\n2. 目标主机名和端口由 ssh 服务端解析，注意内网 DNS 是否正确。\n3. 新版 OpenSSH 优先用 -J/ProxyJump，-W 适合自定义 ProxyCommand。',
      tags: ['-W', 'stdio', 'ProxyCommand', '跳板机', '转发']
    },
    {
      cmd: 'ssh -M',
      title: '作为连接复用主连接',
      cat: '配置文件',
      desc: '显式把当前会话标记为 ControlMaster 主连接，后续连接通过 -S 指定的控制套接字复用，避免重复握手认证。',
      usage: 'ssh -M -S <socket> -N -f user@host',
      example: 'ssh -M -S ~/.ssh/cm-%r@%h:%p -fN user@host\n# 后台建立主连接\n\nssh -S ~/.ssh/cm-%r@%h:%p user@host "uptime"\n# 复用该主连接执行命令\n\nssh -O check -S ~/.ssh/cm-%r@%h:%p user@host\n# 检查主连接状态',
      pitfalls: '1. 主连接断开后所有复用连接会失效。\n2. 控制套接字路径要一致，否则无法复用。\n3. 一般用配置 ControlMaster auto 更省心，-M 适合单次显式控制。',
      tags: ['-M', 'ControlMaster', '复用', '主连接', '加速']
    },
    {
      cmd: 'ssh -S',
      title: '指定控制套接字',
      cat: '配置文件',
      desc: '指定 ControlPath 控制套接字的路径，用于复用连接，或用 -O 对已建立的主连接执行 check/exit 等控制操作。',
      usage: 'ssh -S <socket> [-O check|exit] user@host',
      example: 'ssh -S ~/.ssh/cm-%r@%h:%p user@host\n# 复用已存在的主连接\n\nssh -S ~/.ssh/cm-%r@%h:%p -O exit user@host\n# 关闭该主连接\n\nssh -S ~/.ssh/cm-%r@%h:%p -O check user@host\n# 检查主连接是否存活',
      pitfalls: '1. 套接字路径必须与主连接一致，注意 %r/%h/%p 占位符展开结果。\n2. 套接字文件权限敏感，放在 ~/.ssh 下并确保目录 700。\n3. 未建立主连接时 -O 操作会报错。',
      tags: ['-S', 'ControlPath', '套接字', '复用', 'ControlMaster']
    },
    {
      cmd: 'ssh-keygen -b 4096',
      title: '指定密钥长度',
      cat: '密钥管理',
      desc: '用 -b 指定位数。RSA 常用 3072/4096；Ed25519 长度固定，-b 对其无效，不要误以为设了 4096 就更安全。',
      usage: 'ssh-keygen -t <类型> -b <位数>',
      example: 'ssh-keygen -t rsa -b 4096 -C "me@example.com"\n# 生成 4096 位 RSA 密钥\n\nssh-keygen -t ecdsa -b 521 -f ~/.ssh/id_ecdsa\n# 生成 521 位 ECDSA 密钥\n\nssh-keygen -lf ~/.ssh/id_rsa.pub\n# 查看公钥位数与指纹',
      pitfalls: '1. Ed25519 不支持自定义位数，-b 会被忽略或报错。\n2. 位数越大握手越慢，RSA 4096 已足够。\n3. 老客户端可能不支持高位数或新算法，按对方环境选择。',
      tags: ['keygen', '-b', '位数', 'RSA', '密钥长度']
    },
    {
      cmd: 'ssh-keygen -N',
      title: '指定或清空密钥口令',
      cat: '密钥管理',
      desc: '-N 在生成密钥时直接给出 passphrase，-N "" 表示空口令，实现完全非交互。空口令私钥务必严格保护权限。',
      usage: 'ssh-keygen -t ed25519 -f <路径> -N "<口令>" -C "<注释>"',
      example: 'ssh-keygen -t ed25519 -f ~/.ssh/deploy_key -N "" -C "deploy"\n# 生成无口令密钥，供自动化使用\n\nssh-keygen -t ed25519 -f ~/.ssh/id_work -N "s3cret" -C "work"\n# 生成带口令密钥\n\nssh-keygen -p -f ~/.ssh/id_work -N ""\n# 后续移除已有密钥口令',
      pitfalls: '1. 空口令私钥泄露即等同于账号泄露，务必 chmod 600 并限制分发。\n2. 口令出现在命令行历史/进程列表中，敏感场景改用交互输入。\n3. -N 只负责设置，不会校验强度。',
      tags: ['keygen', '-N', '口令', 'passphrase', '非交互', '空口令']
    },
    {
      cmd: 'LocalForward',
      title: '配置文件写本地转发',
      cat: '配置文件',
      desc: '在 ~/.ssh/config 中声明本地端口转发，等价于命令行 -L，连接即自动建立隧道，适合长期固定的内网服务。',
      usage: 'LocalForward <本地地址:端口> <目标主机:端口>',
      example: 'Host db-tunnel\n  HostName bastion.example.com\n  User ops\n  LocalForward 13306 db.internal:3306\n  LocalForward 16379 redis.internal:6379\n\n# 之后 ssh db-tunnel 即建立两条隧道\n# mysql -h 127.0.0.1 -P 13306 -u app -p',
      tags: ['LocalForward', '-L', '配置文件', '隧道', '本地转发']
    },
    {
      cmd: 'RemoteForward',
      title: '配置文件写远程转发',
      cat: '配置文件',
      desc: '在配置文件中声明远程端口转发，等价于命令行 -R。服务端需允许相应绑定，对外监听还要 GatewayPorts。',
      usage: 'RemoteForward <远程地址:端口> <本地主机:端口>',
      example: 'Host expose-dev\n  HostName public.example.com\n  User ops\n  RemoteForward 9000 127.0.0.1:3000\n\n# 登录后远程 9000 端口指向本地 3000\n# 访问 http://public.example.com:9000',
      pitfalls: '1. 远程端口可能已被占用或需特权端口权限。\n2. 默认只监听远程回环地址，对外暴露需服务端 GatewayPorts yes。\n3. 连接断开隧道即失效，长期使用需保活或自动重连。',
      tags: ['RemoteForward', '-R', '配置文件', '远程转发', '内网穿透']
    },
    {
      cmd: 'ProxyCommand',
      title: '自定义代理命令',
      cat: '配置文件',
      desc: '用任意命令建立到目标主机的传输通道（如 nc、ssh -W、云厂商 CLI），比 ProxyJump 更灵活，适合非标准跳板或代理。',
      usage: 'ProxyCommand <建立通道的命令>',
      example: 'Host internal\n  HostName 10.0.0.5\n  User deploy\n  ProxyCommand ssh -W %h:%p bastion\n\n# 或使用 nc 经代理\n# ProxyCommand nc -X connect -x proxy.example.com:1080 %h %p',
      pitfalls: '1. %h 和 %p 分别代表目标主机和端口，必须保留。\n2. 命令需能双向转发 stdio，否则连接会挂起。\n3. ProxyCommand 与 ProxyJump 二选一，同时配置时以先匹配者为准。',
      tags: ['ProxyCommand', '代理', '跳板机', '配置', 'nc']
    },
    {
      cmd: 'ForwardAgent',
      title: '配置文件开启 agent 转发',
      cat: '配置文件',
      desc: '在配置中控制是否转发 ssh-agent，等价于命令行 -A。只对可信主机开启，并可配合 IdentitiesOnly 限制使用的密钥。',
      usage: 'ForwardAgent yes|no',
      example: 'Host git-work\n  HostName git.company.com\n  User git\n  IdentityFile ~/.ssh/work_key\n  IdentitiesOnly yes\n  ForwardAgent yes\n\n# 登录该主机后可直接用本地 agent 认证其他服务',
      pitfalls: '1. 转发到不可信主机等于把密钥使用能力交给对方。\n2. 与 IdentitiesOnly 搭配可避免把无关密钥都暴露给远程。\n3. 部分服务端会禁用 agent 转发，配置无效时检查 sshd 策略。',
      tags: ['ForwardAgent', 'agent', '转发', '-A', '配置']
    },
    {
      cmd: 'UserKnownHostsFile',
      title: '指定 known_hosts 路径',
      cat: '配置文件',
      desc: '自定义主机密钥记录文件，便于按项目隔离或使用独立信任库；配合 StrictHostKeyChecking 控制首次连接行为。',
      usage: 'UserKnownHostsFile <文件路径>',
      example: 'Host *.internal.example.com\n  UserKnownHostsFile ~/.ssh/known_hosts_internal\n  StrictHostKeyChecking accept-new\n\n# 首次连接自动记录，之后指纹变化会告警\nssh deploy@10.0.0.5',
      pitfalls: '1. 设为 /dev/null 会失去主机密钥校验，仅限受控临时环境。\n2. StrictHostKeyChecking accept-new 只自动接受新主机，不忽略变更。\n3. 多文件可用空格分隔，注意顺序与可写性。',
      tags: ['UserKnownHostsFile', 'known_hosts', '主机密钥', 'StrictHostKeyChecking']
    },
    {
      cmd: 'BatchMode',
      title: '禁用交互式提示',
      cat: '配置文件',
      desc: 'BatchMode yes 时 SSH 不会提示输入密码或口令，认证失败立即退出，适合脚本、CI 和批量任务避免卡住等待。',
      usage: 'BatchMode yes|no',
      example: 'Host ci-deploy\n  HostName deploy.example.com\n  User deploy\n  IdentityFile ~/.ssh/ci_key\n  BatchMode yes\n\n# 脚本中一旦认证失败立即返回\nssh ci-deploy "systemctl restart app"',
      pitfalls: '1. 需提前配置好密钥/agent，否则任何需要交互的认证都会失败。\n2. 主机密钥确认提示也可能导致失败，配合 StrictHostKeyChecking 处理。\n3. 命令行等价：ssh -o BatchMode=yes。',
      tags: ['BatchMode', '非交互', '脚本', 'CI', '自动化']
    },
    {
      cmd: 'Compression',
      title: '配置文件开启压缩',
      cat: '配置文件',
      desc: '在配置中控制是否压缩传输，等价于命令行 -C。对慢速链路和文本流量有帮助，高速链路或已压缩数据可能反而变慢。',
      usage: 'Compression yes|no',
      example: 'Host slow-link\n  HostName legacy.example.com\n  User ops\n  Compression yes\n\n# 只对慢速链路开启，避免全局拖慢\n# 全局关闭可在 Host * 中设 Compression no',
      pitfalls: '1. 压缩消耗 CPU，千兆以上内网或大文件传输未必受益。\n2. 已压缩的数据（zip、jpg、视频）几乎无收益。\n3. 命令行 -C 会覆盖配置文件设置。',
      tags: ['Compression', '压缩', '-C', '配置', '性能']
    },
    {
      cmd: 'sftp user@host',
      title: '交互式文件传输',
      cat: 'SCP',
      desc: '基于 SSH 的交互式传输工具，支持 ls、cd、get、put、mkdir 等命令，适合浏览目录后按需上传下载。',
      usage: 'sftp [-P <端口>] user@host',
      example: 'sftp user@host\n# 进入交互模式\n# ls /var/www\n# cd /var/www/app\n# put ./dist.zip\n# get app.log ./logs/\n# bye\n\nsftp -P 2222 deploy@example.com\n# 指定端口（sftp 用大写 -P）',
      pitfalls: '1. sftp 的端口参数是大写 -P，与 ssh 的小写 -p 不同。\n2. 批量模式可用 -b 加脚本文件，避免交互。\n3. 大目录大量小文件时 rsync 更高效。',
      tags: ['sftp', '上传', '下载', '交互式', '传输']
    },
    {
      cmd: 'rsync -P',
      title: '进度显示与断点续传',
      cat: 'rsync',
      desc: '-P 等价于 --partial --progress：传输中断时保留部分文件，并显示进度，重新执行即可从断点继续。',
      usage: 'rsync -avP <src> <dst>',
      example: 'rsync -avP big.iso user@host:/data/\n# 显示进度并保留不完整文件\n\nrsync -avP --append-verify big.iso user@host:/data/\n# 断点续传并校验已传部分\n\n# 中断后重跑同一条命令即可续传',
      pitfalls: '1. 续传是否有效取决于目标和参数，--append-verify 会校验已有内容。\n2. 源文件在中断期间变化可能导致续传结果不一致。\n3. 大目录时输出很多，可配合 --info=progress2 看整体进度。',
      tags: ['rsync', '-P', '进度', '断点续传', 'partial']
    },
    {
      cmd: 'rsync --bwlimit',
      title: '限制传输带宽',
      cat: 'rsync',
      desc: '限制 rsync 使用的带宽，避免占满生产链路。单位默认 KB/s，可加 K/M/G 后缀，0 表示不限制。',
      usage: 'rsync -avz --bwlimit=<速率> <src> <dst>',
      example: 'rsync -avz --bwlimit=2000 ./data/ user@host:/backup/\n# 约 2 MB/s（2000 KB/s）\n\nrsync -avz --bwlimit=500K ./logs/ user@host:/archive/\n# 显式使用 K 后缀\n\nrsync -avz --bwlimit=0 ./data/ user@host:/backup/\n# 0 表示不限制',
      pitfalls: '1. 单位是 KB/s 不是 KBit/s，换算时注意。\n2. 多个并发 rsync 各自限速，总带宽会叠加。\n3. 限速过低会显著拉长同步窗口，按业务低峰安排。',
      tags: ['rsync', 'bwlimit', '限速', '带宽', '备份']
    },
    {
      cmd: 'rsync -aHAX',
      title: '保留 ACL/硬链接/扩展属性',
      cat: 'rsync',
      desc: '-a 归档模式基础上，-H 保留硬链接，-A 保留 ACL，-X 保留扩展属性（xattr）。迁移文件服务器或备份时保持元数据一致。',
      usage: 'rsync -aHAX <src> <dst>',
      example: 'rsync -aHAX /srv/data/ backup@host:/srv/data/\n# 完整保留权限、ACL、硬链接与 xattr\n\nrsync -aHAX --numeric-ids /srv/data/ backup@host:/srv/data/\n# 按数字 UID/GID 保留，跨机器更稳妥\n\nrsync -aHAXn /srv/data/ backup@host:/srv/data/\n# 预演，确认元数据差异',
      pitfalls: '1. 目标文件系统需支持 ACL/xattr，否则相关选项无效或报错。\n2. -H 在大规模硬链接场景下消耗较多内存。\n3. 跨系统迁移建议配合 --numeric-ids，避免用户名映射错乱。',
      tags: ['rsync', '-aHAX', 'ACL', '硬链接', 'xattr', '元数据']
    },
    {
      cmd: 'rsync --info=progress2',
      title: '显示整体传输进度',
      cat: 'rsync',
      desc: '汇总显示整个任务的总进度、速度和剩余时间，而不是逐个文件刷屏，适合大目录或大量小文件。',
      usage: 'rsync -a --info=progress2 <src> <dst>',
      example: 'rsync -a --info=progress2 ./data/ user@host:/backup/\n# 单行显示整体进度\n\nrsync -a --info=progress2 --human-readable ./data/ user@host:/backup/\n# 人类可读的速率与大小\n\n# 需要逐文件细节时配合 -v',
      pitfalls: '1. progress2 的总量是估算值，文件变动时百分比可能跳动。\n2. 与 -v 同用时输出会混杂，按需选择。\n3. 需要 rsync 3.1.0 以上版本。',
      tags: ['rsync', 'progress2', '进度', '整体', '大目录']
    },
    {
      cmd: 'rsync --link-dest',
      title: '增量快照（硬链接复用）',
      cat: 'rsync',
      desc: '把未变化的文件硬链接到上一份快照，只复制变化内容，形成空间高效的多次完整快照，常用于备份轮转。',
      usage: 'rsync -a --link-dest=<上一份快照> <src>/ <新快照>/',
      example: 'rsync -a --link-dest=/backup/2026-12-04 /srv/data/ /backup/2026-12-05/\n# 未变化文件硬链接到前一天快照\n\nrsync -a --link-dest=/backup/latest /srv/data/ /backup/new/\nln -sfn /backup/new /backup/latest\n# 维护 latest 指向最新快照',
      pitfalls: '1. --link-dest 路径必须是绝对路径或相对于目标目录，写错会导致全量复制。\n2. 源和目标需在同一文件系统才能硬链接，否则退化为完整复制。\n3. 硬链接快照中修改旧快照文件会影响所有引用它的快照。',
      tags: ['rsync', 'link-dest', '增量快照', '硬链接', '备份']
    },
    {
      cmd: 'rsync --exclude-from',
      title: '从文件读取排除规则',
      cat: 'rsync',
      desc: '把排除模式集中写在规则文件里，便于版本管理和多命令复用；规则按行匹配，支持 / 锚定和 * 通配。',
      usage: 'rsync -avz --exclude-from=<规则文件> <src> <dst>',
      example: '# .rsyncignore\n# node_modules/\n# .git/\n# *.log\n\nrsync -avz --exclude-from=.rsyncignore ./ user@host:/srv/app/\n# 按规则文件排除\n\nrsync -avzn --exclude-from=.rsyncignore ./ user@host:/srv/app/\n# 先预演确认排除效果',
      pitfalls: '1. 规则文件中的空行和注释行（# 开头）会被忽略，但路径中的 # 需转义。\n2. --include 与 --exclude 顺序敏感，排除整个目录后其子项无法再被包含。\n3. 用 -n 预演确认哪些文件被排除。',
      tags: ['rsync', 'exclude-from', '排除', '规则文件', '同步']
    },
    {
      cmd: 'rsync -n',
      title: '同步预演（dry-run 简写）',
      cat: 'rsync',
      desc: '-n 是 --dry-run 的简写，只打印将要执行的操作，不实际读写目标。搭配 --delete 或 --link-dest 时务必先跑一遍。',
      usage: 'rsync -avzn <src> <dst>',
      example: 'rsync -avzn --delete ./dist/ user@host:/var/www/app/\n# 预演同步与删除操作\n\nrsync -avzn --link-dest=/backup/latest /srv/data/ /backup/new/\n# 预演快照会复制哪些文件\n\n# 确认无误后去掉 n 正式执行',
      pitfalls: '1. -n 不会创建目录、不会写入文件，也不会真正删除。\n2. 预演结果依赖当前源和目标状态，正式执行前若状态变化需重新预演。\n3. 与 --info=progress2 组合时进度无实际意义。',
      tags: ['rsync', '-n', 'dry-run', '预演', '安全']
    },
    {
      cmd: 'rsync -u',
      title: '跳过目标更新的文件',
      cat: 'rsync',
      desc: '-u（--update）只在源文件比目标文件新时才传输，避免用旧文件覆盖目标端较新的版本，适合双向或增量收集场景。',
      usage: 'rsync -avzu <src> <dst>',
      example: 'rsync -avzu ./logs/ user@host:/archive/logs/\n# 目标端较新的日志不会被旧文件覆盖\n\nrsync -avzu --ignore-existing backup@host:/data/ ./data/\n# 只补充缺失文件，已存在的一律跳过\n\nrsync -avzun ./logs/ user@host:/archive/logs/\n# 预演哪些文件会被跳过',
      pitfalls: '1. 比较依据是修改时间，时钟不一致时判断可能失真。\n2. -u 只跳过“目标更新”的文件，不影响大小不同但目标更旧的文件传输。\n3. 与 --delete 同用要谨慎，删除逻辑仍会执行。',
      tags: ['rsync', '-u', 'update', '跳过', '时间戳']
    },
    {
      cmd: 'ssh -J bastion',
      title: '用配置别名做跳板（简写）',
      cat: '常用片段',
      desc: '-J 后可直接写 ~/.ssh/config 中定义的 Host 别名，无需重复用户名、端口和密钥；这正是 ProxyJump 的命令行简写。',
      usage: 'ssh -J <跳板别名> user@target',
      example: 'ssh -J bastion deploy@10.0.0.5\n# bastion 在 config 中已定义 Host/User/Port\n\nssh -J bastion:2222 deploy@10.0.0.5\n# 跳板机使用非默认端口\n\nssh -J bastion deploy@10.0.0.5 "hostname"\n# 经跳板执行远程命令',
      pitfalls: '1. 别名必须在 ~/.ssh/config 中定义，否则会当作主机名解析。\n2. 目标机的用户和地址仍需完整写出。\n3. 多级跳板用逗号串联：-J a,b。',
      tags: ['-J', '跳板机', 'ProxyJump', '别名', '简写']
    }
  ];

  window.SshData = { CATS: CATS, COMMANDS: COMMANDS };
})();
