/* =========================================================
 * 工具：Linux 命令速查 —— 扩展命令库
 * 由 linux.js 读取并合并（items / opts / ex 三段）。
 * 这里集中放置「补充类」命令：防火墙、抓包、包管理、性能诊断、
 * Shell 内建、容器与虚拟化等，保持 linux.js 主体可读。
 * ========================================================= */
(function () {
  'use strict';

  var items = [];
  var opts = {};
  var ex = {};

  function add(o) {
    items.push(o);
  }

  /* ---------------- 防火墙 ---------------- */

  add({
    cmd: 'iptables',
    title: 'IPv4 防火墙规则管理',
    cat: '防火墙',
    desc: 'iptables 是 netfilter 的用户态工具，用「表(table) → 链(chain) → 规则(rule)」组织过滤逻辑。最常用 filter 表内含 INPUT（进本机）、OUTPUT（本机出）、FORWARD（转发）三条链。规则按顺序匹配，命中即执行动作（ACCEPT/DROP/REJECT），都不匹配才走链的默认策略。改规则时务必先确认不会把自己 SSH 关在门外：建议先放行 22 端口、用 iptables-save 备份、或干脆用 at/systemd-run 定时回滚。新系统更多用 nftables，但 iptables 仍是绝大多数发行版的默认入口。',
    usage: 'iptables [-t 表] {-L|-A|-I|-D|-P|-F} [链] [规则] [-j 动作]',
    tags: ['防火墙', 'netfilter', '端口', '放行', '阻断', 'nat']
  });

  opts['iptables'] = [
    '-t 表: 指定表，filter（默认，过滤）、nat（地址转换）、mangle（改包）、raw',
    '-L: 列出规则；-L -n 不解析域名与服务名（快很多）；-L -v 显示包/字节计数',
    '-A 链: 在链末尾追加规则',
    '-I 链 [序号]: 在链首（或指定序号）插入规则，优先级最高',
    '-D 链 [序号|规则]: 删除规则',
    '-P 链 动作: 设置链的默认策略，如 -P INPUT DROP',
    '-F: 清空链内所有规则（flush）；-X 删除自定义链',
    '-j 动作: 跳转目标，ACCEPT 放行、DROP 静默丢弃、REJECT 回绝并回包、LOG 记日志',
    '-p 协议: 匹配协议，tcp/udp/icmp/all',
    '-s / -d 地址: 匹配源 / 目的地址，可带掩码如 192.168.1.0/24',
    '-i / -o 网卡: 匹配入 / 出接口，如 -i eth0',
    '--dport / --sport 端口: 配合 -p tcp|udp 匹配目的/源端口，可写范围 8000:8100',
    '-m state --state: 按连接状态匹配，NEW/ESTABLISHED/RELATED/INVALID（放行回包必用）',
    '-m multiport --dports: 一次匹配多个端口，如 80,443,8080',
    '-m conntrack --ctstate: 新版推荐写法，等同 state',
    '-m limit: 限速，如 --limit 5/min 防止日志刷屏',
    '-m comment --comment "说明": 给规则加注释（强烈建议，日后自己看得懂）',
    '-S: 以可执行的规则形式打印当前配置',
    '注意: 直接改 iptables 重启即失效，持久化需 iptables-save > /etc/iptables/rules.v4 或 netfilter-persistent'
  ].join('\n');

  ex['iptables'] = [
    'sudo iptables -L -n -v',
    '# 查看 filter 表所有链的规则与计数（排障第一步）',
    'sudo iptables -S',
    '# 以「可直接执行」的形式打印规则，便于备份',
    'sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT',
    '# 放行 SSH（改默认策略前必须先有这条）',
    'sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT',
    '# 放行已有连接的回包（否则请求出去回不来）',
    'sudo iptables -A INPUT -i lo -j ACCEPT',
    '# 放行本机回环（漏了会导致很多服务诡异失败）',
    'sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT',
    'sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT',
    '# 放行 Web 端口',
    'sudo iptables -A INPUT -s 10.0.0.0/8 -p tcp --dport 3306 -j ACCEPT',
    '# 只允许内网访问数据库端口',
    'sudo iptables -I INPUT 1 -p tcp --dport 22 -j ACCEPT',
    '# 插到最前面，确保 SSH 不被后续 DROP 规则波及',
    'sudo iptables -P INPUT DROP',
    '# 把默认策略改为丢弃（先确保放行规则已生效！）',
    'sudo iptables -A INPUT -p tcp --dport 23 -j REJECT',
    '# 拒绝 Telnet，并给对方回一个拒绝包',
    'sudo iptables -D INPUT -p tcp --dport 80 -j ACCEPT',
    '# 按规则内容删除（写法必须与添加时一致）',
    'sudo iptables -A INPUT -p tcp --dport 25 -m limit --limit 5/min -j LOG --log-prefix "SMTP: "',
    '# 记录可疑流量，用 limit 防止日志刷爆磁盘',
    'sudo iptables -t nat -L -n -v',
    '# 查看 NAT 表（端口转发、SNAT/DNAT 调试入口）',
    'sudo iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE',
    '# 出口做源地址转换（把内网机器共享上网）',
    'sudo iptables -t nat -A PREROUTING -p tcp --dport 8080 -j REDIRECT --to-port 80',
    '# 本机端口重定向 8080 → 80',
    'sudo iptables-save > /root/iptables.bak',
    '# 改动前先整表备份（救命习惯）',
    'sudo iptables-restore < /root/iptables.bak',
    '# 规则改坏、SSH 断连后从控制台恢复',
    'sudo sh -c "iptables-restore < /root/iptables.bak" & sleep 300; sudo iptables -P INPUT DROP',
    '# 反例思路：定时回滚，避免把自己锁在门外',
    'sudo netfilter-persistent save',
    '# Debian 系持久化当前规则（需安装 iptables-persistent）',
    'sudo service iptables save',
    '# RHEL/CentOS 系持久化写法',
    'sudo iptables -F && sudo iptables -X',
    '# 清空所有规则（调试用，生产慎用；默认策略不会随之改变）'
  ].join('\n');

  add({
    cmd: 'ip6tables',
    title: 'IPv6 防火墙规则管理',
    cat: '防火墙',
    desc: 'ip6tables 是 iptables 的 IPv6 版本，语法与 iptables 基本一致，但只处理 IPv6 流量。很多机器只配了 IPv4 防火墙，IPv6 实际处于全通状态，这是常见的安全盲区。若确认不用 IPv6，可用 sysctl 关闭，或把默认策略设为 DROP。',
    usage: 'ip6tables [-t 表] {-L|-A|-I|-D|-P} [链] [规则] [-j 动作]',
    tags: ['IPv6', '防火墙', 'netfilter', '安全']
  });

  opts['ip6tables'] = [
    '选项与 iptables 完全一致（-A/-I/-D/-P/-L/-F/-t/-j/-p/--dport 等）',
    '-L -n -v: 数字显示并带计数，最常用',
    '-P INPUT DROP: 拒绝所有未明确放行的入站 IPv6 流量',
    '-p ipv6-icmp: 匹配 ICMPv6（IPv6 依赖它做邻居发现，全禁会断网）',
    '-s / -d: 用 IPv6 地址写法，如 2001:db8::/32',
    '持久化: ip6tables-save > /etc/iptables/rules.v6，再用 ip6tables-restore 恢复'
  ].join('\n');

  ex['ip6tables'] = [
    'sudo ip6tables -L -n -v',
    '# 查看 IPv6 规则（很多人从没看过，通常全是 ACCEPT）',
    'sudo ip6tables -A INPUT -i lo -j ACCEPT',
    '# 放行回环',
    'sudo ip6tables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT',
    '# 放行已建立连接的回包',
    'sudo ip6tables -A INPUT -p ipv6-icmp -j ACCEPT',
    '# 放行 ICMPv6（邻居发现、路径 MTU 需要它）',
    'sudo ip6tables -A INPUT -p tcp --dport 22 -j ACCEPT',
    '# 放行 SSH',
    'sudo ip6tables -P INPUT DROP',
    '# 默认丢弃未放行的入站流量',
    'sudo ip6tables-save > /root/ip6tables.bak',
    '# 备份 IPv6 规则',
    'sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1',
    '# 完全不用 IPv6 时的关闭方式（写入 /etc/sysctl.d/ 可持久）'
  ].join('\n');

  add({
    cmd: 'nft',
    title: 'nftables 防火墙（新一代）',
    cat: '防火墙',
    desc: 'nftables 取代 iptables，用统一的「表 → 链 → 规则」模型并支持集合、映射与原子更新。table 需先声明地址族（inet 同时管 IPv4/IPv6，ip、ip6、arp、bridge 更专一）。nft 的规则集会一次性提交，不会出现改到一半的中间状态，比 iptables 更安全。',
    usage: 'nft {list|add|insert|delete|flush} [table|chain|rule] ...',
    tags: ['nftables', '防火墙', '规则', '集合', 'netfilter']
  });

  opts['nft'] = [
    'nft list ruleset: 列出全部表、链与规则（最常用）',
    'nft list table inet filter: 只看某张表',
    'nft add table inet filter: 新建 inet（IPv4+IPv6）表',
    'nft add chain inet filter input { type filter hook input priority 0 \\; policy drop \\; }: 建链并设默认策略',
    'nft add rule inet filter input tcp dport 22 accept: 追加规则（accept/drop/reject）',
    'nft insert rule ...: 插到链首，优先级最高',
    'nft delete rule: 删除指定规则（需带 handle）',
    'nft -a list ruleset: 显示 handle，便于精确删除',
    'nft flush ruleset: 清空全部规则（危险，会直接放开所有流量）',
    'nft -f file.nft: 从文件原子加载整套规则（推荐的持久化方式）',
    'ct state established,related accept: 放行已建立连接的回包',
    'iifname "eth0" / oifname: 按接口名匹配',
    'ip saddr 10.0.0.0/8: 按源/目的地址匹配',
    'dport { 80, 443 }: 用集合一次匹配多个端口',
    'counter / log / limit rate: 计数、记日志、限速',
    '注意: 持久化一般写到 /etc/nftables.conf 并在服务里 enable'
  ].join('\n');

  ex['nft'] = [
    'sudo nft list ruleset',
    '# 查看当前全部规则',
    'sudo nft -a list ruleset',
    '# 带 handle，方便精确删除某条规则',
    'sudo nft add table inet filter',
    '# 新建同时管 IPv4/IPv6 的表',
    'sudo nft add chain inet filter input \\{ type filter hook input priority 0 \\; policy drop \\; \\}',
    '# 建 input 链并设默认丢弃',
    'sudo nft add rule inet filter input ct state established,related accept',
    '# 放行已有连接回包',
    'sudo nft add rule inet filter input iif lo accept',
    '# 放行回环',
    'sudo nft add rule inet filter input tcp dport 22 accept',
    '# 放行 SSH',
    'sudo nft add rule inet filter input tcp dport \\{ 80, 443 \\} accept',
    '# 用集合一次放行 80/443',
    'sudo nft add rule inet filter input ip saddr 10.0.0.0/8 tcp dport 3306 accept',
    '# 仅内网可访问数据库',
    'sudo nft add rule inet filter input tcp dport 25 limit rate 5/minute log prefix "SMTP " accept',
    '# 限速 + 记录日志',
    'sudo nft list table inet filter',
    '# 核对刚加的规则',
    'sudo nft -f /etc/nftables.conf',
    '# 从文件原子加载规则（推荐做法）',
    'sudo systemctl enable --now nftables',
    '# 开机自动加载规则'
  ].join('\n');

  add({
    cmd: 'ufw',
    title: '简化版防火墙（Ubuntu 常用）',
    cat: '防火墙',
    desc: 'ufw 是 iptables/nftables 的友好封装，用「允许/拒绝 + 端口/应用」的简单模型降低误操作风险。默认拒绝入站、放行出站。启用前必须先放行 SSH，否则会立刻断连。规则顺序仍按添加顺序生效，用 ufw status numbered 查看编号后再删除。',
    usage: 'ufw [--dry-run] {enable|disable|status|allow|deny|limit|delete|app} [规则]',
    tags: ['ufw', '防火墙', '放行', '端口', 'Ubuntu']
  });

  opts['ufw'] = [
    'ufw status: 查看状态；ufw status verbose 含默认策略；ufw status numbered 带编号',
    'ufw enable / disable: 启用 / 停用（启用时会提示可能中断 SSH）',
    'ufw allow 22/tcp: 放行端口（可带 /tcp 或 /udp）',
    'ufw allow from 10.0.0.0/8 to any port 3306: 限定来源的放行',
    'ufw deny 23: 拒绝端口',
    'ufw limit ssh: 对 SSH 做连接频率限制，缓解暴力破解',
    'ufw delete N: 按编号删除规则',
    'ufw allow "Nginx Full": 按应用配置放行（应用清单见 ufw app list）',
    'ufw default deny incoming: 设置默认入站策略',
    'ufw default allow outgoing: 设置默认出站策略',
    'ufw reset: 重置所有规则（会先禁用防火墙）',
    '--dry-run: 只打印将执行的底层规则，不真正生效（改之前强烈建议跑一次）',
    'ufw reload: 重新加载规则'
  ].join('\n');

  ex['ufw'] = [
    'sudo ufw status verbose',
    '# 查看是否启用与默认策略',
    'sudo ufw allow 22/tcp',
    '# 启用前先放行 SSH（关键一步）',
    'sudo ufw --dry-run enable',
    '# 演练一下，确认不会锁死自己',
    'sudo ufw enable',
    '# 正式启用',
    'sudo ufw allow 80,443/tcp',
    '# 放行 Web 端口（也可分两条写）',
    'sudo ufw allow from 192.168.1.0/24 to any port 22',
    '# 只允许内网网段 SSH',
    'sudo ufw limit ssh',
    '# 限制 SSH 尝试频率，抵御暴力破解',
    'sudo ufw app list',
    'sudo ufw allow "Nginx Full"',
    '# 按应用名放行，避免漏端口',
    'sudo ufw status numbered',
    'sudo ufw delete 3',
    '# 查看编号后删除第 3 条',
    'sudo ufw deny from 203.0.113.5',
    '# 拉黑某个来源 IP',
    'sudo ufw default deny incoming',
    '# 默认拒绝入站',
    'sudo ufw logging on',
    '# 打开日志，日志在 /var/log/ufw.log'
  ].join('\n');

  add({
    cmd: 'firewall-cmd',
    title: 'firewalld 防火墙（RHEL 系）',
    cat: '防火墙',
    desc: 'firewalld 是 RHEL/CentOS/Fedora 默认的防火墙管理工具，以「zone（区域）」组织规则，每个网卡归属于某个 zone，不同 zone 有不同默认策略（public 默认拒绝入站）。规则分运行时（runtime）与永久（permanent）两套：加 --permanent 才是永久的，且必须 --reload 后生效；不加则重启服务即丢失。',
    usage: 'firewall-cmd [--permanent] [--zone=区域] {--add-port|--add-service|--list-all|--reload} ...',
    tags: ['firewalld', '防火墙', 'zone', 'RHEL', 'CentOS']
  });

  opts['firewall-cmd'] = [
    '--state: 查看 firewalld 是否在运行',
    '--list-all: 查看当前 zone 的端口、服务、规则（最常用）',
    '--list-all-zones: 查看所有 zone 配置',
    '--get-active-zones: 查看网卡归属于哪个 zone',
    '--add-port=8080/tcp: 放行端口（运行时）',
    '--add-port=8080/tcp --permanent: 永久放行（需 --reload 生效）',
    '--remove-port=8080/tcp: 移除端口',
    '--add-service=http: 按预定义服务放行（服务清单 --get-services）',
    '--add-source=10.0.0.0/8 --zone=trusted: 把某网段划入可信区域',
    '--zone=public --change-interface=eth0: 把网卡改到指定 zone',
    '--reload: 重新加载永久配置（会短暂中断）',
    '--runtime-to-permanent: 把当前运行时规则整体固化为永久',
    '--set-default-zone=public: 设置默认区域',
    '--panic-on / --panic-off: 紧急切断所有网络（应急手段）',
    '--direct: 直接下发底层 iptables 规则（不推荐，难维护）'
  ].join('\n');

  ex['firewall-cmd'] = [
    'sudo firewall-cmd --state',
    '# 确认防火墙是否在运行',
    'sudo firewall-cmd --list-all',
    '# 查看当前区域放行了哪些端口与服务',
    'sudo firewall-cmd --get-active-zones',
    '# 确认网卡在哪个区域，规则才加得对',
    'sudo firewall-cmd --add-port=8080/tcp --permanent',
    'sudo firewall-cmd --reload',
    '# 永久放行 8080 并重载（两步都不能少）',
    'sudo firewall-cmd --add-service=https --permanent',
    '# 按服务放行（比记端口更稳）',
    'sudo firewall-cmd --remove-port=8080/tcp --permanent',
    '# 撤销放行',
    'sudo firewall-cmd --add-source=10.0.0.0/8 --zone=trusted --permanent',
    '# 内网网段整体信任',
    'sudo firewall-cmd --list-ports',
    '# 只列出已放行端口',
    'sudo firewall-cmd --runtime-to-permanent',
    '# 把临时调通的规则一次性固化（避免重启丢失）',
    'sudo firewall-cmd --panic-on',
    'sudo firewall-cmd --panic-off',
    '# 紧急断网与恢复（注意会切断包括 SSH 在内的所有连接）'
  ].join('\n');

  add({
    cmd: 'fail2ban-client',
    title: '自动封禁暴力破解来源',
    cat: '防火墙',
    desc: 'fail2ban 通过监控日志（SSH、Nginx 等）识别失败次数过多的来源 IP，并自动下发防火墙规则临时封禁。它本身不挡流量，真正封禁靠 iptables/nftables/firewalld 后端；因此需要与防火墙配合使用，且要确认 jail 已启用。',
    usage: 'fail2ban-client {status|start|stop|set|get} [jail] ...',
    tags: ['fail2ban', '防爆破', '封禁', '安全', 'ssh']
  });

  opts['fail2ban-client'] = [
    'status: 查看整体运行状态与已启用的 jail',
    'status sshd: 查看某个 jail 的当前封禁列表与统计',
    'set sshd banip IP: 手动封禁一个 IP',
    'set sshd unbanip IP: 解封',
    'set sshd maxretry 3: 调整允许的失败次数（运行时）',
    'set sshd bantime 1h: 调整封禁时长',
    'set sshd findtime 10m: 统计时间窗口',
    'reload sshd: 重载某 jail 配置',
    'start / stop / restart: 控制服务',
    '配置: /etc/fail2ban/jail.local 覆盖默认值，改完需 restart'
  ].join('\n');

  ex['fail2ban-client'] = [
    'sudo fail2ban-client status',
    '# 查看有哪些 jail 在跑',
    'sudo fail2ban-client status sshd',
    '# 查看 SSH 封禁详情与已封 IP',
    'sudo fail2ban-client set sshd banip 203.0.113.9',
    '# 手动封禁可疑 IP',
    'sudo fail2ban-client set sshd unbanip 203.0.113.9',
    '# 解封（自己误封时用）',
    'sudo fail2ban-client set sshd maxretry 3',
    '# 3 次失败即封',
    'sudo fail2ban-client set sshd bantime 3600',
    '# 封禁 1 小时',
    'sudo fail2ban-client reload sshd',
    '# 改完配置后重载',
    'sudo journalctl -u fail2ban -n 50 --no-pager',
    '# 排查没生效的原因'
  ].join('\n');

  /* ---------------- 抓包与网络诊断 ---------------- */

  add({
    cmd: 'tcpdump',
    title: '命令行抓包分析',
    cat: '抓包',
    desc: 'tcpdump 抓取网卡上的原始数据包，按 BPF 过滤表达式筛选，是排查「请求到底发出去没有 / 服务端到底回没回」的终极手段。需要 root（或 CAP_NET_RAW）。抓包时务必加过滤条件并限制数量，否则在高流量机器上会产生巨量输出；写文件用 -w 后用 Wireshark 分析更高效。',
    usage: 'tcpdump [-i 网卡] [-n] [-c 数量] [-w 文件] [过滤表达式]',
    tags: ['抓包', 'pcap', '网络', 'BPF', '排障']
  });

  opts['tcpdump'] = [
    '-i 网卡: 指定抓包接口，any 表示所有接口',
    '-n: 不解析主机名与服务名（更快、更准）',
    '-nn: 连端口号也不解析',
    '-c 数量: 抓够指定包数就退出',
    '-w 文件: 写入 pcap 文件（配合 Wireshark 分析）',
    '-r 文件: 读取已有 pcap 文件',
    '-A: 以 ASCII 显示包内容（看 HTTP 明文很方便）',
    '-X: 十六进制 + ASCII 显示',
    '-s 长度: 抓取每个包的前 N 字节，-s 0 表示完整包',
    '-v / -vv: 更详细的协议信息',
    '-e: 显示链路层（MAC）头',
    '-q: 精简输出',
    '-l: 行缓冲，便于管道给其他程序',
    '过滤 host 1.2.3.4: 只抓与该主机相关的包',
    '过滤 port 80: 只抓指定端口；portrange 8000-8100 抓端口段',
    '过滤 tcp / udp / icmp: 按协议过滤',
    '逻辑: and / or / not 组合条件，如 "host 1.2.3.4 and port 443"',
    '过滤 src/dst: 限定方向，如 src host 10.0.0.5'
  ].join('\n');

  ex['tcpdump'] = [
    'sudo tcpdump -i eth0 -nn',
    '# 抓 eth0 上的所有包（先看有没有流量）',
    'sudo tcpdump -i any -nn port 80',
    '# 抓所有接口的 80 端口流量',
    'sudo tcpdump -i eth0 -nn host 10.0.0.5',
    '# 只看与某台主机相关的包',
    'sudo tcpdump -i eth0 -nn port 443 -c 20',
    '# 抓 20 个 HTTPS 包后自动退出',
    'sudo tcpdump -i eth0 -nn -A port 80',
    '# 直接看 HTTP 明文请求（调试接口超有用）',
    'sudo tcpdump -i eth0 -nn -w /tmp/cap.pcap port 8080',
    '# 写文件，之后用 Wireshark 细看',
    'sudo tcpdump -r /tmp/cap.pcap -nn | head',
    '# 回读 pcap 文件',
    'sudo tcpdump -i eth0 -nn "tcp[tcpflags] & tcp-syn != 0"',
    '# 只抓 SYN 包（判断连接是否真的到达）',
    'sudo tcpdump -i eth0 -nn "host 10.0.0.5 and not port 22"',
    '# 排除 SSH 噪声，聚焦业务流量',
    'sudo tcpdump -i eth0 -nn -s 0 -w /tmp/full.pcap host 1.2.3.4',
    '# 抓完整包（-s 0），用于深度分析',
    'sudo tcpdump -i eth0 -nn -l -A port 80 | grep -i "GET /"',
    '# 边抓边过滤出请求行'
  ].join('\n');

  add({
    cmd: 'nc / ncat',
    title: 'netcat 网络瑞士军刀',
    cat: '抓包',
    desc: 'nc（netcat）可在 TCP/UDP 上读写原始数据，常用作端口探测、临时服务端、手工发协议报文。注意不同发行版实现不同（传统 netcat、OpenBSD 版、nmap 附带的 ncat），选项略有差异；-e 反弹 shell 之类用法多数新版已被编译移除。',
    usage: 'nc [-l] [-p 端口] [-u] [-v] [-z] [主机] [端口]',
    tags: ['netcat', '端口探测', '临时服务', 'TCP', 'UDP']
  });

  opts['nc / ncat'] = [
    '-l: 监听模式（做简易服务端）',
    '-p 端口: 指定端口（部分实现监听时写成 nc -l 8080 直接跟端口）',
    '-u: 使用 UDP 而不是 TCP',
    '-v / -vv: 显示连接过程',
    '-z: 只扫描不发送数据（端口探测）',
    '-w 秒: 连接超时',
    '-n: 不解析域名',
    '-k: 保持监听，接受多个连接（OpenBSD/ncat）',
    '-e 程序: 连接后执行程序（多数实现已禁用，安全考虑）',
    '-q 秒: 连接结束前等待时间',
    '-C: 发送 CRLF 换行（模拟 HTTP 协议）',
    '常见: nc -zv host 80 探测端口，nc -l 9000 起临时服务'
  ].join('\n');

  ex['nc / ncat'] = [
    'nc -zv 10.0.0.5 22',
    '# 探测单个端口是否开放',
    'nc -zv 10.0.0.5 20-30',
    '# 扫描端口段',
    'nc -zvn 10.0.0.5 443',
    '# 不解析域名，探测更快',
    'nc -l 9000',
    '# 起一个临时 TCP 服务端（另开终端连它）',
    'echo "hello" | nc 10.0.0.5 9000',
    '# 向临时服务端发数据',
    'nc 10.0.0.5 9000 < file.bin',
    '# 传文件（接收端：nc -l 9000 > file.bin）',
    'printf "GET / HTTP/1.0\\r\\nHost: example.com\\r\\n\\r\\n" | nc -C example.com 80',
    '# 手工发一个 HTTP 请求',
    'nc -lk 9000',
    '# 持续监听并接受多个连接',
    'nc -u -l 9001',
    '# UDP 监听（调试 UDP 服务）',
    'nc -w 3 -zv host 1-1024 2>&1 | grep succeeded',
    '# 批量探测低端口并只显示开放项'
  ].join('\n');

  add({
    cmd: 'nmap',
    title: '端口与服务扫描',
    cat: '抓包',
    desc: 'nmap 用于发现主机开放端口、识别服务与版本、探测操作系统。它既是运维自检工具，也是攻击者侦察工具——只应对自己有权测试的目标使用。扫描他人网络可能违法，也可能触发对方安全设备。默认扫描前 1000 个端口，全端口需 -p-。',
    usage: 'nmap [扫描类型] [选项] {目标}',
    tags: ['扫描', '端口', '服务识别', '安全', 'nmap']
  });

  opts['nmap'] = [
    '-sT: TCP 全连接扫描（不需要 root，慢但兼容好）',
    '-sS: TCP SYN 半开扫描（需 root，快且隐蔽）',
    '-sU: UDP 扫描（慢，常配合 --top-ports 使用）',
    '-p 端口: 指定端口，如 -p 80,443 或 -p 1-1000 或 -p-（全部）',
    '--top-ports N: 只扫最常见的 N 个端口',
    '-sV: 探测服务版本',
    '-O: 探测操作系统（需 root，且不一定准确）',
    '-A: 综合扫描（版本 + 系统 + 脚本 + traceroute）',
    '-Pn: 跳过主机存活探测（对方禁 ping 时必加）',
    '-sn: 只做主机发现，不扫端口',
    '-T0~-T5: 时序模板，T4 较快、T5 最快但易被限速',
    '-f: 分片发包（规避简单过滤）',
    '--script=脚本: 运行 NSE 脚本，如 --script=http-title',
    '-oN / -oX: 输出普通文本 / XML 结果',
    '注意: 扫自己负责的资产；对他人网络扫描需明确授权'
  ].join('\n');

  ex['nmap'] = [
    'nmap 10.0.0.5',
    '# 扫描目标最常用的 1000 个端口',
    'nmap -p- 10.0.0.5',
    '# 扫描全部 65535 个端口（慢但完整）',
    'nmap -p 22,80,443 10.0.0.5',
    '# 只查指定端口',
    'nmap -sV -p 80,443 10.0.0.5',
    '# 识别 Web 服务版本',
    'nmap -Pn -p 22 10.0.0.5',
    '# 对方禁 ping 时跳过存活探测',
    'nmap -sn 192.168.1.0/24',
    '# 只发现网段内哪些主机在线',
    'nmap -sT -p 8080 10.0.0.5',
    '# 无 root 权限时的全连接扫描',
    'nmap -A -T4 10.0.0.5',
    '# 综合扫描（版本+系统+脚本），速度较快',
    'nmap --top-ports 20 10.0.0.5',
    '# 只扫最常见的 20 个端口',
    'nmap --script=http-title -p 80,443 10.0.0.5',
    '# 抓取网页标题，快速识别站点',
    'nmap -oX scan.xml -p 1-1000 10.0.0.5',
    '# 输出 XML，便于后续处理'
  ].join('\n');

  add({
    cmd: 'ethtool',
    title: '查看与配置网卡硬件参数',
    cat: '抓包',
    desc: 'ethtool 查询网卡的链路状态、速率、双工、驱动信息与硬件统计，是排查「网线插好没、跑的是百兆还是千兆、有没有错包」的常用工具。修改参数（速率、offload 等）需要 root 且可能中断网络。',
    usage: 'ethtool [选项] 网卡名',
    tags: ['网卡', '速率', '双工', '链路', '驱动']
  });

  opts['ethtool'] = [
    'ethtool eth0: 查看速率、双工、链路状态（最常用）',
    '-i: 查看驱动名、版本与固件信息',
    '-S: 查看硬件收发包与错误统计',
    '-k: 查看各类 offload 开关状态',
    '-K: 设置 offload（如 -K eth0 tso off）',
    '-g / -G: 查看 / 设置 ring buffer 大小',
    '-s: 设置速率与双工（一般应让网卡自动协商）',
    '-p: 让网口指示灯闪烁，用于物理定位',
    '-m: 查看模块信息（光模块诊断）',
    '-a: 查看自适应与暂停帧配置',
    '-T: 查看时间戳能力'
  ].join('\n');

  ex['ethtool'] = [
    'ethtool eth0',
    '# 看速率、双工与 Link detected',
    'sudo ethtool -S eth0 | grep -i -E "err|drop"',
    '# 检查是否有错包/丢包',
    'sudo ethtool -i eth0',
    '# 确认驱动与固件版本',
    'sudo ethtool -k eth0 | grep -v "\\[fixed\\]"',
    '# 查看可调整的 offload 项',
    'sudo ethtool -K eth0 tso off gso off',
    '# 排查奇怪的分片/校验问题时可尝试关闭 offload',
    'sudo ethtool -p eth0 10',
    '# 网口灯闪 10 秒，机房找线用',
    'ethtool -m eth0',
    '# 光模块收发光功率诊断',
    'ip -s link show eth0',
    '# 软件层面的收发统计（不需 root）'
  ].join('\n');

  add({
    cmd: 'iftop',
    title: '实时查看流量来源去向',
    cat: '抓包',
    desc: 'iftop 按连接实时显示带宽占用，能立刻看出「是哪个 IP 在吃带宽」。需要 root 或相应权限。适合与 nethogs（按进程）配合：先用 iftop 定位对端，再用 nethogs 定位本机进程。',
    usage: 'iftop [-i 网卡] [-n] [-B] [-F 过滤]',
    tags: ['流量', '带宽', '监控', 'iftop']
  });

  opts['iftop'] = [
    '-i 网卡: 指定监听接口',
    '-n: 不解析主机名（避免 DNS 拖慢）',
    '-N: 不解析端口名',
    '-B: 以字节而非比特显示（看文件传输更直观）',
    '-F 过滤: 使用 pcap 过滤表达式，如 -F "port 80"',
    '-f 过滤: 使用 BPF 表达式（本地过滤）',
    '-P: 显示端口',
    '-m 上限: 设置带宽刻度上限',
    '交互: h 帮助、n 切换 DNS、s/d 切换源/目的、t 切换显示模式、q 退出'
  ].join('\n');

  ex['iftop'] = [
    'sudo iftop -i eth0 -n',
    '# 直接看哪两个 IP 在传数据',
    'sudo iftop -i eth0 -n -B',
    '# 以字节为单位显示（更贴近实际带宽）',
    'sudo iftop -i eth0 -n -P',
    '# 同时显示端口，便于判断是哪个服务',
    'sudo iftop -i eth0 -n -F "port 443"',
    '# 只看 HTTPS 流量',
    'sudo nethogs eth0',
    '# 换成按进程统计，定位到具体程序'
  ].join('\n');

  add({
    cmd: 'nethogs',
    title: '按进程查看带宽占用',
    cat: '抓包',
    desc: 'nethogs 把流量归到具体进程上，能直接回答「到底是哪个程序在占带宽」。适合 iftop 只能看到 IP、却不知道本机谁在发的情况。需要 root。',
    usage: 'nethogs [选项] [网卡]',
    tags: ['带宽', '进程', '流量', 'nethogs']
  });

  opts['nethogs'] = [
    'nethogs eth0: 监控指定网卡',
    '-d 秒: 刷新间隔',
    '-v 模式: 显示模式（0 KB/s、1 总量、2 累计、3 总计）',
    '-t: 文本追踪模式（可重定向到文件）',
    '-C: 捕获模式（兼容性选项）',
    '-p: 混杂模式（观察非本机流量，需交换环境支持）',
    '交互: m 切换单位、r 按流量排序、s 按收发排序、q 退出'
  ].join('\n');

  ex['nethogs'] = [
    'sudo nethogs',
    '# 默认网卡上按进程看流量',
    'sudo nethogs eth0',
    '# 指定网卡',
    'sudo nethogs -d 1',
    '# 每秒刷新',
    'sudo nethogs -t eth0 > net.log',
    '# 文本模式记录，便于事后分析',
    'sudo nethogs -v 1',
    '# 切换统计口径，对比总量与速率'
  ].join('\n');

  add({
    cmd: 'iptraf-ng',
    title: '交互式网络流量统计',
    cat: '抓包',
    desc: 'iptraf-ng 提供菜单式的网卡流量统计、按协议/端口/IP 的分布统计，适合快速了解一台机器的流量构成。是 iptraf 的维护分支，部分系统需单独安装。',
    usage: 'iptraf-ng [选项]',
    tags: ['流量统计', '协议分布', 'iptraf', '监控']
  });

  opts['iptraf-ng'] = [
    '-i 网卡: 直接进入指定网卡的统计界面',
    '-g: 查看接口总体统计',
    '-d 网卡: 查看详细接口统计',
    '-s 网卡: 按 TCP/UDP 统计',
    '-z 网卡: 按端口统计',
    '-l 网卡: 按局域网主机统计',
    '-B: 后台运行（配合日志）',
    '-f: 清空已有计数',
    '-t 秒: 统计时长',
    '-L 文件: 输出日志到文件'
  ].join('\n');

  ex['iptraf-ng'] = [
    'sudo iptraf-ng',
    '# 进入主菜单，按提示选择统计类型',
    'sudo iptraf-ng -g',
    '# 直接看接口总体流量',
    'sudo iptraf-ng -d eth0',
    '# 某网卡的详细统计',
    'sudo iptraf-ng -s eth0',
    '# 按协议看流量分布',
    'sudo iptraf-ng -z eth0',
    '# 按端口看谁在通信',
    'sudo iptraf-ng -B -L /var/log/traffic.log -t 60 -i eth0',
    '# 后台统计 60 秒并落日志'
  ].join('\n');

  add({
    cmd: 'whois',
    title: '查询域名与 IP 注册信息',
    cat: '抓包',
    desc: 'whois 向注册局/注册商查询域名或 IP 段的归属信息（注册人、注册时间、名称服务器、滥用联系邮箱）。排查来源 IP、确认域名归属时很有用。注意隐私保护政策会让部分字段显示为 REDACTED。',
    usage: 'whois 域名|IP',
    tags: ['whois', '域名', '归属', '注册信息', 'IP']
  });

  opts['whois'] = [
    '-h 服务器: 指定 whois 服务器查询',
    '-p 端口: 指定端口（默认 43）',
    '-H: 隐藏法律声明段落（部分实现）',
    '-I: 查询国际注册库而不是本地默认（部分实现）',
    '字段: Registrar 注册商、Creation Date 注册时间、Name Server DNS、OrgName 归属组织',
    '查 IP: 会返回所属网段与 abuse 邮箱，用于投诉或溯源',
    '限制: 大量查询可能被限速；隐私政策会导致联系人信息打码'
  ].join('\n');

  ex['whois'] = [
    'whois example.com',
    '# 查询域名注册信息',
    'whois 8.8.8.8',
    '# 查询 IP 归属与网段',
    'whois -h whois.apnic.net 1.1.1.1',
    '# 指定区域注册库（亚太为 apnic）',
    'whois example.com | grep -i -E "registrar|creation|expiry"',
    '# 只取关键字段',
    'dig +short example.com',
    '# 需要 DNS 解析结果时用 dig，不是 whois'
  ].join('\n');

  /* ---------------- 包管理 ---------------- */

  add({
    cmd: 'apt',
    title: 'Debian/Ubuntu 包管理',
    cat: '包管理',
    desc: 'apt 是 Debian、Ubuntu 等系统的高层包管理工具，负责解析依赖并调用 dpkg 安装。安装前先 update 同步索引，否则可能装到旧版本或找不到包。升级系统用 upgrade（不删包）或 full-upgrade（可删包解决依赖），后者风险更高。apt 的交互提示在脚本中应配合 -y 与 DEBIAN_FRONTEND=noninteractive。',
    usage: 'apt {update|install|remove|purge|upgrade|search|show|list} [包名]',
    tags: ['apt', 'deb', '安装', '卸载', '升级', 'Ubuntu', 'Debian']
  });

  opts['apt'] = [
    'apt update: 同步软件源索引（安装前必做）',
    'apt install 包名: 安装（可一次多个）',
    'apt install -y 包名: 自动确认，适合脚本',
    'apt remove 包名: 卸载但保留配置文件',
    'apt purge 包名: 卸载并删除配置文件',
    'apt autoremove: 清理不再需要的依赖',
    'apt upgrade: 升级已安装的包（不新增/删除包）',
    'apt full-upgrade: 允许为满足依赖而增删包（更彻底也更激进）',
    'apt search 关键字: 搜索包',
    'apt show 包名: 查看版本、依赖、描述',
    'apt list --installed: 列出已安装包',
    'apt list --upgradable: 列出可升级包',
    'apt-cache policy 包名: 查看可用版本与来源仓库（排查版本不对首选）',
    'apt-get: 更底层的经典命令，脚本中更稳定（输出格式不变）',
    'dpkg -l: 列出底层已安装包；dpkg -L 包名 查看包内文件清单',
    'dpkg -S /路径: 反查某文件属于哪个包',
    '注意: 混用第三方源容易造成依赖冲突；出错时先看 apt-cache policy 与 /etc/apt/sources.list'
  ].join('\n');

  ex['apt'] = [
    'sudo apt update',
    '# 同步索引（每次安装前先跑）',
    'sudo apt install -y nginx',
    '# 安装 nginx 并自动确认',
    'sudo apt install -y nginx curl jq',
    '# 一次安装多个包',
    'apt search "web server"',
    '# 搜索相关包',
    'apt show nginx',
    '# 查看版本、依赖与描述',
    'apt list --upgradable',
    '# 看哪些包可以升级',
    'sudo apt upgrade -y',
    '# 常规升级（不删除已装包）',
    'sudo apt remove nginx',
    '# 卸载但保留配置',
    'sudo apt purge nginx nginx-common',
    '# 彻底卸载包括配置',
    'sudo apt autoremove -y',
    '# 清理孤立依赖',
    'apt-cache policy nginx',
    '# 版本不对时看候选版本与来源仓库',
    'dpkg -S /usr/sbin/nginx',
    '# 反查该文件属于哪个包',
    'dpkg -L nginx-common | head',
    '# 查看包安装了哪些文件',
    'sudo apt-mark hold nginx',
    '# 锁定版本，防止被自动升级',
    'sudo DEBIAN_FRONTEND=noninteractive apt install -y tzdata',
    '# 脚本中避免交互卡住',
    'sudo apt --fix-broken install',
    '# 依赖损坏时的修复命令'
  ].join('\n');

  add({
    cmd: 'dpkg',
    title: '底层 deb 包管理',
    cat: '包管理',
    desc: 'dpkg 直接操作 .deb 包与本地包数据库，不处理依赖关系。常用场景：安装下载好的 .deb、查询某文件属于哪个包、检查包完整性。用 dpkg -i 装包后若提示依赖缺失，需再跑 apt -f install 补齐。',
    usage: 'dpkg {-i|-r|-P|-l|-L|-S|-s} [包名|文件]',
    tags: ['dpkg', 'deb', '包', '依赖', '文件归属']
  });

  opts['dpkg'] = [
    '-i 文件.deb: 安装本地 deb 包（不解决依赖）',
    '-r 包名: 卸载（保留配置）',
    '-P 包名: 彻底卸载（含配置）',
    '-l: 列出所有已安装包；可加模式过滤，如 dpkg -l "nginx*"',
    '-L 包名: 列出该包安装的所有文件',
    '-S 路径: 查询文件属于哪个包',
    '-s 包名: 查看包状态与依赖信息',
    '-c 文件.deb: 查看 deb 包内容（不解压）',
    '-x 文件.deb: 解压 deb 包内容到当前目录',
    '-I 文件.deb: 查看 deb 包元信息',
    '--configure -a: 重新配置所有未完成的包（中断后的修复）',
    '-a: 处理所有包（配合其他动作）'
  ].join('\n');

  ex['dpkg'] = [
    'sudo dpkg -i package.deb',
    '# 安装已下载的 deb 包',
    'sudo apt --fix-broken install',
    '# 补上 dpkg 没解决的依赖（常跟在 -i 后面）',
    'dpkg -l | grep nginx',
    '# 确认是否已安装及版本',
    'dpkg -L nginx',
    '# 看这个包装了哪些文件（找配置路径）',
    'dpkg -S /etc/nginx/nginx.conf',
    '# 反查文件归属',
    'dpkg -s nginx',
    '# 查看包状态与依赖',
    'dpkg -c package.deb | head',
    '# 安装前先看包内容',
    'dpkg -I package.deb',
    '# 查看版本、架构、依赖',
    'sudo dpkg --configure -a',
    '# 上次安装中断后的修复',
    'dpkg --print-architecture',
    '# 确认系统架构，避免装错包'
  ].join('\n');

  add({
    cmd: 'yum / dnf',
    title: 'RHEL/CentOS/Fedora 包管理',
    cat: '包管理',
    desc: 'yum 是 RHEL 7 及更早的包管理工具，dnf 是其现代化继任者（RHEL 8+/Fedora 默认），命令基本兼容。两者都自动解决依赖，并支持仓库管理、历史回滚（dnf history undo）。排查「包找不到」先看仓库配置与 enable 状态。',
    usage: 'yum|dnf {install|remove|update|search|info|list|history} [包名]',
    tags: ['yum', 'dnf', 'rpm', '安装', 'CentOS', 'RHEL', 'Fedora']
  });

  opts['yum / dnf'] = [
    'install 包名: 安装（自动解决依赖）',
    'install -y 包名: 自动确认',
    'remove 包名: 卸载',
    'update / upgrade: 升级已安装包（dnf 中两者行为接近）',
    'search 关键字: 搜索包',
    'info 包名: 查看详情',
    'list installed: 列出已安装包',
    'list available: 列出可安装但未安装的包',
    'provides 路径或命令: 查某文件/命令由哪个包提供（排障神器）',
    'repoquery -l 包名: 查看包内文件清单',
    'history: 查看操作历史',
    'history undo N: 回滚第 N 次操作（dnf 支持较好）',
    'clean all: 清理缓存',
    'makecache: 重建缓存',
    'config-manager --enable 仓库: 启用仓库（dnf）',
    'module list: 查看模块化流（dnf，RHEL 8+）',
    'localinstall / install ./x.rpm: 安装本地 rpm'
  ].join('\n');

  ex['yum / dnf'] = [
    'sudo dnf install -y nginx',
    '# 安装（RHEL 8+ 用 dnf）',
    'sudo yum install -y nginx',
    '# RHEL 7 等旧系统的写法',
    'sudo dnf update -y',
    '# 升级所有可升级包',
    'dnf search "web server"',
    '# 搜索',
    'dnf info nginx',
    '# 查看版本与依赖',
    'dnf provides /usr/sbin/nginx',
    '# 反查命令来自哪个包（找不到命令时首选）',
    'dnf list installed | grep nginx',
    '# 确认安装状态',
    'sudo dnf remove nginx',
    '# 卸载',
    'dnf history | head',
    '# 查看操作历史',
    'sudo dnf history undo 5',
    '# 回滚第 5 次操作（dnf）',
    'sudo dnf clean all && sudo dnf makecache',
    '# 清缓存重建（元数据异常时）',
    'sudo dnf install -y ./local.rpm',
    '# 安装本地 rpm 并解决依赖',
    'rpm -qa | grep nginx',
    '# 底层确认已安装的包'
  ].join('\n');

  add({
    cmd: 'rpm',
    title: '底层 rpm 包管理',
    cat: '包管理',
    desc: 'rpm 直接操作 .rpm 包与本地数据库，不处理依赖。常用于查询：某文件属于哪个包、包安装了哪些文件、校验包完整性。安装 .rpm 时建议用 dnf install ./x.rpm 以自动解决依赖，直接 rpm -ivh 常因缺依赖失败。',
    usage: 'rpm {-i|-e|-q|-ql|-qf|-V} [选项] [包名|文件]',
    tags: ['rpm', '包', '依赖', '文件归属', '校验']
  });

  opts['rpm'] = [
    '-ivh 文件.rpm: 安装并显示进度（不解决依赖）',
    '-Uvh 文件.rpm: 升级安装',
    '-e 包名: 卸载',
    '-qa: 列出所有已安装包',
    '-q 包名: 查询是否安装',
    '-qi 包名: 查看包详细信息',
    '-ql 包名: 列出包内文件',
    '-qf 路径: 查询文件属于哪个包',
    '-qc 包名: 只列出配置文件',
    '-V 包名: 校验包文件是否被改动（完整性检查）',
    '-qp --scripts 文件.rpm: 查看安装/卸载脚本（安全审计）',
    '--import 公钥: 导入 GPG 公钥',
    '-K 文件.rpm: 校验包签名'
  ].join('\n');

  ex['rpm'] = [
    'rpm -qa | grep -i nginx',
    '# 确认某个包是否安装',
    'rpm -qi nginx',
    '# 查看版本、安装时间、许可',
    'rpm -ql nginx | head',
    '# 查看包内文件清单',
    'rpm -qf /usr/sbin/nginx',
    '# 反查文件归属',
    'rpm -qc nginx',
    '# 只列出配置文件，便于备份',
    'rpm -V nginx',
    '# 校验包文件是否被修改（无输出表示正常）',
    'sudo rpm -ivh package.rpm',
    '# 安装本地包（缺依赖会失败，建议改用 dnf）',
    'rpm -qp --scripts package.rpm',
    '# 安装前审计脚本内容',
    'rpm -K package.rpm',
    '# 校验签名'
  ].join('\n');

  add({
    cmd: 'pacman',
    title: 'Arch Linux 包管理',
    cat: '包管理',
    desc: 'pacman 是 Arch 系（Arch、Manjaro）的包管理器。与 Debian/RHEL 系最大的不同是「滚动更新」：-Syu 会同步索引并升级全系统，且官方明确不支持部分升级，因此不要只 -Sy 不 -u。AUR 需要 AUR 助手（如 yay、paru），pacman 本身不处理。',
    usage: 'pacman {-S|-R|-Q|-Ss|-Syu} [包名]',
    tags: ['pacman', 'arch', '安装', '卸载', '滚动更新']
  });

  opts['pacman'] = [
    '-S 包名: 安装',
    '-Sy: 同步索引（单独使用易造成部分升级，尽量避免）',
    '-Su: 升级已安装包',
    '-Syu: 同步并全系统升级（Arch 的标准操作）',
    '-Ss 关键字: 搜索仓库',
    '-Si 包名: 查看包信息',
    '-Q: 列出已安装包',
    '-Qe: 只列显式安装（非依赖）的包',
    '-Qo 路径: 反查文件属于哪个包',
    '-Ql 包名: 列出包内文件',
    '-R 包名: 卸载（保留依赖）',
    '-Rs 包名: 卸载并清理不再需要的依赖',
    '-Rns 包名: 连同配置文件一起删除',
    '-Scc: 清理缓存（旧版本包）',
    '-U 文件.pkg.tar.zst: 安装本地包',
    '-Sc: 清理未安装包的缓存'
  ].join('\n');

  ex['pacman'] = [
    'sudo pacman -Syu',
    '# 同步索引并升级全系统（Arch 标准操作）',
    'sudo pacman -S nginx',
    '# 安装',
    'pacman -Ss "web server"',
    '# 搜索仓库',
    'pacman -Si nginx',
    '# 查看包信息',
    'pacman -Q | wc -l',
    '# 统计已安装包数量',
    'pacman -Qe',
    '# 列出自己显式安装的包',
    'pacman -Qo /usr/bin/nginx',
    '# 反查文件归属',
    'sudo pacman -Rs nginx',
    '# 卸载并清理孤立依赖',
    'sudo pacman -Rns nginx',
    '# 连配置文件一起删除',
    'sudo pacman -Scc',
    '# 清理包缓存释放空间',
    'yay -S package',
    '# 从 AUR 安装（需先装 AUR 助手）'
  ].join('\n');

  /* ---------------- 性能与系统诊断 ---------------- */

  add({
    cmd: 'vmstat',
    title: '虚拟内存与系统整体状态',
    cat: '性能',
    desc: 'vmstat 周期性输出进程、内存、交换、IO、CPU 的汇总指标，是判断「瓶颈在 CPU、内存还是磁盘」的快速工具。重点看：r（等待运行的进程数，持续大于核数说明 CPU 吃紧）、si/so（换页读写，非 0 说明内存不足）、wa（IO 等待占比，高说明磁盘慢）、cs（上下文切换）。',
    usage: 'vmstat [间隔秒] [次数] [选项]',
    tags: ['性能', '内存', 'swap', 'IO', '瓶颈', 'vmstat']
  });

  opts['vmstat'] = [
    'vmstat 1: 每秒输出一次（Ctrl+C 停止）',
    'vmstat 1 5: 每秒一次，共 5 次',
    '-w: 宽输出，列宽更合理（推荐）',
    '-s: 输出内存与事件的累计统计表',
    '-d: 磁盘统计',
    '-a: 用 active/inactive 替代 buff/cache 展示',
    '-t: 每行带时间戳',
    '列 r: 运行队列长度，持续 > CPU 核数说明 CPU 不足',
    '列 b: 阻塞（多在等 IO）的进程数',
    '列 si/so: 换入/换出内存量，非 0 说明在换页',
    '列 bi/bo: 块设备读/写块数',
    '列 wa: IO 等待 CPU 时间占比',
    '列 cs: 上下文切换次数',
    '列 us/sy/id: 用户态/内核态/空闲 CPU 占比'
  ].join('\n');

  ex['vmstat'] = [
    'vmstat 1',
    '# 每秒刷新，观察趋势',
    'vmstat -w 1 5',
    '# 宽格式输出 5 次，便于对齐查看',
    'vmstat -s',
    '# 内存与事件累计统计',
    'vmstat -d',
    '# 按磁盘看读写与 IO 情况',
    'vmstat 1 | awk \'NR>2 {print $1, $13, $15, $16}\'',
    '# 抽取 r、wa、cs 观察瓶颈',
    'vmstat 1 3 && nproc',
    '# 把 r 列与核数对比判断 CPU 是否吃紧'
  ].join('\n');

  add({
    cmd: 'iostat',
    title: '磁盘 IO 性能统计',
    cat: '性能',
    desc: 'iostat（sysstat 包）报告每块磁盘的吞吐、IOPS、等待时间与利用率，是定位「磁盘慢」的核心工具。重点看 %util（接近 100% 说明设备饱和）、await（平均等待毫秒，机械盘 >20ms、SSD >5ms 就值得怀疑）、r/s 与 w/s。首次输出含开机以来的平均值，通常忽略，看后续采样。',
    usage: 'iostat [选项] [间隔秒] [次数]',
    tags: ['IO', '磁盘', '性能', 'IOPS', 'await', 'sysstat']
  });

  opts['iostat'] = [
    '-x: 显示扩展统计（含 await、%util，最常用）',
    '-d: 只看磁盘，不看 CPU',
    '-c: 只看 CPU',
    '-m: 以 MB/s 显示吞吐',
    '-k: 以 KB/s 显示（默认块）',
    '-t: 每行带时间戳',
    '-z: 跳过空闲设备',
    '-y: 跳过首行（开机以来的平均值）',
    '间隔 次数: 如 iostat -x 1 5 表示每秒采样共 5 次',
    '%util: 设备繁忙时间占比，长期接近 100 即饱和',
    'await: 平均 IO 等待时间（含排队），越大越慢',
    'r_await / w_await: 读/写分别的等待时间',
    'aqu-sz: 平均队列长度，持续偏高说明排队严重'
  ].join('\n');

  ex['iostat'] = [
    'iostat -x 1',
    '# 每秒刷新扩展统计，盯 %util 与 await',
    'iostat -xz 1 5',
    '# 跳过空闲设备与首行，采样 5 次',
    'iostat -xm 1',
    '# 以 MB/s 看吞吐',
    'iostat -d -m 2 3',
    '# 只看磁盘吞吐，每 2 秒一次共 3 次',
    'iostat -x | sort -k14 -n | tail -n 5',
    '# 找出 %util 最高的设备',
    'pidstat -d 1',
    '# 定位到具体进程的磁盘读写',
    'iotop -o',
    '# 按进程实时看 IO 占用'
  ].join('\n');

  add({
    cmd: 'iotop',
    title: '按进程实时查看磁盘 IO',
    cat: '性能',
    desc: 'iotop 类似 top 但针对磁盘 IO，直接显示哪个进程在读写在吃盘。需要 root 或 CAP_SYS_ADMIN（较新内核还受 io 调度器与 cgroup 影响，容器内可能看不到全部进程）。排查「系统卡但 CPU 不高」时非常有效。',
    usage: 'iotop [选项]',
    tags: ['IO', '进程', '磁盘', '实时', 'iotop']
  });

  opts['iotop'] = [
    '-o: 只显示真正有 IO 的进程（最实用）',
    '-b: 批处理模式，便于重定向到文件',
    '-n 次数: 采集次数后退出',
    '-d 秒: 刷新间隔',
    '-P: 只显示进程，不展开线程',
    '-a: 显示累计 IO 而不是实时速率',
    '-k: 以 KB/s 为单位',
    '-u: 显示用户名',
    '-t: 每行带时间戳',
    '-q: 精简表头'
  ].join('\n');

  ex['iotop'] = [
    'sudo iotop -o',
    '# 只看有 IO 的进程',
    'sudo iotop -oPa',
    '# 按进程累计 IO 排序，找长期吃盘的程序',
    'sudo iotop -b -n 3 -d 1 -o',
    '# 批处理采样 3 次，便于记录',
    'sudo iotop -botk -n 5 > io.log',
    '# 带时间戳与 KB 单位落日志',
    'iostat -x 1',
    '# 配合看设备层是否饱和'
  ].join('\n');

  add({
    cmd: 'sar',
    title: '历史性能数据采集与回看',
    cat: '性能',
    desc: 'sar（sysstat 包）既能实时采样，也能回看历史（依赖 sysstat 服务持续记录）。这是事后复盘「昨晚 2 点为什么卡」的关键工具。需要先确认 sysstat 服务已启用，否则历史目录为空。',
    usage: 'sar [选项] [间隔秒] [次数]',
    tags: ['性能', '历史', '监控', 'sar', 'sysstat']
  });

  opts['sar'] = [
    '-u: CPU 使用率（默认）',
    '-r: 内存使用',
    '-b: IO 与传输速率',
    '-d: 块设备活动',
    '-n DEV: 网络接口统计',
    '-q: 负载与运行队列',
    '-W: 交换活动',
    '-f 文件: 读取指定历史文件（默认在 /var/log/sa/）',
    '-s 时间 / -e 时间: 指定起止时间，如 -s 02:00:00 -e 03:00:00',
    '-o 文件: 把采样写入文件',
    '-P ALL: 按 CPU 核心分别显示',
    '注意: 需 sysstat 服务运行并保留历史，才能回看过去'
  ].join('\n');

  ex['sar'] = [
    'sar -u 1 5',
    '# 实时看 CPU，每秒一次共 5 次',
    'sar -r',
    '# 今天的记忆使用历史',
    'sar -q',
    '# 历史负载与运行队列（复盘卡顿首选）',
    'sar -n DEV 1 3',
    '# 网络接口吞吐',
    'sar -d -p',
    '# 磁盘活动（-p 易读设备名）',
    'sar -s 02:00:00 -e 03:00:00 -q',
    '# 回看凌晨 2 点到 3 点的负载',
    'sar -f /var/log/sa/sa15 -u',
    '# 读取某天的历史文件',
    'systemctl status sysstat',
    '# 没历史数据时先确认采集服务在跑'
  ].join('\n');

  add({
    cmd: 'strace',
    title: '跟踪进程的系统调用',
    cat: '性能',
    desc: 'strace 显示进程与内核的交互（打开哪些文件、网络、返回什么错误），是排查「程序启动就退出」「文件找不到」「权限被拒」的利器。开销较大，不要长期挂在高频进程上；对生产进程尽量加 -f 限定时间与过滤条件。',
    usage: 'strace [选项] [命令 | -p PID]',
    tags: ['系统调用', '调试', '排障', 'strace', '错误码']
  });

  opts['strace'] = [
    '-f: 跟踪子进程与线程（几乎必加）',
    '-p PID: 附加到已在运行的进程',
    '-e trace=file: 只跟踪文件相关调用（open/stat 等）',
    '-e trace=network: 只跟踪网络相关调用',
    '-e trace=openat,read,write: 精确指定调用',
    '-e read=fd: 打印某文件描述符读取的内容',
    '-s 长度: 限制字符串显示长度（默认 32，太小会截断路径）',
    '-t / -tt: 带时间戳 / 微秒级时间戳',
    '-T: 显示每个调用耗时',
    '-c: 汇总各调用次数与耗时（性能分析）',
    '-o 文件: 输出写入文件',
    '-y: 显示文件描述符对应的路径（很有用）',
    '-k: 打印调用栈（部分平台）',
    '注意: 开销大，生产环境加超时，如 timeout 5 strace -f -p PID'
  ].join('\n');

  ex['strace'] = [
    'strace ./app',
    '# 看程序启动时到底在做什么',
    'strace -f -e trace=file ./app 2>&1 | grep -i "ENOENT"',
    '# 找出它想打开却找不到的文件',
    'strace -f -s 200 -e trace=openat ./app',
    '# 路径较长时加大 -s 避免截断',
    'timeout 5 strace -f -p 1234 -e trace=network',
    '# 对线上进程限时抓网络调用（安全做法）',
    'strace -c ./app',
    '# 汇总各系统调用耗时，找性能热点',
    'strace -T -e trace=read,write ./app',
    '# 看每次读写花了多久',
    'strace -y -e trace=openat ./app',
    '# 直接显示 fd 对应的文件名',
    'ltrace ./app',
    '# 需要看库函数调用时用 ltrace'
  ].join('\n');

  add({
    cmd: 'lsof / fuser 占坑排查',
    title: '文件与端口占用排查组合',
    cat: '性能',
    desc: '补充说明：fuser 可按文件、目录或端口反查占用进程，比 lsof 更短平快，且能直接发信号。常用于「卸载报 busy」「端口被占」「删除文件却空间不释放」。注意 fuser 默认输出到标准错误，加 -v 更易读。',
    usage: 'fuser [-v] [-k] [-n tcp] 端口|文件',
    tags: ['占用', '端口', 'busy', 'fuser', '排查']
  });

  opts['lsof / fuser 占坑排查'] = [
    'fuser -v FILE: 查看谁在占用该文件',
    'fuser -v 80/tcp: 查看谁占用了 80 端口',
    'fuser -k 80/tcp: 杀掉占用端口的进程（危险，先 -v 确认）',
    'fuser -m /mnt: 查看谁在使用该挂载点（卸载前必查）',
    'fuser -n tcp 8080: 按 TCP 命名空间指定端口',
    'lsof | grep deleted: 找已删除但仍被打开的文件（空间不释放的元凶）',
    'lsof -p PID: 看进程打开的所有文件',
    'fuser -km /mnt/data: 强制结束占用并卸载（极致手段，慎用）'
  ].join('\n');

  ex['lsof / fuser 占坑排查'] = [
    'sudo fuser -v 80/tcp',
    '# 看 80 端口被谁占用',
    'sudo fuser -v /mnt/data',
    '# 卸载前确认谁在用',
    'sudo lsof | grep deleted',
    '# 找出已删除但仍占空间的文件',
    'sudo lsof -p $(pgrep nginx) | head',
    '# 查看进程打开的文件',
    'sudo ss -tlnp | grep :80',
    '# 端口占用也可以用 ss 查（不需要装 lsof）',
    'sudo fuser -k 8080/tcp',
    '# 确认后再杀（会直接发 SIGKILL）'
  ].join('\n');

  /* ---------------- Shell 内建与脚本 ---------------- */

  add({
    cmd: 'bash 脚本基础',
    title: 'Bash 常用语法与严格模式',
    cat: 'Shell',
    desc: '脚本可靠性的关键在开头：set -euo pipefail 让命令失败即退出、未定义变量报错、管道错误也能传递。变量引用加双引号防空格拆词，$() 优于反引号，[[ ]] 优于 [ ]。调试用 bash -x 或 set -x。别用解析 ls 的输出来循环文件，用通配符或 find -print0。',
    usage: 'bash [选项] 脚本 [参数...]',
    tags: ['bash', '脚本', '严格模式', '调试', 'shell']
  });

  opts['bash 脚本基础'] = [
    'set -e: 命令失败即退出（避免错误被吞）',
    'set -u: 使用未定义变量时报错（防拼写错误）',
    'set -o pipefail: 管道中任一环失败即视为失败',
    'set -x: 打印每条执行的命令（调试）',
    'bash -n 脚本: 只做语法检查不执行',
    'bash -x 脚本: 逐行跟踪执行',
    '"$var": 变量务必加引号，防空格与通配符展开',
    '$(): 命令替换，优于反引号',
    '[[ ... ]]: 条件判断，支持 && || 与正则 =~',
    '${var:-默认值}: 变量为空时用默认值',
    '${var%后缀} / ${var#前缀}: 去后缀 / 去前缀',
    'for f in *.log: 用通配符遍历文件，别解析 ls',
    'while IFS= read -r line: 逐行读文件的正确写法',
    'trap "清理命令" EXIT: 退出时自动清理（临时文件等）',
    'getopts: 解析命令行短选项'
  ].join('\n');

  ex['bash 脚本基础'] = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '# 脚本开头两行：解释器 + 严格模式',
    'bash -n deploy.sh',
    '# 上线前先做语法检查',
    'bash -x deploy.sh',
    '# 出问题时逐行跟踪',
    'name="${1:-world}"',
    'echo "hello $name"',
    '# 参数带默认值，且变量加引号',
    'if [[ -f "$conf" ]]; then echo ok; fi',
    '# 用 [[ ]] 做文件判断',
    'while IFS= read -r line; do echo "$line"; done < list.txt',
    '# 安全逐行读文件',
    'for f in *.log; do gzip "$f"; done',
    '# 用通配符遍历，不要解析 ls',
    'tmp=$(mktemp)',
    'trap \'rm -f "$tmp"\' EXIT',
    '# 临时文件自动清理',
    'if ! command -v jq >/dev/null; then echo "缺 jq"; exit 1; fi',
    '# 依赖检查',
    'rc=0; cmd || rc=$?',
    '# 需要保留退出码时不要直接放在 set -e 下',
    'printf "%s\\n" "$@" | xargs -n1 echo',
    '# 安全遍历所有参数'
  ].join('\n');

  add({
    cmd: 'source / .',
    title: '在当前 shell 中执行脚本',
    cat: 'Shell',
    desc: 'source（等价 .）在当前 shell 进程内读取并执行脚本，因此脚本里的变量、函数、cd 都会影响当前会话；而直接 bash script.sh 是开子进程，不会影响当前环境。改完 ~/.bashrc 后用 source 立即生效，这是最常见的用法。注意：source 的脚本若中途 exit，会直接退出你的终端。',
    usage: 'source 文件 [参数] | . 文件 [参数]',
    tags: ['source', '环境变量', 'bashrc', '加载', 'shell']
  });

  opts['source / .'] = [
    'source ~/.bashrc: 让配置立即生效（最常用）',
    '. ./env.sh: 等价写法（点号后要有空格）',
    'source script.sh arg1: 可向被 source 的脚本传参（bash）',
    '与 bash script.sh 的区别: source 在当前进程执行，变量与 cd 会保留',
    'source 的文件不需要可执行权限，只需可读',
    '注意: 被 source 的文件里若写 exit，会退出当前终端',
    '注意: 被 source 脚本里的 set -e 会影响当前 shell（可能让终端“变脆”）'
  ].join('\n');

  ex['source / .'] = [
    'source ~/.bashrc',
    '# 改完配置立即生效',
    '. ./venv/bin/activate',
    '# 激活 Python 虚拟环境（本质就是 source）',
    'source ./env.sh',
    '# 加载项目环境变量',
    'bash ./env.sh',
    '# 对比：子进程执行，变量不会留在当前 shell',
    'source <(echo "export FOO=1")',
    '# 进程替换方式加载（bash）',
    'type source',
    '# 确认 source 是内建命令',
    'env | grep FOO',
    '# 验证变量确实已注入当前环境'
  ].join('\n');

  add({
    cmd: 'read / IFS',
    title: '读取输入与字段分隔',
    cat: 'Shell',
    desc: 'read 从标准输入读一行并按 IFS 拆成多个变量。逐行读文件必须用 while IFS= read -r line，否则会丢行首尾空白（IFS 默认含空格）并解释反斜杠（-r 关闭解释）。read -p 提示、-s 隐式输入（密码）、-t 超时、-n 限字符数。',
    usage: 'read [-r] [-p 提示] [-s] [-t 超时] [-n 数量] 变量...',
    tags: ['read', '输入', 'IFS', '逐行', 'shell']
  });

  opts['read / IFS'] = [
    '-r: 不解释反斜杠（读文件时必须加，否则路径里的 \\ 会被吃掉）',
    '-p "提示": 显示提示语（bash）',
    '-s: 输入不回显（读密码）',
    '-t 秒: 超时未输入则返回失败',
    '-n 数量: 读够 N 个字符就返回',
    '-a 数组: 读到数组中（bash）',
    '-d 分隔符: 用指定字符作为行结束（如 -d "" 读到 NUL）',
    'IFS= read -r line: 清空 IFS 以保留行首尾空白',
    'read a b rest: 按空白拆成多个变量，剩余全给最后一个',
    '注意: 管道中的 while read 在子 shell 执行，变量改动会丢失（改用重定向）'
  ].join('\n');

  ex['read / IFS'] = [
    'while IFS= read -r line; do echo "$line"; done < file.txt',
    '# 逐行读文件的正确写法（保留空格、不解释反斜杠）',
    'read -r -p "继续吗? (y/n) " ans',
    '# 带提示读取确认',
    'read -r -s -p "密码: " pw; echo',
    '# 读取密码不回显',
    'read -r -t 5 input || echo "超时"',
    '# 5 秒无输入则超时',
    'IFS=: read -r user pass uid gid rest <<< "root:x:0:0:root:/root:/bin/bash"',
    '# 按冒号拆分字段',
    'read -r -a parts <<< "a b c"',
    '# 读入数组',
    'printf "%s\\n" "x y" | { read -r a b; echo "$a|$b"; }',
    '# 拆分行内多字段',
    'cat list.txt | while read -r l; do echo "$l"; done',
    '# 反例：管道会开子 shell，循环内赋值丢失'
  ].join('\n');

  add({
    cmd: 'trap',
    title: '信号与退出处理',
    cat: 'Shell',
    desc: 'trap 在收到信号或脚本退出时执行指定命令，用于清理临时文件、恢复状态、优雅退出。EXIT 在脚本结束（无论成败）时触发，最常用于清理；INT/TERM 用于响应 Ctrl+C 与 kill。注意 trap 里的命令若有错，可能掩盖真实退出码。',
    usage: 'trap \'命令\' 信号... | trap - 信号',
    tags: ['trap', '信号', '清理', 'exit', 'shell']
  });

  opts['trap'] = [
    "trap '清理命令' EXIT: 脚本退出时执行（最常用）",
    "trap 'echo 中断; exit 1' INT TERM: 响应 Ctrl+C 与 kill",
    'trap - EXIT: 取消已设置的 trap',
    'trap -l: 列出所有信号',
    '信号名可用 INT、TERM、HUP、EXIT、ERR（ERR 在命令失败时触发，bash）',
    '注意: EXIT trap 中可用 $? 获取原始退出码',
    '注意: trap ERR 与 set -e 组合时要小心重复触发'
  ].join('\n');

  ex['trap'] = [
    'tmp=$(mktemp); trap \'rm -f "$tmp"\' EXIT',
    '# 临时文件自动清理（最常见用法）',
    'trap \'echo "中断，正在清理"; cleanup; exit 130\' INT TERM',
    '# Ctrl+C 时优雅退出',
    'trap \'echo "退出码: $?"\' EXIT',
    '# 记录退出码便于排查',
    'trap -l',
    '# 查看可用信号列表',
    'trap \'echo 出错\' ERR',
    '# 任一命令失败时提示（配合 set -e）',
    'kill -TERM $$',
    '# 给自己的进程发信号，验证 trap 是否生效'
  ].join('\n');

  /* ---------------- 容器与虚拟化 ---------------- */

  add({
    cmd: 'docker',
    title: '容器运行与管理',
    cat: '容器',
    desc: 'docker 管理镜像与容器生命周期。常见坑：容器一退出日志就没了（要看 docker logs）、容器内数据不持久（要挂卷）、端口映射写反（-p 宿主:容器）、容器内时间/时区不对（挂载 /etc/localtime 或设 TZ）。清理时慎用 prune，会删除未使用资源。',
    usage: 'docker {run|ps|images|logs|exec|stop|rm|build|pull} [选项]',
    tags: ['docker', '容器', '镜像', '部署', '运维']
  });

  opts['docker'] = [
    'docker ps: 运行中的容器；-a 含已停止；-q 只输出 ID',
    'docker run -d --name app -p 8080:80 image: 后台运行并映射端口（宿主:容器）',
    'docker run -it --rm image sh: 交互进入并在退出后自动删除',
    'docker run -v /host:/container: 挂载目录（数据持久化）',
    'docker run -e KEY=VAL: 传环境变量',
    'docker run --restart=always: 崩溃/重启后自动拉起',
    'docker logs -f --tail 100 容器: 跟踪日志',
    'docker exec -it 容器 sh: 进入运行中的容器',
    'docker inspect 容器: 查看完整配置（IP、挂载、环境变量）',
    'docker stats: 实时资源占用',
    'docker images / docker rmi: 查看 / 删除镜像',
    'docker build -t 名称:tag .: 构建镜像',
    'docker pull / push: 拉取 / 推送镜像',
    'docker cp 容器:/path ./: 与容器互传文件',
    'docker system df: 查看磁盘占用；docker system prune 清理（危险）'
  ].join('\n');

  ex['docker'] = [
    'docker ps -a',
    '# 查看所有容器（含已退出）',
    'docker run -d --name web -p 8080:80 nginx:alpine',
    '# 后台启动并映射端口',
    'docker logs -f --tail 100 web',
    '# 跟踪容器日志（排障第一步）',
    'docker exec -it web sh',
    '# 进入容器内部',
    'docker run --rm -it -v "$PWD":/work -w /work node:20 sh',
    '# 用一次性容器在项目目录里跑命令',
    'docker inspect web | grep -i ipaddress',
    '# 查看容器 IP',
    'docker stats --no-stream',
    '# 一次性看资源占用',
    'docker run -d --restart=always --name app -e TZ=Asia/Shanghai -v /data/app:/app myapp:1.0',
    '# 生产常用参数组合',
    'docker cp web:/etc/nginx/nginx.conf ./nginx.conf',
    '# 从容器取出配置文件参考',
    'docker build -t myapp:1.0 .',
    '# 构建镜像',
    'docker system df',
    '# 先看占用再决定是否清理',
    'docker logs web 2>&1 | grep -i error | tail',
    '# 快速定位容器报错'
  ].join('\n');

  add({
    cmd: 'kubectl',
    title: 'Kubernetes 集群操作',
    cat: '容器',
    desc: 'kubectl 与 K8s 集群交互。排障套路：get 看状态 → describe 看事件（ImagePullBackOff、CrashLoopBackOff 的原因都在这）→ logs 看应用输出 → exec 进容器验证。注意区分命名空间（-n），大多数「找不到资源」是 ns 不对。',
    usage: 'kubectl [--namespace ns] {get|describe|logs|exec|apply|delete} ...',
    tags: ['k8s', 'kubernetes', 'pod', '部署', '容器']
  });

  opts['kubectl'] = [
    '-n 命名空间: 指定命名空间（排障时最常见的疏漏）',
    '-A / --all-namespaces: 所有命名空间',
    'get pods / svc / deploy / nodes / events: 查看各类资源',
    'get pods -o wide: 含节点与 IP，便于定位',
    '-o yaml / -o json: 输出完整定义',
    'describe pod 名称: 查看事件与容器状态原因（关键排障手段）',
    'logs 名称 -f --tail=100: 跟踪日志；-c 容器名 指定多容器中的某个',
    'logs --previous: 查看上次崩溃前的日志（CrashLoop 必用）',
    'exec -it 名称 -- sh: 进入容器',
    'apply -f file.yaml: 声明式创建/更新',
    'delete pod 名称: 删除（会被控制器重建）',
    'rollout status/undo deploy 名称: 查看发布进度 / 回滚',
    'top pod / top node: 资源占用（需 metrics-server）',
    'port-forward pod 8080:80: 本地端口转发调试',
    'get events --sort-by=.lastTimestamp: 按时间看集群事件',
    'config current-context: 确认当前连的是哪个集群（防止改错环境）'
  ].join('\n');

  ex['kubectl'] = [
    'kubectl config current-context',
    '# 先确认连的是哪个集群（极其重要）',
    'kubectl get pods -A -o wide',
    '# 查看所有命名空间的 Pod 与节点',
    'kubectl -n prod get pods',
    '# 指定命名空间',
    'kubectl -n prod describe pod web-0',
    '# 看事件，定位启动失败原因',
    'kubectl -n prod logs web-0 --tail=100 -f',
    '# 跟踪日志',
    'kubectl -n prod logs web-0 --previous',
    '# 看上次崩溃前的日志',
    'kubectl -n prod exec -it web-0 -- sh',
    '# 进入容器排查',
    'kubectl -n prod apply -f deploy.yaml',
    '# 应用配置',
    'kubectl -n prod rollout status deploy/web',
    '# 观察发布进度',
    'kubectl -n prod rollout undo deploy/web',
    '# 回滚到上一版本',
    'kubectl -n prod port-forward svc/web 8080:80',
    '# 本地 8080 转发到服务 80',
    'kubectl get events -A --sort-by=.lastTimestamp | tail -n 20',
    '# 集群最近事件',
    'kubectl -n prod top pod',
    '# Pod 资源占用'
  ].join('\n');

  add({
    cmd: 'podman',
    title: '无守护进程容器（Podman / nerdctl）',
    cat: '容器',
    desc: 'Podman 命令与 docker 基本兼容，但不需要 dockerd 守护进程，支持 rootless 运行；nerdctl 是 containerd 生态的 docker 兼容 CLI。迁移时注意网络与存储后端差异，compose 可用 podman-compose。',
    usage: 'podman {run|ps|images|build|pull|push} ...',
    tags: ['podman', 'nerdctl', 'rootless', '容器', 'containerd']
  });

  opts['podman'] = [
    'podman run -d --name app -p 8080:80 image: 与 docker run 基本一致',
    'podman ps / podman ps -a: 运行中 / 全部容器',
    'podman images / podman rmi: 查看 / 删除镜像',
    'podman build -t name:tag .: 构建镜像',
    'podman pull / push: 拉取 / 推送镜像',
    'podman logs -f 容器: 跟踪日志',
    'podman exec -it 容器 sh: 进入容器',
    'podman generate systemd --new 容器: 生成 systemd 单元，实现开机自启',
    'podman-compose up -d: 用 compose 文件编排（或 podman compose）',
    'nerdctl: containerd 下的 docker 兼容命令，常用于 Kubernetes 节点排障'
  ].join('\n');

  ex['podman'] = [
    'podman run -d --name web -p 8080:80 nginx:alpine',
    '# rootless 方式后台运行并映射端口',
    'podman ps -a',
    '# 查看所有容器',
    'podman generate systemd --new --name web > ~/.config/systemd/user/web.service',
    '# 生成用户级 systemd 单元',
    'systemctl --user enable --now web.service',
    '# 普通用户下开机自启',
    'podman-compose -f docker-compose.yml up -d',
    '# 用 compose 编排'
  ].join('\n');

  add({
    cmd: 'nsenter',
    title: '进入容器命名空间排查',
    cat: '容器',
    desc: '当容器是 distroless、没有 shell 或缺少工具时，用 nsenter 借宿主机的命令进入容器的网络/挂载/PID 命名空间排查，无需往镜像里装任何东西。通常需要 root 或相应 capability。',
    usage: 'nsenter -t <pid> [-n|-m|-p|-u|-i] [命令]',
    tags: ['nsenter', 'namespace', 'distroless', '排障', '容器']
  });

  opts['nsenter'] = [
    '-t PID: 目标进程 PID（容器主进程）',
    '-n: 进入网络命名空间（查 IP、端口、抓包）',
    '-m: 进入挂载命名空间（看容器文件系统）',
    '-p: 进入 PID 命名空间（看容器内进程）',
    '-u / -i: 进入 UTS / IPC 命名空间',
    '--target / --mount / --net: 长选项写法',
    'docker inspect -f "{{.State.Pid}}" 容器: 取容器主进程 PID',
    'crictl inspect 容器ID | grep pid: containerd 环境取 PID',
    'nsenter 只借用命名空间，不改变宿主当前环境',
    '排查完直接 exit 退出，不会影响容器运行'
  ].join('\n');

  ex['nsenter'] = [
    'PID=$(docker inspect -f "{{.State.Pid}}" web)',
    'nsenter -t "$PID" -n ip addr',
    '# 用宿主机的 ip 命令查看容器网络',
    'nsenter -t "$PID" -n ss -lntp',
    '# 查看容器监听端口',
    'nsenter -t "$PID" -m -p -- ls /app',
    '# 查看容器文件系统与进程',
    'nsenter -t "$PID" -n tcpdump -i eth0 -nn',
    '# 在容器网络命名空间内抓包',
    'nsenter -t "$PID" -m -- cat /etc/os-release',
    '# distroless 容器也能读配置'
  ].join('\n');

  /* ---------------- 文件传输与备份加密 ---------------- */

  add({
    cmd: 'lrzsz / rz sz',
    title: '终端内上传下载文件',
    cat: '传输',
    desc: 'rz/sz 借助终端（SecureCRT、Xshell、iTerm2、Windows Terminal + 支持 zmodem 的工具）在本地与服务器间传文件，适合没开 SFTP 时的临时传输。文件较大或网络不稳会失败，此时改用 scp/rsync 更可靠。',
    usage: 'rz [-be] | sz 文件...',
    tags: ['上传', '下载', 'zmodem', 'rz', 'sz']
  });

  opts['lrzsz / rz sz'] = [
    'rz: 从本地选择文件上传到当前目录',
    'rz -be: 二进制传输并转义控制字符（兼容性更好）',
    'sz 文件: 把服务器文件下载到本地',
    'sz -b 文件: 二进制模式下载',
    'sz file1 file2: 一次传多个',
    '注意: 需要终端支持 zmodem；tmux/screen 里常失效',
    '注意: 大文件请用 scp 或 rsync，更稳且可续传'
  ].join('\n');

  ex['lrzsz / rz sz'] = [
    'rz -be',
    '# 上传文件（终端会弹选择框）',
    'sz app.log',
    '# 下载日志到本地',
    'sz -b backup.tar.gz',
    '# 二进制模式下载压缩包',
    'scp user@host:/path/file .',
    '# 大文件改用它更可靠',
    'rsync -avP user@host:/data/ ./data/',
    '# 需要断点续传时用 rsync'
  ].join('\n');

  add({
    cmd: 'gpg',
    title: '文件加密与签名',
    cat: '传输',
    desc: 'gpg 提供对称加密（口令）与非对称加密/签名（密钥对）。备份文件常用对称加密：gpg -c 输入口令即生成 .gpg。非对称场景需先管理好密钥（生成、导入、导出、吊销），私钥泄露等于身份丢失。加密后务必验证能解开，别把唯一副本锁死。',
    usage: 'gpg [-c|-e|-d|-s|--verify] [选项] [文件]',
    tags: ['加密', '解密', '签名', 'gpg', '备份安全']
  });

  opts['gpg'] = [
    '-c: 对称加密（用口令，最简单）',
    '-d: 解密',
    '-e -r 收件人: 用对方公钥加密',
    '-s: 签名；--clearsign 明文签名',
    '--verify: 验证签名',
    '--gen-key / --full-generate-key: 生成密钥对',
    '--list-keys / --list-secret-keys: 列出公钥 / 私钥',
    '--export / --import: 导出 / 导入公钥',
    '--export-secret-keys: 导出私钥（务必离线保管）',
    '--armor / -a: 输出 ASCII 文本格式（便于粘贴）',
    '--output 文件: 指定输出文件名',
    '--batch --yes --passphrase: 脚本化用（注意口令泄露风险）',
    '--delete-key / --delete-secret-key: 删除密钥',
    '--recv-keys KEYID: 从公钥服务器获取'
  ].join('\n');

  ex['gpg'] = [
    'gpg -c backup.tar.gz',
    '# 口令加密，生成 backup.tar.gz.gpg',
    'gpg -d backup.tar.gz.gpg > backup.tar.gz',
    '# 解密还原',
    'gpg --gen-key',
    '# 生成密钥对（按提示选择算法与口令）',
    'gpg --list-keys',
    '# 查看已有公钥',
    'gpg -e -r alice@example.com secret.txt',
    '# 用对方公钥加密',
    'gpg -d secret.txt.gpg',
    '# 解密（需自己有私钥）',
    'gpg --export -a alice@example.com > alice.asc',
    '# 导出公钥便于分发',
    'gpg --import alice.asc',
    '# 导入他人公钥',
    'gpg --clearsign report.txt',
    '# 生成明文签名文件',
    'gpg --verify report.txt.asc',
    '# 验证签名',
    'gpg --batch --yes --passphrase-file pass.txt -c data.tar',
    '# 脚本化加密（口令放文件里，注意权限）',
    'tar -czf - /data | gpg -c > data.tar.gz.gpg',
    '# 边打包边加密（备份常用）'
  ].join('\n');

  add({
    cmd: 'openssl',
    title: '证书、摘要与加解密工具',
    cat: '传输',
    desc: 'openssl 是通用的密码学工具箱：查看证书、生成自签证书、计算摘要、做对称加解密、测试 TLS 握手。运维中最常用的是查证书有效期与 SAN、以及 openssl s_client 验证服务端证书链。注意命令行上的口令会进历史记录。',
    usage: 'openssl {x509|req|s_client|dgst|enc|verify} [选项]',
    tags: ['证书', 'TLS', '摘要', '加密', 'openssl']
  });

  opts['openssl'] = [
    'x509 -in cert.pem -noout -text: 查看证书全文',
    'x509 -in cert.pem -noout -dates: 只看有效期（最常用）',
    'x509 -in cert.pem -noout -subject -issuer: 看主体与签发者',
    'x509 -in cert.pem -noout -ext subjectAltName: 看 SAN 域名列表',
    'req -newkey rsa:2048 -nodes -keyout k.pem -x509 -days 365 -out c.pem: 生成自签证书',
    'req -in csr.pem -noout -text: 查看 CSR 内容',
    's_client -connect host:443 -servername host: 测试 TLS 握手与证书链',
    'dgst -sha256 文件: 计算 SHA-256（等价 sha256sum）',
    'enc -aes-256-cbc -salt -in f -out f.enc: 对称加密',
    'enc -d -aes-256-cbc -in f.enc: 解密',
    'verify -CAfile ca.pem cert.pem: 验证证书链',
    'rand -base64 32: 生成随机口令',
    '注意: 口令用 -pass file: 或交互输入，别直接写在命令行'
  ].join('\n');

  ex['openssl'] = [
    'openssl x509 -in cert.pem -noout -dates',
    '# 检查证书是否快过期',
    'openssl x509 -in cert.pem -noout -text | grep -A1 "Subject Alternative Name"',
    '# 确认证书覆盖哪些域名',
    'echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -dates',
    '# 直接查看线上站点的证书有效期',
    'openssl req -newkey rsa:2048 -nodes -keyout key.pem -x509 -days 365 -out cert.pem',
    '# 生成自签证书（测试环境）',
    'openssl dgst -sha256 file.iso',
    '# 计算摘要',
    'openssl enc -aes-256-cbc -salt -pbkdf2 -in data.tar -out data.tar.enc',
    '# 对称加密（加 -pbkdf2 更安全）',
    'openssl enc -d -aes-256-cbc -pbkdf2 -in data.tar.enc -out data.tar',
    '# 解密',
    'openssl rand -base64 32',
    '# 生成随机密钥',
    'openssl s_client -connect host:443 -showcerts </dev/null 2>/dev/null | grep "s:"',
    '# 查看服务端下发的证书链'
  ].join('\n');

  window.LinuxExt = { items: items, opts: opts, ex: ex };
})();

