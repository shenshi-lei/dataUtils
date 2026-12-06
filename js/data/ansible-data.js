/* ansible.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 挂到 window.AnsibleData，结构为 { CATS, COMMANDS }。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '安装与配置', 'ad-hoc', 'Playbook',
    '变量与事实', '模块', '角色与集合', '条件与循环',
    '模板', 'Vault 加密', '排错', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'ansible --version',
      title: '查看版本与运行环境',
      cat: '安装与配置',
      desc: '输出 Ansible 版本、生效的配置文件路径、模块搜索路径和 Python 解释器。排查版本差异和配置加载顺序时先看这里。',
      usage: 'ansible --version',
      example: 'ansible --version\n# 确认版本、config file 与 python version\n\nansible --version | head -n 3\n# 只看关键行',
      tags: ['version', '版本', '配置文件', 'python']
    },
    {
      cmd: 'ansible.cfg',
      title: '项目级配置文件',
      cat: '安装与配置',
      desc: 'ini 格式的配置文件，按当前目录、家目录、/etc/ansible 的顺序查找，先命中者生效。常用项有 inventory、remote_user、become、forks、host_key_checking。',
      usage: '[defaults] / [privilege_escalation] 段落',
      example: '[defaults]\ninventory = ./inventory.ini\nforks = 20\nbecome = True\n# 写进项目根目录的 ansible.cfg',
      tags: ['cfg', '配置', 'inventory', 'forks', 'become']
    },
    {
      cmd: 'inventory',
      title: '编写主机清单',
      cat: '安装与配置',
      desc: 'inventory 定义受管主机与分组，支持 ini 和 YAML 两种写法。可为主机或组设置 ansible_host、ansible_user、ansible_port 等连接变量。',
      usage: 'inventory.ini 或 inventory.yml',
      example: '# inventory.ini 示例\n[web]\nweb1 ansible_host=10.0.0.11\n[web:vars]\nansible_user=deploy',
      tags: ['inventory', '主机清单', '分组', 'hosts']
    },
    {
      cmd: 'ansible-config init',
      title: '生成配置模板',
      cat: '安装与配置',
      desc: '导出带全部注释的配置模板，便于按需裁剪。--disabled 输出被注释掉的默认项，-t all 包含所有插件配置。',
      usage: 'ansible-config init --disabled [-t all] > ansible.cfg',
      example: 'ansible-config init --disabled > ansible.cfg\n# 生成最小可用模板\n\nansible-config init --disabled -t all > full.cfg\n# 包含全部插件配置',
      tags: ['config', 'init', '模板', 'ansible.cfg']
    },
    {
      cmd: 'ansible-doc',
      title: '查看模块文档',
      cat: '安装与配置',
      desc: '离线查看模块参数与示例。-l 列出全部模块，-s 只输出参数摘要，-t become 查看指定插件类型。',
      usage: 'ansible-doc [-l|-s] <module>',
      example: 'ansible-doc copy          # 查看模块全部参数\nansible-doc -s lineinfile # 只看参数摘要\nansible-doc -l | grep mysql\nansible-doc -t lookup file',
      tags: ['doc', '文档', '模块', '帮助']
    },
    {
      cmd: 'ansible all -m ping',
      title: '批量连通性测试',
      cat: 'ad-hoc',
      desc: '对清单中所有主机执行 ping 模块，验证 SSH 认证与 Python 环境。返回 pong 表示可管理，UNREACHABLE 则是连接层问题。',
      usage: 'ansible <pattern> -m ping [-i inventory]',
      example: 'ansible all -m ping\nansible all -m ping -i inventory.ini\nansible web -m ping\n# 分组名可直接作为 pattern',
      tags: ['ping', '连通性', 'ad-hoc', '测试']
    },
    {
      cmd: 'ansible -i',
      title: '指定主机清单',
      cat: 'ad-hoc',
      desc: '-i 指定 inventory 文件或目录，可重复传入。也支持逗号分隔的临时主机，末尾逗号表示这是主机列表而非文件。',
      usage: 'ansible <pattern> -i <inventory> -m <module>',
      example: 'ansible all -i hosts.ini -m ping\nansible all -i ./inventory -m ping\n# 目录会合并其中所有清单\n\nansible all -i "10.0.0.5," -m ping\n# 逗号结尾表示临时主机',
      tags: ['-i', 'inventory', '清单', 'ad-hoc']
    },
    {
      cmd: 'ansible -u',
      title: '指定远程用户',
      cat: 'ad-hoc',
      desc: '-u 覆盖连接用户，等价于 --user。也可在清单中用 ansible_user 或 ansible.cfg 的 remote_user 统一设置。',
      usage: 'ansible <pattern> -u <user> -m <module>',
      example: 'ansible all -u deploy -m ping   # 以 deploy 连接\nansible all -u root -m setup    # 以 root 采集事实\nansible all --user=ubuntu -m ping',
      tags: ['-u', 'user', '远程用户', 'ssh']
    },
    {
      cmd: 'ansible -b',
      title: '提权执行',
      cat: 'ad-hoc',
      desc: '-b 开启 become，默认用 sudo 提权；--become-user 指定目标用户，--become-method 切换 su、doas 等方式。',
      usage: 'ansible <pattern> -b [--become-user root] -m <module>',
      example: 'ansible all -b -m apt -a "name=nginx state=present"  # sudo 装包\nansible all -b --become-user=root -m command -a "whoami"\nansible all -b --become-method=su -m ping            # 改用 su',
      tags: ['become', '提权', 'sudo', 'root']
    },
    {
      cmd: 'ansible -K',
      title: '交互输入提权密码',
      cat: 'ad-hoc',
      desc: '-K 即 --ask-become-pass，执行时提示输入 sudo 密码。自动化场景应改用 NOPASSWD 或 --become-password-file。',
      usage: 'ansible <pattern> -b -K -m <module>',
      example: 'ansible all -b -K -m command -a "systemctl restart nginx"\n# 提示 BECOME password\n\nansible all -b -K -k -m ping\n# -k 同时询问 SSH 密码',
      tags: ['-K', '密码', 'become', 'sudo']
    },
    {
      cmd: 'ansible all -m shell',
      title: '远程执行 shell 命令',
      cat: 'ad-hoc',
      desc: 'shell 模块通过 /bin/sh 执行，支持管道、重定向和变量展开。command 模块不经过 shell，更安全，能用 command 就不要用 shell。',
      usage: 'ansible <pattern> -m shell -a "<command>"',
      example: 'ansible all -m shell -a "uptime"     # 支持管道与重定向\nansible web -m shell -a "df -h | grep /$"\nansible all -m command -a "systemctl status nginx"  # 无 shell 更安全',
      tags: ['shell', 'command', '命令', 'ad-hoc']
    },
    {
      cmd: 'ansible all -m setup',
      title: '采集主机事实',
      cat: 'ad-hoc',
      desc: '运行 setup 模块获取 facts，包括系统、网络、磁盘、内存等信息。加 filter 只取需要的键，避免输出过大。',
      usage: 'ansible <pattern> -m setup [-a "filter=ansible_*"]',
      example: 'ansible all -m setup -a "filter=ansible_distribution*"  # 只看发行版\nansible all -m setup -a "filter=ansible_memtotal_mb"\nansible web1 -m setup > facts.json  # 导出全部事实',
      tags: ['setup', 'facts', '事实', '采集']
    },
    {
      cmd: 'ansible all -m copy',
      title: '分发文件',
      cat: 'ad-hoc',
      desc: '把本地文件推到远程主机并设置属主与权限。content 可直接写内容，mode 建议用四位八进制字符串。',
      usage: 'ansible <pattern> -m copy -a "src=<local> dest=<remote> mode=0644"',
      example: 'ansible web -m copy -a "src=./nginx.conf dest=/etc/nginx/nginx.conf mode=0644"\nansible all -m copy -a "content=\'hello\' dest=/tmp/h.txt"  # 直接写内容\nansible all -b -m copy -a "src=a.sh dest=/usr/local/bin/a.sh mode=0755"',
      tags: ['copy', '分发', '文件', '权限']
    },
    {
      cmd: 'ansible-playbook',
      title: '运行 Playbook',
      cat: 'Playbook',
      desc: '执行 YAML 格式的 playbook。常用参数包括 -i 指定清单、--check 预演、--diff 显示差异、--limit 限制主机。',
      usage: 'ansible-playbook -i <inventory> <playbook.yml> [options]',
      example: 'ansible-playbook -i inventory.ini site.yml  # 指定清单执行\nansible-playbook site.yml --limit web       # 只对 web 组\nansible-playbook site.yml -e "env=prod" -v  # 传变量并加日志',
      tags: ['playbook', '执行', 'yaml', '运行']
    },
    {
      cmd: 'ansible-playbook --check',
      title: '预演不落地',
      cat: 'Playbook',
      desc: 'check 模式只计算变更不实际执行，用于上线前评估影响。部分模块不支持 check，输出会标注 skipped。',
      usage: 'ansible-playbook --check <playbook.yml>',
      example: 'ansible-playbook site.yml --check\nansible-playbook site.yml --check --diff\n# check 加 diff 可看到预期改动',
      tags: ['check', '预演', 'dry-run', '变更']
    },
    {
      cmd: 'ansible-playbook --diff',
      title: '显示文件差异',
      cat: 'Playbook',
      desc: '对 template、copy、lineinfile 等模块输出修改前后的 diff，便于确认内容变化，常与 --check 搭配。',
      usage: 'ansible-playbook --diff <playbook.yml>',
      example: 'ansible-playbook site.yml --diff\nansible-playbook site.yml --check --diff\n# 预演并展示将发生的文件改动',
      tags: ['diff', '差异', '变更', '对比']
    },
    {
      cmd: 'ansible-playbook --limit',
      title: '限制目标主机',
      cat: 'Playbook',
      desc: '只对匹配的主机或组执行，支持通配与集合运算。也可在开头加 --list-hosts 先确认范围。',
      usage: 'ansible-playbook --limit <pattern> <playbook.yml>',
      example: 'ansible-playbook site.yml --limit web            # 只跑 web 组\nansible-playbook site.yml --limit "web1,web2"    # 指定多台\nansible-playbook site.yml --limit "web:&prod" --list-hosts  # 先确认范围',
      tags: ['limit', '限制', '主机', '范围']
    },
    {
      cmd: 'ansible-playbook --tags',
      title: '只跑指定标签',
      cat: 'Playbook',
      desc: '仅执行带指定 tag 的任务，多个标签用逗号分隔。适合灰度执行配置片段或跳过耗时步骤。',
      usage: 'ansible-playbook --tags <tag1,tag2> <playbook.yml>',
      example: 'ansible-playbook site.yml --tags nginx            # 只跑 nginx 标签\nansible-playbook site.yml --tags "config,deploy"  # 多个标签\nansible-playbook site.yml --tags never --list-tasks',
      tags: ['tags', '标签', '筛选', '灰度']
    },
    {
      cmd: 'ansible-playbook --skip-tags',
      title: '跳过指定标签',
      cat: 'Playbook',
      desc: '排除带指定 tag 的任务。常见做法是给重启类任务打 never 标签，平时不执行，需要时再用 --tags never 显式触发。',
      usage: 'ansible-playbook --skip-tags <tag> <playbook.yml>',
      example: 'ansible-playbook site.yml --skip-tags restart   # 跳过重启类任务\nansible-playbook site.yml --skip-tags "slow,debug"\nansible-playbook site.yml --tags all --skip-tags never',
      tags: ['skip-tags', '跳过', '标签', '排除']
    },
    {
      cmd: 'ansible-playbook -e',
      title: '传入额外变量',
      cat: 'Playbook',
      desc: '-e 即 --extra-vars，优先级最高。支持 key=value、JSON 字符串和 @文件 三种写法，可重复传入。',
      usage: 'ansible-playbook -e "<key>=<value>" <playbook.yml>',
      example: 'ansible-playbook site.yml -e "env=prod version=1.2.0"  # 键值对\nansible-playbook site.yml -e \'{"env":"prod"}\'          # JSON 字符串\nansible-playbook site.yml -e @vars/prod.yml            # 从文件加载',
      tags: ['-e', 'extra-vars', '变量', '参数']
    },
    {
      cmd: 'ansible-playbook -v',
      title: '提升日志详细度',
      cat: 'Playbook',
      desc: '每多一个 v 详细度提升一级：-v 显示返回值，-vv 显示模块参数，-vvv 显示连接细节，-vvvv 含底层 SSH 调试。',
      usage: 'ansible-playbook -v|-vv|-vvv|-vvvv <playbook.yml>',
      example: 'ansible-playbook site.yml -v\nansible-playbook site.yml -vvv\n# 排查 SSH 与模块调用细节\n\nANSIBLE_DEBUG=1 ansible-playbook site.yml',
      tags: ['verbose', '调试', '日志', 'vvv']
    },
    {
      cmd: 'ansible-playbook --syntax-check',
      title: '语法检查',
      cat: 'Playbook',
      desc: '只解析 playbook 语法与变量引用结构，不连接主机。适合提交前或 CI 中作为快速门禁。',
      usage: 'ansible-playbook --syntax-check <playbook.yml>',
      example: 'ansible-playbook --syntax-check site.yml  # 只校验语法\nansible-playbook --syntax-check -i inventory.ini site.yml\nansible-lint site.yml                     # 再查最佳实践',
      tags: ['syntax-check', '语法', '校验', 'CI']
    },
    {
      cmd: 'ansible-playbook --list-tasks',
      title: '列出将要执行的任务',
      cat: 'Playbook',
      desc: '按 play 顺序打印任务名与标签，不执行任何操作。配合 --tags 可确认筛选结果是否符合预期。',
      usage: 'ansible-playbook --list-tasks <playbook.yml>',
      example: 'ansible-playbook site.yml --list-tasks            # 列出全部任务\nansible-playbook site.yml --tags nginx --list-tasks\nansible-playbook site.yml --list-hosts            # 顺带确认主机',
      tags: ['list-tasks', '任务', '预览', '标签']
    },
    {
      cmd: 'ansible-playbook --step',
      title: '逐步确认执行',
      cat: 'Playbook',
      desc: '每个任务执行前询问是否继续，适合首次在生产环境运行。-C 可配合 --check 使用，--start-at-task 从指定任务开始。',
      usage: 'ansible-playbook --step [--start-at-task "<name>"] <playbook.yml>',
      example: 'ansible-playbook site.yml --step          # 每个任务前确认\nansible-playbook site.yml --start-at-task "Deploy app"\nansible-playbook site.yml --step -C       # 配合预演',
      tags: ['step', '单步', '确认', 'start-at-task']
    },
    {
      cmd: 'playbook 基本结构',
      title: 'Playbook 骨架',
      cat: 'Playbook',
      desc: 'playbook 是 play 的列表，每个 play 绑定一组 hosts 并包含 tasks。YAML 缩进必须用空格，冒号后要留空格。',
      usage: '--- 开头，hosts + become + tasks',
      example: '---\n- hosts: web\n  become: true\n  tasks:\n    - apt: { name: nginx, state: present } # 安装 nginx',
      tags: ['playbook', '结构', 'yaml', 'hosts']
    },
    {
      cmd: 'tasks / handlers / pre_tasks / post_tasks',
      title: '任务分段与处理器',
      cat: 'Playbook',
      desc: 'pre_tasks 在 facts 采集前执行，roles 与 tasks 是主体，post_tasks 收尾，handlers 由 notify 触发且默认在 play 结束时统一运行。',
      usage: 'pre_tasks / roles / tasks / post_tasks / handlers',
      example: '# handlers 由 notify 触发，play 末尾执行\nhandlers:\n  - name: restart app\n    systemd: { name: app, state: restarted }',
      tags: ['tasks', 'handlers', 'pre_tasks', 'post_tasks', 'notify']
    },
    {
      cmd: 'gather_facts',
      title: '控制事实采集',
      cat: 'Playbook',
      desc: '默认每个 play 开始时执行 setup 采集 facts，耗时明显。不需要时设 false，再按需调用 setup 模块或缓存 facts。',
      usage: 'gather_facts: false / true',
      example: '- hosts: all\n  gather_facts: false\n  tasks:\n    - setup: # 需要时再采集',
      tags: ['gather_facts', 'facts', 'setup', '性能']
    },
    {
      cmd: 'vars',
      title: 'Play 内定义变量',
      cat: '变量与事实',
      desc: '在 play 中直接声明变量，优先级低于 host_vars、group_vars 和 -e。适合只在本 play 使用的常量。',
      usage: 'vars:\n  key: value',
      example: '- hosts: web\n  vars:\n    app_name: demo\n    app_port: 8080 # 仅本 play 生效',
      tags: ['vars', '变量', 'play', '定义']
    },
    {
      cmd: 'vars_files',
      title: '从文件加载变量',
      cat: '变量与事实',
      desc: '把变量拆到独立 YAML 文件，按顺序加载，后者覆盖前者。路径相对 playbook 所在目录解析。',
      usage: 'vars_files:\n  - vars/common.yml',
      example: '- hosts: all\n  vars_files:\n    - vars/common.yml\n    - "vars/{{ env }}.yml" # 后者覆盖前者',
      tags: ['vars_files', '变量文件', '拆分', 'yaml']
    },
    {
      cmd: 'host_vars / group_vars',
      title: '按主机与组组织变量',
      cat: '变量与事实',
      desc: '在 inventory 同级目录放 group_vars/<组名>.yml 和 host_vars/<主机名>.yml，Ansible 会自动加载。变量优先级高于 play 的 vars。',
      usage: 'group_vars/web.yml / host_vars/web1.yml',
      example: 'inventory/\n  group_vars/all.yml\n  group_vars/web.yml\n  host_vars/web1.yml\n# 与 inventory 同级，自动加载',
      tags: ['group_vars', 'host_vars', '变量', '组织']
    },
    {
      cmd: 'set_fact',
      title: '运行时设置变量',
      cat: '变量与事实',
      desc: '在任务执行过程中定义变量，优先级较高，默认作用于当前主机，可跨后续任务和 play 使用。cacheable 可写入 fact 缓存。',
      usage: 'set_fact:\n  key: value',
      example: '- set_fact:\n    release_dir: "/opt/app/releases/{{ version }}"\n# 之后可直接引用\n- debug: { var: release_dir }',
      tags: ['set_fact', '变量', '运行时', 'facts']
    },
    {
      cmd: 'register',
      title: '保存任务返回值',
      cat: '变量与事实',
      desc: '把任务结果存入变量，后续可用 .stdout、.rc、.changed、.results 等字段判断。配合 when 实现条件控制。',
      usage: 'register: <var_name>',
      example: '- command: systemctl is-active nginx\n  register: nginx_status\n  ignore_errors: true\n# 用返回码判断状态\n- debug: { var: nginx_status.rc }',
      tags: ['register', '返回值', '结果', '条件']
    },
    {
      cmd: 'hostvars / groups',
      title: '访问其他主机与分组',
      cat: '变量与事实',
      desc: 'hostvars 可读取任意主机的变量和 facts，groups 是分组到主机列表的映射。常用于生成配置或拼接集群地址。',
      usage: 'hostvars[<host>][<var>] / groups[<group>]',
      example: '- debug:\n    msg: "{{ groups[\'web\'] }}"  # 组内主机列表\n- debug:\n    var: hostvars[groups[\'db\'][0]].ansible_host  # 读其他主机变量',
      tags: ['hostvars', 'groups', '跨主机', '集群']
    },
    {
      cmd: 'ansible-inventory --list',
      title: '导出清单与变量',
      cat: '变量与事实',
      desc: '以 JSON 展示 inventory 解析后的分组、主机和合并后的变量，是确认 group_vars 是否生效的最快方式。--graph 输出树形结构。',
      usage: 'ansible-inventory -i <inventory> --list|--graph|--host <host>',
      example: 'ansible-inventory -i inventory.ini --list    # JSON 全量\nansible-inventory -i inventory.ini --graph   # 树形分组\nansible-inventory -i inventory.ini --host web1\nansible-inventory --list -e @secrets.yml     # 含加密变量',
      tags: ['inventory', 'json', 'graph', '变量', '调试']
    },
    {
      cmd: 'copy',
      title: 'copy 模块',
      cat: '模块',
      desc: '复制本地文件或 content 内容到远端，支持 owner、group、mode、backup。src 以斜杠结尾表示复制目录内容。',
      usage: 'copy:\n  src: <local>\n  dest: <remote>\n  mode: "0644"',
      example: '- name: Deploy config\n  copy:\n    src: files/app.conf\n    dest: /etc/app/app.conf\n    mode: "0644" # 建议显式给权限',
      tags: ['copy', '模块', '文件', '权限']
    },
    {
      cmd: 'file',
      title: 'file 模块',
      cat: '模块',
      desc: '管理文件、目录和符号链接的状态与属性，state 支持 directory、touch、absent、link。创建目录时用 recurse 可修权限。',
      usage: 'file:\n  path: <path>\n  state: directory|touch|absent|link',
      example: '- file:\n    path: /opt/app/logs\n    state: directory\n    owner: app\n    mode: "0755" # state 还支持 absent/link',
      tags: ['file', '模块', '目录', '权限', '软链']
    },
    {
      cmd: 'lineinfile',
      title: '按行修改文件',
      cat: '模块',
      desc: '确保某行存在、替换匹配行或删除行。regexp 定位，line 写入内容，backrefs 可保留正则分组；改动大时优先用 template。',
      usage: 'lineinfile:\n  path: <file>\n  regexp: <pattern>\n  line: <content>',
      example: '- lineinfile:\n    path: /etc/ssh/sshd_config\n    regexp: "^#?PermitRootLogin"\n    line: "PermitRootLogin no" # 幂等替换\n  notify: restart sshd',
      tags: ['lineinfile', '模块', '行', '正则', '配置']
    },
    {
      cmd: 'blockinfile',
      title: '管理文件块',
      cat: '模块',
      desc: '在文件中维护一段带标记的内容块，重复执行保持幂等。marker 可自定义，insertafter 与 insertbefore 控制插入位置。',
      usage: 'blockinfile:\n  path: <file>\n  block: |\n    ...',
      example: '# 维护一段带标记的块\n- blockinfile:\n    path: /etc/hosts\n    block: "10.0.0.11 web1 # 10.0.0.12 web2"\n    marker: "# {mark} ANSIBLE MANAGED"',
      tags: ['blockinfile', '模块', '块', '幂等', 'hosts']
    },
    {
      cmd: 'apt',
      title: 'apt 模块（Debian 系）',
      cat: '模块',
      desc: '管理 Debian/Ubuntu 软件包，支持指定版本、state=latest、autoremove 和 update_cache。安装前先刷新缓存更可靠。',
      usage: 'apt:\n  name: <pkg>\n  state: present|latest|absent',
      example: '- apt:\n    name: nginx\n    state: present\n    update_cache: true # 先刷新索引\n  become: true',
      tags: ['apt', '模块', 'debian', 'ubuntu', '安装']
    },
    {
      cmd: 'yum / dnf',
      title: 'yum 与 dnf 模块（RHEL 系）',
      cat: '模块',
      desc: '在 RHEL/CentOS/Rocky 上管理软件包，dnf 模块适用于新版系统。支持 enablerepo、disablerepo、state=latest。',
      usage: 'yum|dnf:\n  name: <pkg>\n  state: present',
      example: '- dnf:\n    name: [git, nginx, jq]\n    state: present # 也支持 latest\n# RHEL/CentOS 用 dnf，旧系统用 yum\n- yum: { name: "*", state: latest }',
      tags: ['yum', 'dnf', '模块', 'rhel', 'centos']
    },
    {
      cmd: 'systemd',
      title: 'systemd 模块',
      cat: '模块',
      desc: '管理 systemd 单元的启停、开机自启与重载。daemon_reload 在单元文件变更后必须执行，否则新配置不生效。',
      usage: 'systemd:\n  name: <unit>\n  state: started|stopped|restarted\n  enabled: true',
      example: '- systemd:\n    name: app\n    state: started\n    enabled: true\n    daemon_reload: true # 单元变更后必须重载',
      tags: ['systemd', '模块', '服务', '开机自启']
    },
    {
      cmd: 'user',
      title: 'user 模块',
      cat: '模块',
      desc: '创建、修改、删除用户，可设置 shell、home、groups、append 和密码哈希。删除时 remove=true 会连带清理家目录。',
      usage: 'user:\n  name: <user>\n  state: present\n  groups: <g1,g2>\n  append: true',
      example: '- user:\n    name: deploy\n    shell: /bin/bash\n    groups: [wheel, docker]\n    append: true # 追加而非覆盖组',
      tags: ['user', '模块', '用户', '权限']
    },
    {
      cmd: 'command / shell',
      title: 'command 与 shell 模块',
      cat: '模块',
      desc: 'command 直接执行程序不经过 shell，参数用 argv 或字符串；shell 支持管道与重定向。两者都不幂等，需配合 creates、removes 或 changed_when。',
      usage: 'command|shell: <cmd> [creates=<path>]',
      example: '- command: /opt/app/migrate.sh\n  args: { chdir: /opt/app, creates: /opt/app/.migrated }\n# creates 存在则跳过，实现幂等\n- shell: find /var/log -name "*.log" | wc -l',
      tags: ['command', 'shell', '模块', '幂等', 'creates']
    },
    {
      cmd: 'get_url',
      title: 'get_url 模块',
      cat: '模块',
      desc: '从 HTTP/FTP 下载文件到目标主机，支持校验和、超时与认证。大文件可加 checksum 保证完整性并实现幂等。',
      usage: 'get_url:\n  url: <url>\n  dest: <path>\n  checksum: "sha256:<hash>"',
      example: '- get_url:\n    url: https://example.com/app-1.2.0.tar.gz\n    dest: /tmp/app.tar.gz\n    checksum: "sha256:abc123..."\n    mode: "0644" # 校验和保证幂等',
      tags: ['get_url', '模块', '下载', '校验']
    },
    {
      cmd: 'roles 目录结构',
      title: 'Role 目录约定',
      cat: '角色与集合',
      desc: '标准 role 包含 tasks、handlers、defaults、vars、templates、files、meta 等子目录，Ansible 会自动按约定加载。defaults 优先级最低，适合放可覆盖的默认值。',
      usage: 'roles/<name>/{tasks,handlers,defaults,vars,templates,files,meta}',
      example: 'roles/nginx/\n  defaults/main.yml\n  tasks/main.yml\n  handlers/main.yml\n  templates/nginx.conf.j2 # 约定目录自动加载',
      tags: ['role', '目录', '结构', 'defaults', 'tasks']
    },
    {
      cmd: 'roles:',
      title: '在 Play 中引用角色',
      cat: '角色与集合',
      desc: '用 roles 列表引入角色，可传变量、打标签或附加 when。角色内的 tasks/main.yml 会被依次执行，handler 同样生效。',
      usage: 'roles:\n  - role: <name>\n    vars: {...}',
      example: '- hosts: web\n  roles:\n    - common\n    - role: nginx\n      vars: { nginx_port: 8080 } # 覆盖默认值',
      tags: ['roles', '引用', 'playbook', '变量']
    },
    {
      cmd: 'ansible-galaxy init',
      title: '创建角色骨架',
      cat: '角色与集合',
      desc: '按标准目录结构生成新 role，--init-path 指定输出目录，--offline 不访问 Galaxy。生成后可直接填写 tasks 与 defaults。',
      usage: 'ansible-galaxy init <role_name> [--init-path roles]',
      example: 'ansible-galaxy init nginx --init-path roles  # 生成标准骨架\nansible-galaxy init myrole --offline         # 不访问 Galaxy\nls roles/nginx                               # 查看生成目录',
      tags: ['galaxy', 'init', 'role', '骨架']
    },
    {
      cmd: 'ansible-galaxy install',
      title: '安装角色',
      cat: '角色与集合',
      desc: '从 Galaxy 或 Git 安装 role，-p 指定安装目录，-r 按 requirements.yml 批量安装，--force 覆盖已有版本。',
      usage: 'ansible-galaxy install <role> [-p roles] [-r requirements.yml]',
      example: 'ansible-galaxy install geerlingguy.nginx  # 装单个角色\nansible-galaxy install -r requirements.yml -p roles\nansible-galaxy install git+https://github.com/u/r.git,main --force\nansible-galaxy list                       # 查看已装角色',
      tags: ['galaxy', 'install', '角色', '依赖']
    },
    {
      cmd: 'ansible-galaxy collection install',
      title: '安装集合',
      cat: '角色与集合',
      desc: '集合是模块、插件与角色的打包单位，命名格式为 namespace.collection。可指定版本或用 -r 按文件安装。',
      usage: 'ansible-galaxy collection install <ns.col>[:<ver>]',
      example: 'ansible-galaxy collection install community.general\nansible-galaxy collection install ansible.posix:1.5.4  # 指定版本\nansible-galaxy collection install -r requirements.yml -p ./collections\nansible-galaxy collection list                         # 列出已装集合',
      tags: ['collection', 'galaxy', '集合', '安装']
    },
    {
      cmd: 'requirements.yml',
      title: '声明角色与集合依赖',
      cat: '角色与集合',
      desc: '把依赖写进 requirements.yml，一条命令完成环境准备。roles 与 collections 可写在同一文件，也可分开维护。',
      usage: 'ansible-galaxy install -r requirements.yml',
      example: 'roles:\n  - name: geerlingguy.nginx\n    version: 3.1.4\ncollections:\n  - community.general # 可带版本范围',
      tags: ['requirements', '依赖', 'galaxy', '版本']
    },
    {
      cmd: 'when',
      title: '条件判断',
      cat: '条件与循环',
      desc: 'when 决定任务是否执行，表达式不加 {{ }}。多个条件写成列表表示与关系，可用 and、or、not 组合。',
      usage: 'when: <expression>',
      example: '- apt: { name: nginx }\n  when: ansible_facts.os_family == "Debian"\n# 多条件为与关系\n- systemd: { name: app, state: restarted }\n  when: config.changed and env == "prod"',
      tags: ['when', '条件', '判断', 'facts']
    },
    {
      cmd: 'loop',
      title: '循环执行',
      cat: '条件与循环',
      desc: 'loop 是推荐的循环写法，item 为当前元素。循环内可用 loop_var 改名避免嵌套冲突，loop_control 可控制标签输出。',
      usage: 'loop: "{{ <list> }}"',
      example: '- user: { name: "{{ item.name }}", groups: "{{ item.groups }}" }\n  loop:\n    - { name: alice, groups: wheel }\n    - { name: bob, groups: docker } # loop_var 可改名',
      tags: ['loop', '循环', 'item', '列表']
    },
    {
      cmd: 'with_items',
      title: '旧式循环写法',
      cat: '条件与循环',
      desc: 'with_items 是 loop 的前身，会扁平化一层列表。新代码建议用 loop，旧 playbook 中仍很常见。',
      usage: 'with_items:\n  - <item1>\n  - <item2>',
      example: '- yum: { name: "{{ item }}" }\n  with_items: [git, nginx, jq] # 旧式循环，会扁平化列表',
      tags: ['with_items', '循环', '旧写法', '兼容']
    },
    {
      cmd: 'until / retries / delay',
      title: '重试直到成功',
      cat: '条件与循环',
      desc: 'until 为真时停止重试，默认重试 3 次、间隔 5 秒。适合等待服务启动或接口就绪，需配合 register 使用。',
      usage: 'until: <condition>\nretries: <n>\ndelay: <seconds>',
      example: '- uri: { url: "http://127.0.0.1:8080/health" }\n  register: health\n  until: health.status == 200 # 成功即停止\n  retries: 30\n  delay: 2',
      tags: ['until', 'retries', 'delay', '重试', '等待']
    },
    {
      cmd: 'notify',
      title: '触发 handler',
      cat: '条件与循环',
      desc: '任务状态为 changed 时通知同名 handler，同一 handler 在一次 play 中最多执行一次，默认在 play 末尾统一运行。',
      usage: 'notify: <handler_name>',
      example: '- template: { src: nginx.conf.j2, dest: /etc/nginx/nginx.conf }\n  notify: reload nginx\n# handlers 中同名任务在 play 末尾执行\n- meta: flush_handlers',
      tags: ['notify', 'handler', '触发', '重启']
    },
    {
      cmd: 'block / rescue / always',
      title: '错误处理块',
      cat: '条件与循环',
      desc: 'block 内任务失败时进入 rescue，always 无论成败都会执行。用于事务式操作、回滚或保证清理逻辑执行。',
      usage: 'block:\n  - ...\nrescue:\n  - ...\nalways:\n  - ...',
      example: '- block:\n    - copy: { src: app.tar.gz, dest: /opt/app/ }\n  rescue:\n    - command: /opt/app/rollback.sh # 失败回滚\n  always: [{ file: { path: /tmp/app.tgz, state: absent } }]',
      tags: ['block', 'rescue', 'always', '回滚', '错误']
    },
    {
      cmd: 'include_tasks',
      title: '动态包含任务',
      cat: '条件与循环',
      desc: '运行时才加载任务文件，可配合 when、loop 和变量动态决定路径。每次执行都会重新解析，适合条件分支。',
      usage: 'include_tasks: <file.yml>',
      example: '- include_tasks: "{{ ansible_facts.os_family }}.yml"\n# 运行时才加载，可配合 when/loop\n- include_tasks: user_setup.yml\n  loop: "{{ users }}"',
      tags: ['include_tasks', '包含', '动态', '任务文件']
    },
    {
      cmd: 'import_tasks',
      title: '静态导入任务',
      cat: '条件与循环',
      desc: '在解析阶段静态导入，标签和 when 会传递到被导入的每个任务。与 include_tasks 不同，路径不能依赖运行时变量。',
      usage: 'import_tasks: <file.yml>',
      example: '- import_tasks: common.yml\n  tags: [common] # 标签会传给每个任务\n- import_tasks: handlers.yml\n  when: install_handlers | default(true)',
      tags: ['import_tasks', '静态', '导入', '标签']
    },
    {
      cmd: 'template',
      title: 'template 模块',
      cat: '模板',
      desc: '用 Jinja2 渲染模板并推送到远端，支持变量、过滤器与条件。模板文件放在 templates 目录，以 .j2 结尾是常见约定。',
      usage: 'template:\n  src: <file.j2>\n  dest: <path>\n  mode: "0644"',
      example: '- template:\n    src: nginx.conf.j2\n    dest: /etc/nginx/nginx.conf\n    mode: "0644" # 模板放 templates/\n  notify: reload nginx',
      tags: ['template', '模块', 'jinja2', '渲染']
    },
    {
      cmd: 'Jinja2 变量与过滤器',
      title: '模板中的表达式',
      cat: '模板',
      desc: '{{ }} 输出表达式，{% %} 写控制结构。常用过滤器有 default、upper、join、map、to_json、b64encode，未定义变量务必给 default。',
      usage: '{{ var | default("x") }} / {% for x in list %}',
      example: 'server_name {{ server_name | default("localhost") }};\nlisten {{ app_port }}; # default 防未定义\n{{ users | map(attribute="name") | join(",") }}',
      tags: ['jinja2', '过滤器', '模板', '表达式']
    },
    {
      cmd: 'template validate',
      title: '模板渲染后校验',
      cat: '模板',
      desc: '先渲染到临时文件并执行校验命令，通过后才替换目标文件，可避免写入错误配置导致服务起不来。%s 代表临时文件路径。',
      usage: 'template:\n  validate: "<cmd> %s"',
      example: '- template:\n    src: nginx.conf.j2\n    dest: /etc/nginx/nginx.conf\n    validate: "nginx -t -c %s" # 渲染后先校验\n  notify: reload nginx',
      tags: ['validate', '模板', '校验', '安全']
    },
    {
      cmd: 'ansible-vault create',
      title: '创建加密文件',
      cat: 'Vault 加密',
      desc: '生成一个 Vault 加密的 YAML 文件并打开编辑器。保存后内容整体加密，可直接被 vars_files 引用。',
      usage: 'ansible-vault create <file.yml>',
      example: 'ansible-vault create group_vars/all/vault.yml\n# 输入 Vault 密码后编辑\n\nansible-vault view group_vars/all/vault.yml\n# 查看但不修改',
      tags: ['vault', 'create', '加密', '密码']
    },
    {
      cmd: 'ansible-vault edit',
      title: '编辑加密文件',
      cat: 'Vault 加密',
      desc: '解密到临时文件供编辑，保存后重新加密，原文不会落盘。适合维护密钥与密码变量。',
      usage: 'ansible-vault edit <file.yml> [--vault-password-file <pwfile>]',
      example: 'ansible-vault edit group_vars/all/vault.yml  # 编辑后自动重新加密\nansible-vault edit secrets.yml --vault-password-file .vault_pass',
      tags: ['vault', 'edit', '编辑', '加密']
    },
    {
      cmd: 'ansible-vault encrypt',
      title: '加密已有文件',
      cat: 'Vault 加密',
      desc: '把明文文件转为 Vault 格式，可一次处理多个文件。--output 另存结果，避免直接覆盖原文件。',
      usage: 'ansible-vault encrypt <file> [--output <out>]',
      example: 'ansible-vault encrypt secrets.yml        # 就地加密\nansible-vault encrypt a.yml b.yml        # 批量加密\nansible-vault encrypt secrets.yml --output secrets.enc.yml  # 另存',
      tags: ['vault', 'encrypt', '加密', '文件']
    },
    {
      cmd: 'ansible-vault decrypt',
      title: '解密文件',
      cat: 'Vault 加密',
      desc: '把加密文件还原为明文，注意明文会落盘。仅用于临时导出，处理完应重新加密或删除。',
      usage: 'ansible-vault decrypt <file> [--output <out>]',
      example: 'ansible-vault decrypt secrets.yml        # 还原为明文\nansible-vault decrypt secrets.yml --output /tmp/secrets.yml\nrm -f /tmp/secrets.yml                   # 用完删除明文',
      tags: ['vault', 'decrypt', '解密', '明文']
    },
    {
      cmd: 'ansible-vault rekey',
      title: '更换 Vault 密码',
      cat: 'Vault 加密',
      desc: '用旧密码解密并用新密码重新加密，可批量处理多个文件。适合人员变动后轮换密钥。',
      usage: 'ansible-vault rekey <file...> [--new-vault-password-file <f>]',
      example: 'ansible-vault rekey group_vars/all/vault.yml\nansible-vault rekey secrets.yml --new-vault-password-file .new_pass\n# 会先要求输入旧密码',
      tags: ['vault', 'rekey', '轮换', '密码']
    },
    {
      cmd: '--ask-vault-pass',
      title: '交互输入 Vault 密码',
      cat: 'Vault 加密',
      desc: '执行 playbook 时提示输入 Vault 密码。也可用 ANSIBLE_ASK_VAULT_PASS 环境变量开启，不适合无人值守场景。',
      usage: 'ansible-playbook --ask-vault-pass <playbook.yml>',
      example: 'ansible-playbook site.yml --ask-vault-pass  # 执行时提示密码\nansible-vault view secrets.yml --ask-vault-pass\nansible-playbook site.yml -J                # -J 为简写',
      tags: ['ask-vault-pass', 'vault', '密码', '交互']
    },
    {
      cmd: '--vault-password-file',
      title: '使用密码文件',
      cat: 'Vault 加密',
      desc: '从文件读取 Vault 密码，便于 CI 与脚本化执行。文件权限应为 600，且不要提交到仓库；也可指向返回密码的可执行脚本。',
      usage: 'ansible-playbook --vault-password-file <file> <playbook.yml>',
      example: 'chmod 600 .vault_pass\nansible-playbook site.yml --vault-password-file .vault_pass\nansible-vault edit secrets.yml --vault-password-file .vault_pass\n# 也可用 ANSIBLE_VAULT_PASSWORD_FILE 环境变量',
      tags: ['vault-password-file', 'vault', '自动化', 'CI']
    },
    {
      cmd: 'UNREACHABLE 连接失败',
      title: '排查主机不可达',
      cat: '排错',
      desc: '常见原因是 SSH 端口、用户、密钥或防火墙问题。先用 ssh 手工验证，再用 -vvv 看实际连接参数，最后检查 ansible_host 是否正确。',
      usage: 'ansible <host> -m ping -vvv',
      example: 'ansible web1 -m ping -vvv                 # 看实际连接参数\nssh -i ~/.ssh/id_rsa deploy@10.0.0.11     # 先手工验证\nansible web1 -m ping -e ansible_port=2222 # 换端口再试\nansible-inventory --host web1             # 确认清单变量',
      tags: ['unreachable', 'ssh', '连接', '排错']
    },
    {
      cmd: 'become 权限失败',
      title: '排查提权问题',
      cat: '排错',
      desc: '报 Missing sudo password 说明需要 -K 或配置 NOPASSWD；报 Sorry, user is not allowed 是 sudoers 限制。先用 -b -m command -a whoami 验证。',
      usage: 'ansible <host> -b -m command -a "whoami" -vvv',
      example: 'ansible web1 -b -K -m command -a "whoami"\nansible web1 -b --become-method=su -m command -a "id"\n# 检查 /etc/sudoers.d/deploy 是否配置 NOPASSWD',
      tags: ['become', 'sudo', '权限', '排错']
    },
    {
      cmd: 'debug 输出变量',
      title: '打印变量与消息',
      cat: '排错',
      desc: 'debug 模块用于输出变量或消息，var 打印原始结构，msg 支持模板插值。加 verbosity: 2 可只在 -vv 时显示，避免刷屏。',
      usage: 'debug:\n  var: <var> | msg: <text>',
      example: '- debug:\n    var: ansible_facts.default_ipv4.address  # 打印变量原值\n- debug:\n    msg: "deploy to {{ env }}"               # 模板插值\n    verbosity: 2                             # 仅 -vv 时显示',
      tags: ['debug', '变量', '输出', '调试']
    },
    {
      cmd: 'ANSIBLE_LOG_PATH',
      title: '开启执行日志',
      cat: '排错',
      desc: '设置日志文件路径后，Ansible 会把执行过程写入文件，便于事后审计与定位。也可在 ansible.cfg 的 [defaults] 中配置 log_path。',
      usage: 'export ANSIBLE_LOG_PATH=/var/log/ansible.log',
      example: 'export ANSIBLE_LOG_PATH=/tmp/ansible.log\nansible-playbook site.yml\n\ntail -f /tmp/ansible.log\n# 实时观察执行记录',
      tags: ['log', '日志', '审计', 'ANSIBLE_LOG_PATH']
    },
    {
      cmd: 'ansible-config dump',
      title: '查看生效配置',
      cat: '排错',
      desc: '打印当前所有配置项及其来源，--only-changed 只显示被覆盖的项。确认 ansible.cfg 是否被正确加载时非常有用。',
      usage: 'ansible-config dump [--only-changed]',
      example: 'ansible-config dump --only-changed       # 只看被覆盖项\nansible-config dump | grep -i inventory  # 确认清单来源\nansible-config list                      # 全部可配置项\nansible-config view                      # 查看当前 cfg 内容',
      tags: ['config', 'dump', '配置', '排错', '来源']
    },
    {
      cmd: 'ansible-lint',
      title: '静态检查 Playbook',
      cat: '排错',
      desc: '按最佳实践检查 playbook，能发现命令未加 changed_when、权限过宽、命名不规范等问题。可接入 CI 作为质量门禁。',
      usage: 'ansible-lint <playbook.yml|role>',
      example: 'ansible-lint site.yml                     # 检查单个 playbook\nansible-lint roles/nginx                  # 检查角色\nansible-lint -x yaml site.yml             # 跳过 yaml 规则\nansible-lint --profile production site.yml',
      tags: ['lint', '检查', '规范', 'CI']
    },
    {
      cmd: 'serial',
      title: '分批滚动执行',
      cat: '常用片段',
      desc: 'serial 控制每批主机数量，可写数字、百分比或列表实现金丝雀发布。批与批之间会完整执行一次 play。',
      usage: 'serial: <n|"30%">',
      example: '- hosts: web\n  serial: 1 # 一次一台，滚动重启\n  max_fail_percentage: 0\n  tasks:\n    - systemd: { name: app, state: restarted }',
      tags: ['serial', '滚动', '分批', '金丝雀']
    },
    {
      cmd: 'strategy',
      title: '选择执行策略',
      cat: '常用片段',
      desc: '默认 linear 按任务在所有主机上推进，free 让主机各自跑完整个 play，host_pinned 固定主机并发。free 适合长短任务混合的场景。',
      usage: 'strategy: linear|free|host_pinned',
      example: '- hosts: all\n  strategy: free # 各主机独立跑完整个 play\n  tasks:\n    - command: /opt/slow.sh',
      tags: ['strategy', 'free', '并发', '执行']
    },
    {
      cmd: 'delegate_to',
      title: '委派任务到其他主机',
      cat: '常用片段',
      desc: '把任务放到另一台主机执行，常用于在负载均衡器上摘除节点、在跳板机上操作 API。delegate_facts 可把结果写回原主机。',
      usage: 'delegate_to: <host>',
      example: '- uri: { url: "http://lb/api/down?host={{ inventory_hostname }}" }\n  delegate_to: lb1 # 在 LB 上执行摘除\n- command: /opt/backup.sh\n  delegate_to: "{{ groups[\'db\'][0] }}"',
      tags: ['delegate_to', '委派', '负载均衡', '跳板']
    },
    {
      cmd: 'run_once',
      title: '只在一台主机执行',
      cat: '常用片段',
      desc: '任务只在一个主机上执行一次，结果可通过 hostvars 共享。常配合 delegate_to 用于数据库迁移或集群初始化。',
      usage: 'run_once: true',
      example: '- command: /opt/app/migrate.sh\n  run_once: true # 只在一个主机执行\n  delegate_to: "{{ groups[\'app\'][0] }}"\n- debug: { var: hostvars[groups[\'app\'][0]].rc }',
      tags: ['run_once', '一次', '迁移', '集群']
    },
    {
      cmd: 'meta',
      title: 'meta 任务',
      cat: '常用片段',
      desc: '控制 play 流程：flush_handlers 立即执行已通知的 handler，end_play 提前结束当前 play，refresh_inventory 重新加载清单。',
      usage: 'meta: flush_handlers|end_play|refresh_inventory',
      example: '- template: { src: app.conf.j2, dest: /etc/app.conf }\n  notify: restart app\n- meta: flush_handlers # 立即触发 handler\n- uri: { url: "http://127.0.0.1:8080/health" }',
      tags: ['meta', 'flush_handlers', 'end_play', '流程']
    },
    {
      cmd: 'assert',
      title: '断言校验',
      cat: '常用片段',
      desc: '校验条件是否满足，失败时终止当前主机并输出 fail_msg。适合在改动前检查变量、磁盘空间或前置状态。',
      usage: 'assert:\n  that:\n    - <condition>\n  fail_msg: <text>',
      example: '- assert:\n    that:\n      - version is defined\n      - ansible_facts.memtotal_mb > 1024\n    fail_msg: "version 未定义或内存不足" # 前置校验',
      tags: ['assert', '断言', '校验', '前置']
    },
    {
      cmd: 'fail',
      title: '主动失败',
      cat: '常用片段',
      desc: '在满足条件时让任务失败并给出提示，常放在 block 开头做防御式判断，或在不支持的环境上快速终止。',
      usage: 'fail:\n  msg: <text>\nwhen: <condition>',
      example: '- name: Refuse unsupported OS\n  fail:\n    msg: "仅支持 Debian 与 RedHat 系"\n  when: ansible_facts.os_family not in [\'Debian\', \'RedHat\']',
      tags: ['fail', '失败', '终止', '防御']
    },
    {
      cmd: 'environment',
      title: '为任务设置环境变量',
      cat: '常用片段',
      desc: '为命令或模块注入环境变量，可作用于 play、block 或单个任务。常用于代理、PATH 和语言运行时变量。',
      usage: 'environment:\n  KEY: value',
      example: '- command: pip install -r requirements.txt\n  environment:\n    HTTP_PROXY: http://proxy:3128\n    PATH: "/opt/venv/bin:{{ ansible_env.PATH }}" # 注入环境变量',
      tags: ['environment', '环境变量', '代理', 'PATH']
    }
  ];

  window.AnsibleData = { CATS: CATS, COMMANDS: COMMANDS };
})();