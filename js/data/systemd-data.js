/* systemd.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 systemd.js 之前载入，挂到 window.SystemdData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '服务管理', '单元文件', '定时器', '日志查询',
    '开机与目标', '资源限制', '调试排查', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'systemctl start',
      title: '启动服务',
      cat: '服务管理',
      desc: '立即启动指定单元，不改变开机自启状态。启动失败时用 status 和 journalctl 查看原因。',
      usage: 'systemctl start <单元>',
      example: 'systemctl start nginx\nsystemctl start app.service\nsystemctl start backup.timer\n\nsystemctl status nginx',
      tags: ['start', '启动', '服务', 'unit']
    },
    {
      cmd: 'systemctl stop',
      title: '停止服务',
      cat: '服务管理',
      desc: '停止正在运行的单元，不会取消 enable。停止后仍可手动 start。',
      usage: 'systemctl stop <单元>',
      example: 'systemctl stop nginx\nsystemctl stop app.service\nsystemctl is-active nginx',
      tags: ['stop', '停止', '服务', 'unit']
    },
    {
      cmd: 'systemctl restart',
      title: '重启服务',
      cat: '服务管理',
      desc: '先停止再启动，会中断现有连接。改了 ExecStart 或需要完全重新加载时使用。',
      usage: 'systemctl restart <单元>',
      example: 'systemctl restart nginx\nsystemctl restart app.service\n\n# 重启并查看状态\nsystemctl restart app && systemctl status app --no-pager',
      tags: ['restart', '重启', '服务', '中断']
    },
    {
      cmd: 'systemctl reload',
      title: '重载配置',
      cat: '服务管理',
      desc: '让服务重新读取配置而不中断进程，依赖单元文件中的 ExecReload。未定义时会失败。',
      usage: 'systemctl reload <单元>',
      example: 'systemctl reload nginx\nsystemctl reload app.service\n\n# 没有 ExecReload 时退回 restart\nsystemctl try-reload-or-restart app',
      tags: ['reload', '重载', '配置', 'ExecReload']
    },
    {
      cmd: 'systemctl status',
      title: '查看服务状态',
      cat: '服务管理',
      desc: '显示单元是否运行、主 PID、最近日志和退出码。加 --no-pager 便于脚本或复制输出。',
      usage: 'systemctl status <单元>',
      example: 'systemctl status nginx\nsystemctl status app.service --no-pager\nsystemctl status app -l\n# -l 不截断长行',
      tags: ['status', '状态', 'PID', '排查']
    },
    {
      cmd: 'systemctl enable',
      title: '设置开机自启',
      cat: '服务管理',
      desc: '根据 [Install] 段创建启动链接；--now 表示同时立即启动。',
      usage: 'systemctl enable [--now] <单元>',
      example: 'systemctl enable nginx\nsystemctl enable --now app.service\nsystemctl enable --now backup.timer\nsystemctl is-enabled nginx',
      tags: ['enable', '开机自启', 'now', 'Install']
    },
    {
      cmd: 'systemctl disable',
      title: '取消开机自启',
      cat: '服务管理',
      desc: '删除启动链接，不影响当前运行状态。需要立即停止时再加 --now。',
      usage: 'systemctl disable [--now] <单元>',
      example: 'systemctl disable nginx\nsystemctl disable --now app.service\nsystemctl is-enabled app.service',
      tags: ['disable', '取消自启', 'now', '链接']
    },
    {
      cmd: 'systemctl mask',
      title: '屏蔽单元',
      cat: '服务管理',
      desc: '把单元链接到 /dev/null，使其无法被启动，连依赖也无法拉起。比 disable 更彻底。',
      usage: 'systemctl mask <单元>',
      example: 'systemctl mask bluetooth.service\nsystemctl mask --now app.service\nsystemctl is-enabled app.service\n# masked',
      tags: ['mask', '屏蔽', '禁用', 'dev/null']
    },
    {
      cmd: 'systemctl unmask',
      title: '解除屏蔽',
      cat: '服务管理',
      desc: '移除 mask 链接，恢复单元可启动状态；解除后通常还需要 enable 才能开机自启。',
      usage: 'systemctl unmask <单元>',
      example: 'systemctl unmask bluetooth.service\nsystemctl unmask app.service\nsystemctl enable --now app.service',
      tags: ['unmask', '解除', '屏蔽', '恢复']
    },
    {
      cmd: 'systemctl is-active',
      title: '判断是否运行',
      cat: '服务管理',
      desc: '输出 active、inactive、failed 等状态，适合脚本判断；只返回状态文本，不返回完整详情。',
      usage: 'systemctl is-active <单元>',
      example: 'systemctl is-active nginx\nsystemctl is-active app.service\nsystemctl is-failed app.service\nsystemctl is-enabled nginx',
      tags: ['is-active', '判断', '脚本', '状态']
    },
    {
      cmd: 'systemctl list-units',
      title: '列出已加载单元',
      cat: '服务管理',
      desc: '查看当前内存中的单元及状态，默认只显示运行中的服务；--all 显示全部。',
      usage: 'systemctl list-units [--all] [--type=service]',
      example: 'systemctl list-units\nsystemctl list-units --type=service\nsystemctl list-units --all --state=failed\nsystemctl list-units --type=timer',
      tags: ['list-units', '单元', '列表', '状态']
    },
    {
      cmd: 'systemctl list-unit-files',
      title: '列出单元文件',
      cat: '服务管理',
      desc: '查看已安装的单元文件及 enable 状态，包括 disabled、enabled、masked、static。',
      usage: 'systemctl list-unit-files [--type=service]',
      example: 'systemctl list-unit-files\nsystemctl list-unit-files --type=service\nsystemctl list-unit-files | grep nginx\nsystemctl list-unit-files --state=enabled',
      tags: ['list-unit-files', '单元文件', 'enabled', 'masked']
    },
    {
      cmd: 'systemctl daemon-reload',
      title: '重载单元配置',
      cat: '服务管理',
      desc: '修改或新增 .service 文件后必须执行，让 systemd 重新读取单元定义；不会重启服务。',
      usage: 'systemctl daemon-reload',
      example: 'systemctl daemon-reload\nsystemctl restart app.service\n\n# 修改单元后常见流程\nsystemctl edit app.service\nsystemctl daemon-reload\nsystemctl restart app',
      tags: ['daemon-reload', '重载', '单元', '修改']
    },
    {
      cmd: 'systemctl cat',
      title: '查看单元文件内容',
      cat: '服务管理',
      desc: '显示单元及其 drop-in 覆盖文件的完整内容，排查配置被谁覆盖时非常有用。',
      usage: 'systemctl cat <单元>',
      example: 'systemctl cat nginx\nsystemctl cat app.service\nsystemctl cat app.service | grep ExecStart',
      tags: ['cat', '查看', 'drop-in', '配置']
    },
    {
      cmd: 'systemctl edit',
      title: '编辑单元覆盖',
      cat: '服务管理',
      desc: '创建 drop-in 覆盖文件，避免直接修改发行版自带单元。保存后需 daemon-reload。',
      usage: 'systemctl edit <单元>',
      example: 'systemctl edit app.service\nsystemctl edit --full app.service\n\n# 覆盖内容写入\n# /etc/systemd/system/app.service.d/override.conf\nsystemctl daemon-reload',
      tags: ['edit', '覆盖', 'drop-in', 'override']
    },
    {
      cmd: 'systemctl reset-failed',
      title: '清除失败状态',
      cat: '服务管理',
      desc: '重置单元的 failed 计数和状态，达到启动频率限制后需要先 reset 才能再次启动。',
      usage: 'systemctl reset-failed [单元]',
      example: 'systemctl reset-failed app.service\nsystemctl reset-failed\nsystemctl start app.service',
      tags: ['reset-failed', '失败', '重启限制', '恢复']
    },
    {
      cmd: '[Unit]',
      title: 'Unit 段',
      cat: '单元文件',
      desc: '描述单元元信息与依赖关系，如 Description、After、Requires、Wants。',
      usage: '[Unit]\nDescription=...\nAfter=network.target',
      example: '[Unit]\nDescription=My App\nDocumentation=https://example.com/docs\nAfter=network-online.target\nWants=network-online.target',
      tags: ['Unit', '段', '描述', '依赖']
    },
    {
      cmd: '[Service]',
      title: 'Service 段',
      cat: '单元文件',
      desc: '定义服务如何启动、停止、重启以及运行身份，是 .service 文件的核心段。',
      usage: '[Service]\nType=simple\nExecStart=...',
      example: '[Service]\nType=simple\nUser=app\nWorkingDirectory=/opt/app\nExecStart=/opt/app/bin/server\nRestart=on-failure\nRestartSec=5',
      tags: ['Service', '段', '启动', '核心']
    },
    {
      cmd: '[Install]',
      title: 'Install 段',
      cat: '单元文件',
      desc: '决定 enable 时把单元挂到哪个 target，常用 WantedBy=multi-user.target。',
      usage: '[Install]\nWantedBy=multi-user.target',
      example: '[Install]\nWantedBy=multi-user.target\n# 或\nWantedBy=default.target\n\n# 修改后\nsystemctl daemon-reload\nsystemctl enable app.service',
      tags: ['Install', '段', 'WantedBy', 'enable']
    },
    {
      cmd: 'ExecStart',
      title: '启动命令',
      cat: '单元文件',
      desc: '服务的主进程命令。必须使用绝对路径；Type=oneshot 时可用多次。',
      usage: 'ExecStart=/绝对路径/程序 [参数]',
      example: 'ExecStart=/usr/local/bin/app --config /etc/app/config.yaml\n\n# 带环境变量\nExecStart=/bin/sh -c "exec /opt/app/server --port ${PORT}"',
      tags: ['ExecStart', '启动命令', '绝对路径', '进程']
    },
    {
      cmd: 'ExecReload',
      title: '重载命令',
      cat: '单元文件',
      desc: '定义 systemctl reload 执行的命令，通常发送 HUP 或调用程序自带的重载参数。',
      usage: 'ExecReload=/bin/kill -HUP $MAINPID',
      example: 'ExecReload=/bin/kill -HUP $MAINPID\n# 或\nExecReload=/usr/local/bin/app reload\n\nsystemctl reload app.service',
      tags: ['ExecReload', '重载', 'HUP', 'MAINPID']
    },
    {
      cmd: 'ExecStop',
      title: '停止命令',
      cat: '单元文件',
      desc: '定义停止服务时执行的命令；未设置时 systemd 默认向主进程发送 SIGTERM。',
      usage: 'ExecStop=/bin/kill -TERM $MAINPID',
      example: 'ExecStop=/bin/kill -TERM $MAINPID\nTimeoutStopSec=30\nKillSignal=SIGTERM\n\n# 强制清理\nExecStopPost=/bin/rm -f /run/app.pid',
      tags: ['ExecStop', '停止', 'TERM', '超时']
    },
    {
      cmd: 'Restart',
      title: '自动重启策略',
      cat: '单元文件',
      desc: '控制进程退出后是否自动拉起。on-failure 最常用，always 适合常驻服务。',
      usage: 'Restart=on-failure\nRestartSec=5',
      example: 'Restart=on-failure\nRestartSec=5\n\n# 其他取值\n# no、always、on-success、on-abnormal\nStartLimitIntervalSec=60\nStartLimitBurst=5',
      tags: ['Restart', '自动重启', 'on-failure', 'RestartSec']
    },
    {
      cmd: 'User',
      title: '运行用户',
      cat: '单元文件',
      desc: '指定服务以哪个用户运行，降低权限风险；配合 Group 可同时指定用户组。',
      usage: 'User=<用户>\nGroup=<用户组>',
      example: 'User=app\nGroup=app\n\n# 配合目录权限\n# chown -R app:app /opt/app\n# chmod 750 /opt/app',
      tags: ['User', '用户', '权限', 'Group']
    },
    {
      cmd: 'WorkingDirectory',
      title: '工作目录',
      cat: '单元文件',
      desc: '设置进程的工作目录，相对路径配置和程序读取文件都会基于它。',
      usage: 'WorkingDirectory=/绝对路径',
      example: 'WorkingDirectory=/opt/app\n\n# 目录不存在时可自动创建\nWorkingDirectory=/var/lib/app\nStateDirectory=app',
      tags: ['WorkingDirectory', '工作目录', '路径', 'StateDirectory']
    },
    {
      cmd: 'Environment',
      title: '设置环境变量',
      cat: '单元文件',
      desc: '在单元中直接定义环境变量，多个变量用空格分隔；含空格的值需要引号。',
      usage: 'Environment=KEY=value KEY2=value2',
      example: 'Environment=NODE_ENV=production\nEnvironment=PORT=3000 LOG_LEVEL=info\nEnvironment="APP_NAME=My App"\n\n# 查看进程环境\nsystemctl show app -p Environment',
      tags: ['Environment', '环境变量', '配置', '进程']
    },
    {
      cmd: 'EnvironmentFile',
      title: '从文件加载环境变量',
      cat: '单元文件',
      desc: '读取 KEY=value 文件，适合存放密钥和按环境变化的配置；文件权限应限制。',
      usage: 'EnvironmentFile=/路径/文件',
      example: 'EnvironmentFile=/etc/app/app.env\nEnvironmentFile=-/etc/app/optional.env\n# 前缀 - 表示文件不存在也不报错\n\n# app.env\n# DATABASE_URL=postgres://...\n# SECRET_KEY=...',
      tags: ['EnvironmentFile', '环境文件', '密钥', '配置']
    },
    {
      cmd: 'Type',
      title: '服务类型',
      cat: '单元文件',
      desc: '决定 systemd 如何判断服务启动完成。simple 最常用，forking 用于传统守护进程，oneshot 用于一次性任务。',
      usage: 'Type=simple|forking|oneshot|notify|exec',
      example: 'Type=simple\n# 前台运行，启动即视为完成\n\nType=notify\n# 程序通过 sd_notify 上报就绪\n\nType=oneshot\nRemainAfterExit=yes',
      tags: ['Type', 'simple', 'forking', 'oneshot']
    },
    {
      cmd: 'WantedBy',
      title: '挂载到目标',
      cat: '单元文件',
      desc: '指定 enable 时创建链接的 target，multi-user.target 相当于传统多用户运行级别。',
      usage: 'WantedBy=multi-user.target',
      example: '[Install]\nWantedBy=multi-user.target\n\n# 用户级服务\nWantedBy=default.target\n\nsystemctl enable app.service',
      tags: ['WantedBy', 'target', 'enable', '安装']
    },
    {
      cmd: '.timer 单元',
      title: '定时器单元',
      cat: '定时器',
      desc: '用同名 .timer 触发 .service，替代 cron。timer 负责调度，service 定义实际任务。',
      usage: 'app.timer + app.service',
      example: '# /etc/systemd/system/backup.timer\n[Unit]\nDescription=Daily backup\n\n[Timer]\nOnCalendar=daily\nPersistent=true\n\n[Install]\nWantedBy=timers.target',
      tags: ['timer', '定时器', 'cron', '调度']
    },
    {
      cmd: 'OnCalendar',
      title: '日历定时',
      cat: '定时器',
      desc: '按日历表达式触发，如 daily、hourly、每周一 9 点。支持系统本地时区。',
      usage: 'OnCalendar=<日历表达式>',
      example: 'OnCalendar=daily\nOnCalendar=hourly\nOnCalendar=*-*-* 03:30:00\nOnCalendar=Mon..Fri 09:00\nOnCalendar=weekly',
      tags: ['OnCalendar', '日历', '定时', '表达式']
    },
    {
      cmd: 'systemctl list-timers',
      title: '查看定时器',
      cat: '定时器',
      desc: '列出所有定时器的下次触发时间、上次触发时间和对应单元，--all 包含未激活项。',
      usage: 'systemctl list-timers [--all]',
      example: 'systemctl list-timers\nsystemctl list-timers --all\nsystemctl list-timers backup.timer\nsystemctl status backup.timer',
      tags: ['list-timers', '定时器', '下次触发', '查看']
    },
    {
      cmd: 'systemctl enable --now',
      title: '启用并立即启动',
      cat: '定时器',
      desc: '同时完成 enable 和 start，常用于新部署的 timer，省去两条命令。',
      usage: 'systemctl enable --now <单元>',
      example: 'systemctl enable --now backup.timer\nsystemctl enable --now app.service\n\nsystemctl list-timers backup.timer',
      tags: ['enable', '--now', '立即', 'timer']
    },
    {
      cmd: 'OnBootSec',
      title: '开机后延时触发',
      cat: '定时器',
      desc: '系统启动后经过指定时间触发一次，常与 OnUnitActiveSec 组合做周期任务。',
      usage: 'OnBootSec=<时间>',
      example: '[Timer]\nOnBootSec=5min\nOnUnitActiveSec=1h\n\n# 开机 5 分钟后首次运行，之后每小时一次',
      tags: ['OnBootSec', '开机', '延时', '周期']
    },
    {
      cmd: 'OnUnitActiveSec',
      title: '按上次运行间隔触发',
      cat: '定时器',
      desc: '距离对应 service 上次激活的时间达到间隔后再次触发，适合固定周期任务。',
      usage: 'OnUnitActiveSec=<时间>',
      example: '[Timer]\nOnUnitActiveSec=15min\n\n# 每 15 分钟运行一次\n# 常与 OnBootSec 搭配',
      tags: ['OnUnitActiveSec', '间隔', '周期', '触发']
    },
    {
      cmd: 'Persistent=true',
      title: '补跑错过的任务',
      cat: '定时器',
      desc: '关机期间错过的 OnCalendar 任务会在开机后补跑一次，适合每日备份。',
      usage: 'Persistent=true',
      example: '[Timer]\nOnCalendar=daily\nPersistent=true\n\n# 查看上次触发时间\nsystemctl list-timers backup.timer',
      tags: ['Persistent', '补跑', '错过', '备份']
    },
    {
      cmd: 'systemd-analyze calendar',
      title: '验证日历表达式',
      cat: '定时器',
      desc: '解析 OnCalendar 表达式并显示下次触发时间，避免写错导致定时器不生效。',
      usage: 'systemd-analyze calendar <表达式>',
      example: 'systemd-analyze calendar daily\nsystemd-analyze calendar "Mon..Fri 09:00"\nsystemd-analyze calendar "*-*-* 03:30:00"\n# 输出 Next elapse 与 UTC 时间',
      tags: ['systemd-analyze', 'calendar', '验证', '表达式']
    },
    {
      cmd: 'journalctl -u',
      title: '查看指定服务日志',
      cat: '日志查询',
      desc: '按单元过滤日志，最常用的排查入口。可与其他过滤参数组合。',
      usage: 'journalctl -u <单元>',
      example: 'journalctl -u nginx\njournalctl -u app.service -n 100\njournalctl -u app.service --since today\njournalctl -u app.service -f',
      tags: ['journalctl', '-u', '日志', '服务']
    },
    {
      cmd: 'journalctl -f',
      title: '实时跟踪日志',
      cat: '日志查询',
      desc: '类似 tail -f，持续输出新日志；Ctrl+C 退出。常配合 -u 只看某个服务。',
      usage: 'journalctl -f [-u 单元]',
      example: 'journalctl -f\njournalctl -fu app.service\njournalctl -f -u nginx -u app.service',
      tags: ['-f', '实时', '跟踪', 'tail']
    },
    {
      cmd: 'journalctl --since / --until',
      title: '按时间范围查询',
      cat: '日志查询',
      desc: '支持 today、yesterday、1 hour ago 等相对时间，也可写完整日期时间。',
      usage: 'journalctl --since <时间> --until <时间>',
      example: 'journalctl --since today\njournalctl --since "1 hour ago"\njournalctl --since "2026-01-01 09:00" --until "2026-01-01 10:00"\njournalctl -u app --since yesterday',
      tags: ['--since', '--until', '时间', '范围']
    },
    {
      cmd: 'journalctl -p',
      title: '按日志级别过滤',
      cat: '日志查询',
      desc: '只显示指定优先级及更严重的日志，级别从 emerg 到 debug，也可用数字 0-7。',
      usage: 'journalctl -p <级别>',
      example: 'journalctl -p err\njournalctl -p warning -u app.service\njournalctl -p 3 --since today\n# 0 emerg, 1 alert, 2 crit, 3 err, 4 warning',
      tags: ['-p', '级别', 'err', '过滤']
    },
    {
      cmd: 'journalctl -n',
      title: '查看最近若干行',
      cat: '日志查询',
      desc: '只输出最后 N 条日志，默认 10 条；加 --no-pager 可避免进入分页器。',
      usage: 'journalctl -n <数量>',
      example: 'journalctl -n 50\njournalctl -u app.service -n 200\njournalctl -n 100 --no-pager',
      tags: ['-n', '最近', '行数', '日志']
    },
    {
      cmd: 'journalctl -b',
      title: '按启动次数查询',
      cat: '日志查询',
      desc: '查看当前或指定次启动的日志，-b -1 为上一次启动，排查重启和崩溃很有用。',
      usage: 'journalctl -b [次数]',
      example: 'journalctl -b\njournalctl -b -1\njournalctl -b -1 -p err\njournalctl --list-boots',
      tags: ['-b', '启动', '上次', '崩溃']
    },
    {
      cmd: 'journalctl --no-pager',
      title: '禁用分页输出',
      cat: '日志查询',
      desc: '直接输出到终端，适合脚本、复制日志或重定向到文件，避免卡在 less 中。',
      usage: 'journalctl --no-pager',
      example: 'journalctl --no-pager -n 100\njournalctl -u app --no-pager > app.log\njournalctl --no-pager | grep ERROR',
      tags: ['--no-pager', '分页', '脚本', '重定向']
    },
    {
      cmd: 'journalctl --vacuum-size',
      title: '清理日志占用',
      cat: '日志查询',
      desc: '把日志归档压缩到指定总大小，也可用 --vacuum-time 按时间清理，释放磁盘空间。',
      usage: 'journalctl --vacuum-size=<大小>',
      example: 'journalctl --disk-usage\njournalctl --vacuum-size=500M\njournalctl --vacuum-time=7d\njournalctl --vacuum-files=5',
      tags: ['--vacuum-size', '清理', '磁盘', '日志']
    },
    {
      cmd: 'systemctl get-default',
      title: '查看默认目标',
      cat: '开机与目标',
      desc: '显示系统默认启动的 target，服务器通常是 multi-user.target，桌面是 graphical.target。',
      usage: 'systemctl get-default',
      example: 'systemctl get-default\n# multi-user.target\n\nsystemctl list-units --type=target',
      tags: ['get-default', '默认', 'target', '启动']
    },
    {
      cmd: 'systemctl set-default',
      title: '设置默认目标',
      cat: '开机与目标',
      desc: '修改开机默认 target，例如服务器关闭图形界面切换到 multi-user.target。',
      usage: 'systemctl set-default <target>',
      example: 'systemctl set-default multi-user.target\nsystemctl set-default graphical.target\nsystemctl get-default',
      tags: ['set-default', 'target', '开机', '图形界面']
    },
    {
      cmd: 'systemctl isolate',
      title: '立即切换目标',
      cat: '开机与目标',
      desc: '立即切换到指定 target，会停止不属于该 target 的单元，操作有中断风险。',
      usage: 'systemctl isolate <target>',
      example: 'systemctl isolate multi-user.target\nsystemctl isolate rescue.target\nsystemctl isolate graphical.target',
      tags: ['isolate', '切换', 'target', '救援']
    },
    {
      cmd: 'systemctl list-dependencies',
      title: '查看依赖树',
      cat: '开机与目标',
      desc: '展开单元或 target 的依赖关系，--reverse 查看谁依赖它，排查启动顺序问题。',
      usage: 'systemctl list-dependencies [--reverse] <单元>',
      example: 'systemctl list-dependencies multi-user.target\nsystemctl list-dependencies app.service\nsystemctl list-dependencies --reverse app.service',
      tags: ['list-dependencies', '依赖', '顺序', 'reverse']
    },
    {
      cmd: 'rescue.target',
      title: '救援模式',
      cat: '开机与目标',
      desc: '只启动基础系统并进入单用户救援环境，用于修复配置或文件系统问题。',
      usage: 'systemctl isolate rescue.target',
      example: 'systemctl isolate rescue.target\nsystemctl isolate emergency.target\n\n# 修复后回到正常\nsystemctl isolate multi-user.target',
      tags: ['rescue', '救援', '单用户', '修复']
    },
    {
      cmd: 'systemctl reboot / poweroff',
      title: '重启与关机',
      cat: '开机与目标',
      desc: '由 systemd 统一停止服务后重启或关机，比直接断电安全。',
      usage: 'systemctl reboot|poweroff|halt',
      example: 'systemctl reboot\nsystemctl poweroff\nsystemctl halt\n\n# 定时关机\nsystemctl poweroff --when="23:00"',
      tags: ['reboot', 'poweroff', '重启', '关机']
    },
    {
      cmd: 'MemoryMax',
      title: '内存硬限制',
      cat: '资源限制',
      desc: '限制单元使用的最大内存，超出会触发 OOM。可写绝对值或百分比。',
      usage: 'MemoryMax=<大小>',
      example: '[Service]\nMemoryMax=512M\nMemoryHigh=400M\n\n# 查看当前用量\nsystemctl status app.service\nsystemd-cgtop',
      tags: ['MemoryMax', '内存', 'OOM', '限制']
    },
    {
      cmd: 'CPUQuota',
      title: 'CPU 配额',
      cat: '资源限制',
      desc: '限制单元可使用的 CPU 时间比例，50% 表示最多半个核心，200% 表示两个核心。',
      usage: 'CPUQuota=<百分比>',
      example: '[Service]\nCPUQuota=50%\nCPUQuota=200%\n\n# 查看 cgroup 限制\nsystemctl show app -p CPUQuotaPerSecUSec',
      tags: ['CPUQuota', 'CPU', '配额', '限制']
    },
    {
      cmd: 'TasksMax',
      title: '任务数限制',
      cat: '资源限制',
      desc: '限制单元内可创建的任务（进程/线程）数量，防止 fork 炸弹耗尽系统。',
      usage: 'TasksMax=<数量>',
      example: '[Service]\nTasksMax=256\n\n# 查看当前值\nsystemctl show app -p TasksMax\nsystemctl status app',
      tags: ['TasksMax', '进程', '线程', 'fork']
    },
    {
      cmd: 'LimitNOFILE',
      title: '文件描述符上限',
      cat: '资源限制',
      desc: '设置进程可打开的文件数，高并发服务常需要调大，等价于 ulimit -n。',
      usage: 'LimitNOFILE=<数量>',
      example: '[Service]\nLimitNOFILE=65536\nLimitNPROC=4096\n\n# 验证\nsystemctl show app -p LimitNOFILE\ncat /proc/$(systemctl show -p MainPID --value app)/limits',
      tags: ['LimitNOFILE', '文件描述符', 'ulimit', '并发']
    },
    {
      cmd: 'systemctl set-property',
      title: '运行时调整资源',
      cat: '资源限制',
      desc: '在线修改单元资源限制并写入 drop-in，--runtime 只临时生效，重启后恢复。',
      usage: 'systemctl set-property <单元> <属性>=<值>',
      example: 'systemctl set-property app.service MemoryMax=1G\nsystemctl set-property app.service CPUQuota=80%\nsystemctl set-property --runtime app.service MemoryMax=512M',
      tags: ['set-property', '运行时', '资源', 'drop-in']
    },
    {
      cmd: 'MemoryHigh',
      title: '内存软限制',
      cat: '资源限制',
      desc: '超过软限制后内核会积极回收内存并限速，但不会立即杀死进程，适合做缓冲阈值。',
      usage: 'MemoryHigh=<大小>',
      example: '[Service]\nMemoryHigh=800M\nMemoryMax=1G\n\n# 先用 MemoryHigh 施压，达到 MemoryMax 才 OOM',
      tags: ['MemoryHigh', '软限制', '回收', '内存']
    },
    {
      cmd: 'systemd-analyze',
      title: '分析启动耗时',
      cat: '调试排查',
      desc: '显示内核、initrd 和用户空间的启动耗时，定位开机慢的整体阶段。',
      usage: 'systemd-analyze',
      example: 'systemd-analyze\nsystemd-analyze time\nsystemd-analyze blame\nsystemd-analyze critical-chain',
      tags: ['systemd-analyze', '启动', '耗时', '开机']
    },
    {
      cmd: 'systemd-analyze blame',
      title: '按耗时排序服务',
      cat: '调试排查',
      desc: '列出各单元初始化耗时，快速找出拖慢开机的服务。',
      usage: 'systemd-analyze blame',
      example: 'systemd-analyze blame\nsystemd-analyze blame | head -20\nsystemd-analyze blame --no-pager',
      tags: ['blame', '耗时', '排序', '开机']
    },
    {
      cmd: 'systemd-analyze critical-chain',
      title: '查看关键启动链',
      cat: '调试排查',
      desc: '展示阻塞启动的关键依赖链，标出每步耗时，比 blame 更能说明因果。',
      usage: 'systemd-analyze critical-chain [单元]',
      example: 'systemd-analyze critical-chain\nsystemd-analyze critical-chain multi-user.target\nsystemd-analyze critical-chain app.service',
      tags: ['critical-chain', '关键链', '依赖', '阻塞']
    },
    {
      cmd: 'systemctl --failed',
      title: '列出失败单元',
      cat: '调试排查',
      desc: '快速查看当前处于 failed 状态的服务，随后用 status 和 journalctl 定位原因。',
      usage: 'systemctl --failed',
      example: 'systemctl --failed\nsystemctl --failed --type=service\nsystemctl status $(systemctl --failed --type=service --plain --no-legend | awk \'{print $1}\')',
      tags: ['--failed', '失败', '排查', '服务']
    },
    {
      cmd: 'systemd-analyze verify',
      title: '校验单元文件',
      cat: '调试排查',
      desc: '检查单元文件语法、路径和依赖问题，修改后先验证再 daemon-reload。',
      usage: 'systemd-analyze verify <单元文件>',
      example: 'systemd-analyze verify /etc/systemd/system/app.service\nsystemd-analyze verify app.service\nsystemd-analyze security app.service',
      tags: ['verify', '校验', '语法', '单元']
    },
    {
      cmd: 'systemctl show',
      title: '查看单元全部属性',
      cat: '调试排查',
      desc: '输出单元的完整属性，-p 只看指定字段，--value 只输出值，适合脚本取值。',
      usage: 'systemctl show [-p 属性] <单元>',
      example: 'systemctl show app.service\nsystemctl show app -p MainPID\nsystemctl show app -p ExecStart --value\nsystemctl show app -p ActiveState -p SubState',
      tags: ['show', '属性', 'MainPID', '脚本']
    },
    {
      cmd: 'journalctl -xe',
      title: '查看最近错误详情',
      cat: '调试排查',
      desc: '-x 补充解释信息，-e 直接跳到末尾，排查启动失败时常用的组合。',
      usage: 'journalctl -xe',
      example: 'journalctl -xe\njournalctl -xe -u app.service\njournalctl -xe --no-pager\njournalctl -xe -b -1',
      tags: ['-xe', '错误', '末尾', '解释']
    },
    {
      cmd: '简单服务片段',
      title: '最小可用服务',
      cat: '常用片段',
      desc: '一个前台运行程序的最小 service 模板，包含描述、启动命令、重启策略和安装目标。',
      usage: 'app.service',
      example: '[Unit]\nDescription=My App\nAfter=network.target\n\n[Service]\nType=simple\nExecStart=/opt/app/server\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target\n\n# systemctl daemon-reload\n# systemctl enable --now app.service',
      tags: ['service', '片段', '最小', '模板']
    },
    {
      cmd: 'Node 服务片段',
      title: 'Node 服务单元',
      cat: '常用片段',
      desc: '以非 root 用户运行 Node 应用，配合环境文件和优雅停止。',
      usage: 'node-app.service',
      example: '[Unit]\nDescription=Node App\nAfter=network.target\n\n[Service]\nType=simple\nUser=nodeapp\nWorkingDirectory=/opt/node-app\nEnvironment=NODE_ENV=production\nEnvironmentFile=/etc/node-app/app.env\nExecStart=/usr/bin/node /opt/node-app/dist/server.js\nExecReload=/bin/kill -HUP $MAINPID\nRestart=always\nRestartSec=3\n\n[Install]\nWantedBy=multi-user.target',
      tags: ['Node', 'node', '片段', '环境文件']
    },
    {
      cmd: 'Go 服务片段',
      title: 'Go 二进制服务',
      cat: '常用片段',
      desc: 'Go 编译出的单文件二进制直接作为服务运行，配合资源限制和日志。',
      usage: 'go-app.service',
      example: '[Unit]\nDescription=Go App\nAfter=network-online.target\nWants=network-online.target\n\n[Service]\nType=simple\nUser=app\nGroup=app\nWorkingDirectory=/opt/go-app\nEnvironmentFile=/etc/go-app/app.env\nExecStart=/opt/go-app/bin/server\nRestart=on-failure\nRestartSec=5\nLimitNOFILE=65536\nMemoryMax=512M\n\n[Install]\nWantedBy=multi-user.target',
      tags: ['Go', '二进制', '片段', '资源限制']
    },
    {
      cmd: 'Python 服务片段',
      title: 'Python 服务单元',
      cat: '常用片段',
      desc: '使用虚拟环境中的解释器运行 Python 服务，避免依赖系统 Python。',
      usage: 'py-app.service',
      example: '[Unit]\nDescription=Python App\nAfter=network.target\n\n[Service]\nType=simple\nUser=pyapp\nWorkingDirectory=/opt/py-app\nEnvironment=PYTHONUNBUFFERED=1\nEnvironmentFile=/etc/py-app/app.env\nExecStart=/opt/py-app/.venv/bin/python -m app.main\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target',
      tags: ['Python', 'venv', '片段', '服务']
    },
    {
      cmd: '定时备份片段',
      title: '定时备份服务与定时器',
      cat: '常用片段',
      desc: '用 oneshot service 执行备份脚本，再由 timer 每天触发，支持关机补跑。',
      usage: 'backup.service + backup.timer',
      example: '# backup.service\n[Unit]\nDescription=Daily backup\n\n[Service]\nType=oneshot\nExecStart=/opt/scripts/backup.sh\n\n# backup.timer\n[Unit]\nDescription=Run backup daily\n\n[Timer]\nOnCalendar=*-*-* 03:00:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n\n# systemctl enable --now backup.timer',
      tags: ['备份', 'timer', 'oneshot', '片段']
    },
    {
      cmd: '环境变量文件片段',
      title: '环境变量文件',
      cat: '常用片段',
      desc: '把配置从单元文件中分离到 env 文件，便于按环境替换且不暴露在 systemctl cat 里。',
      usage: 'EnvironmentFile=/etc/app/app.env',
      example: '# /etc/app/app.env\nDATABASE_URL=postgres://user:pass@db:5432/app\nSECRET_KEY=change-me\nLOG_LEVEL=info\n\n# 单元中引用\n[Service]\nEnvironmentFile=/etc/app/app.env\n\n# 权限\nchmod 600 /etc/app/app.env\nchown root:root /etc/app/app.env',
      tags: ['EnvironmentFile', 'env', '密钥', '片段']
    },
    {
      cmd: 'systemctl suspend',
      title: '挂起系统',
      cat: '开机与目标',
      desc: '进入睡眠（suspend to RAM），内存供电保留，唤醒较快；唤醒后继续原会话。',
      usage: 'systemctl suspend',
      example: 'systemctl suspend\n\n# 查看是否支持挂起\ncat /sys/power/state\n\n# 唤醒后检查恢复日志\njournalctl -b | grep -i suspend',
      tags: ['suspend', '睡眠', '挂起', '电源']
    },
    {
      cmd: 'systemctl hibernate',
      title: '休眠到磁盘',
      cat: '开机与目标',
      desc: '把内存写入 swap 后断电，恢复时从磁盘读回；需要足够的 swap 或配置 resume。',
      usage: 'systemctl hibernate',
      example: 'systemctl hibernate\n\n# 检查 swap 是否够大\nfree -h\nswapon --show\n\n# 查看休眠支持\nsystemctl status systemd-hibernate.service',
      tags: ['hibernate', '休眠', 'swap', '电源']
    },
    {
      cmd: 'systemctl --user',
      title: '用户级服务管理',
      cat: '服务管理',
      desc: '操作当前用户的 systemd 实例，单元位于 ~/.config/systemd/user；无需 root。',
      usage: 'systemctl --user <子命令> <单元>',
      example: 'systemctl --user status app.service\nsystemctl --user enable --now app.service\nsystemctl --user daemon-reload\n\n# 允许用户服务在未登录时运行\nloginctl enable-linger $USER',
      tags: ['--user', '用户级', 'linger', '单元']
    },
    {
      cmd: 'Before=',
      title: '启动顺序前置',
      cat: '单元文件',
      desc: '声明本单元在指定单元之前启动，只影响顺序不影响依赖；常与 After 配对使用。',
      usage: 'Before=<单元...>',
      example: '[Unit]\nDescription=App\nBefore=nginx.service\n\n# 需要对方存在时再配合 Requires\nRequires=network.target\nAfter=network.target',
      tags: ['Before', '顺序', '依赖', '启动']
    },
    {
      cmd: 'Requires=',
      title: '强依赖',
      cat: '单元文件',
      desc: '启动本单元时一并启动被依赖单元；对方启动失败或被停止，本单元也会失败或停止。',
      usage: 'Requires=<单元...>',
      example: '[Unit]\nRequires=network-online.target\nAfter=network-online.target\n\n# 强依赖数据库\nRequires=postgresql.service\nAfter=postgresql.service',
      tags: ['Requires', '强依赖', '依赖', '失败']
    },
    {
      cmd: 'Conflicts=',
      title: '互斥单元',
      cat: '单元文件',
      desc: '声明互斥关系：启动本单元会停止对方，反之亦然；常用于替代服务之间。',
      usage: 'Conflicts=<单元...>',
      example: '[Unit]\nConflicts=nginx.service\n\n# 启动本服务会先停掉 nginx\n# systemctl start apache2',
      tags: ['Conflicts', '互斥', '替代', '停止']
    },
    {
      cmd: 'BindsTo=',
      title: '绑定生命周期',
      cat: '单元文件',
      desc: '比 Requires 更严格：被绑定单元消失或变为 inactive 时，本单元立即停止。',
      usage: 'BindsTo=<单元...>',
      example: '[Unit]\nBindsTo=dev-sdb1.device\nAfter=dev-sdb1.device\n\n# 设备移除即停止服务\n# 适合挂载点或专用磁盘上的服务',
      tags: ['BindsTo', '绑定', '设备', '生命周期']
    },
    {
      cmd: 'PartOf=',
      title: '跟随启停',
      cat: '单元文件',
      desc: '只传递停止/重启动作，不传播启动：对方停止或重启时本单元跟着做，但对方启动不会拉起本单元。',
      usage: 'PartOf=<单元...>',
      example: '[Unit]\nPartOf=app.service\n\n# app 停止时本单元一并停止\n# 重启 app 时本单元也重启',
      tags: ['PartOf', '跟随', '重启', '停止']
    },
    {
      cmd: 'ExecStartPre',
      title: '启动前命令',
      cat: '单元文件',
      desc: '在主进程启动前执行，可用于建目录、检查配置、等待依赖；失败则服务不会启动。',
      usage: 'ExecStartPre=<命令>',
      example: '[Service]\nExecStartPre=/bin/mkdir -p /run/app\nExecStartPre=/opt/app/bin/config-check\nExecStartPre=-/bin/rm -f /tmp/app.lock\n# 前缀 - 表示失败也继续\nExecStart=/opt/app/bin/server',
      tags: ['ExecStartPre', '启动前', '检查', '准备']
    },
    {
      cmd: 'ExecStartPost',
      title: '启动后命令',
      cat: '单元文件',
      desc: '主进程启动后执行，适合注册、健康探测失败回滚或发通知；不阻塞主进程运行。',
      usage: 'ExecStartPost=<命令>',
      example: '[Service]\nExecStart=/opt/app/bin/server\nExecStartPost=/opt/app/bin/register-discovery\nExecStartPost=/bin/sh -c "sleep 2 && curl -fsS localhost:8080/health"\n\n# 失败会导致整个单元被视为启动失败',
      tags: ['ExecStartPost', '启动后', '健康检查', '通知']
    },
    {
      cmd: 'RequiredBy=',
      title: '反向依赖声明',
      cat: '单元文件',
      desc: '在 [Install] 中声明谁 Requires 本单元，enable 时会在对方目录创建链接；等价于对方的 Requires。',
      usage: 'RequiredBy=<单元...>',
      example: '[Install]\nRequiredBy=multi-user.target\n\n# 也可声明被其他服务依赖\nRequiredBy=app.service\n\nsystemctl enable helper.service',
      tags: ['RequiredBy', '反向依赖', 'Install', 'enable']
    },
    {
      cmd: 'Alias=',
      title: '单元别名',
      cat: '单元文件',
      desc: '在 [Install] 中为单元创建别名链接，可用别名启停；一个单元可有多个别名。',
      usage: 'Alias=<别名.unit>',
      example: '[Install]\nAlias=myapp.service\nWantedBy=multi-user.target\n\nsystemctl daemon-reload\nsystemctl enable app.service\nsystemctl start myapp.service',
      tags: ['Alias', '别名', 'install', '链接']
    },
    {
      cmd: 'StandardOutput=',
      title: '标准输出去向',
      cat: '单元文件',
      desc: '控制 stdout 写入位置：journal、null、file、tty 或 inherit；file 需要可写路径。',
      usage: 'StandardOutput=journal|file:<路径>|null|inherit',
      example: '[Service]\nStandardOutput=journal\nStandardError=journal\n\n# 写入文件\nStandardOutput=append:/var/log/app/out.log\n\n# 丢弃输出\nStandardOutput=null',
      tags: ['StandardOutput', 'stdout', '日志', 'journal']
    },
    {
      cmd: 'StandardError=',
      title: '标准错误去向',
      cat: '单元文件',
      desc: '控制 stderr 写入位置，取值与 StandardOutput 相同；默认继承 stdout 的设置。',
      usage: 'StandardError=journal|file:<路径>|null|inherit',
      example: '[Service]\nStandardError=journal\n\n# 单独收集错误\nStandardError=append:/var/log/app/err.log\n\n# 与 stdout 合并\nStandardError=inherit',
      tags: ['StandardError', 'stderr', '日志', '重定向']
    },
    {
      cmd: 'StandardInput=',
      title: '标准输入来源',
      cat: '单元文件',
      desc: '设置进程 stdin，默认 null；需要交互或从文件读取时改为 tty、file 或 socket。',
      usage: 'StandardInput=null|tty|file:<路径>|socket',
      example: '[Service]\nStandardInput=null\n\n# 从文件读取输入\nStandardInput=file:/etc/app/input.txt\n\n# 需要终端交互（一般不用于后台服务）\n# StandardInput=tty',
      tags: ['StandardInput', 'stdin', '输入', 'tty']
    },
    {
      cmd: 'TimeoutStartSec=',
      title: '启动超时',
      cat: '单元文件',
      desc: '限制启动阶段的最长时间，超时视为启动失败并杀掉进程；长时间初始化任务需要调大或设为 infinity。',
      usage: 'TimeoutStartSec=<时间>',
      example: '[Service]\nType=oneshot\nTimeoutStartSec=600\n\n# 不限时\nTimeoutStartSec=infinity\n\n# 查看启动慢的原因\nsystemd-analyze blame',
      tags: ['TimeoutStartSec', '超时', '启动', 'oneshot']
    },
    {
      cmd: 'KillMode=',
      title: '停止时杀进程范围',
      cat: '单元文件',
      desc: '决定停止单元时如何处理 cgroup 内进程：control-group 全杀、mixed 只杀主进程发 TERM、process 仅主进程。',
      usage: 'KillMode=control-group|mixed|process|none',
      example: '[Service]\nKillMode=mixed\nKillSignal=SIGTERM\nTimeoutStopSec=30\n\n# 保留子进程自行退出\n# KillMode=process',
      tags: ['KillMode', '停止', '信号', 'cgroup']
    },
    {
      cmd: 'ProtectSystem=',
      title: '只读挂载系统目录',
      cat: '资源限制',
      desc: '把 /usr、/boot 等设为只读，strict 连 /etc 也只读；需要写入的路径用 ReadWritePaths 放行。',
      usage: 'ProtectSystem=yes|full|strict',
      example: '[Service]\nProtectSystem=strict\nProtectHome=true\nPrivateTmp=true\nReadWritePaths=/var/lib/app /var/log/app\n\n# 检查沙箱评分\nsystemd-analyze security app.service',
      tags: ['ProtectSystem', '只读', '沙箱', '安全']
    },
    {
      cmd: 'ProtectHome=',
      title: '隔离家目录',
      cat: '资源限制',
      desc: '让 /home、/root、/run/user 对服务不可见或只读，降低被入侵后读取用户数据的面。',
      usage: 'ProtectHome=yes|read-only|tmpfs|no',
      example: '[Service]\nProtectHome=yes\n# 家目录不可见\n\nProtectHome=read-only\n# 可读不可写\n\nProtectHome=tmpfs\n# 挂空目录',
      tags: ['ProtectHome', '家目录', '隔离', '沙箱']
    },
    {
      cmd: 'PrivateTmp=',
      title: '私有临时目录',
      cat: '资源限制',
      desc: '为服务挂载独立的 /tmp 和 /var/tmp，其他进程看不到，避免临时文件冲突和符号链接攻击。',
      usage: 'PrivateTmp=true',
      example: '[Service]\nPrivateTmp=true\nPrivateDevices=true\nProtectKernelTunables=true\n\n# 服务内看到的 /tmp 与系统不同\n# systemd-analyze security app.service',
      tags: ['PrivateTmp', 'tmp', '隔离', '安全']
    },
    {
      cmd: 'NoNewPrivileges=',
      title: '禁止提权',
      cat: '资源限制',
      desc: '禁止进程及其子进程通过 setuid 或文件能力获得新权限，是低成本高收益的加固项。',
      usage: 'NoNewPrivileges=true',
      example: '[Service]\nNoNewPrivileges=true\n\n# 验证\nsystemctl show app -p NoNewPrivileges\n\n# 配合能力限制\nCapabilityBoundingSet=CAP_NET_BIND_SERVICE',
      tags: ['NoNewPrivileges', '提权', 'setuid', '加固']
    },
    {
      cmd: 'CapabilityBoundingSet=',
      title: '限制内核能力',
      cat: '资源限制',
      desc: '限定进程可持有的 capability 集合，留空表示全部丢弃；按需只保留绑定低端口等能力。',
      usage: 'CapabilityBoundingSet=<能力...>',
      example: '[Service]\nCapabilityBoundingSet=CAP_NET_BIND_SERVICE\n\n# 丢弃全部能力\n# CapabilityBoundingSet=\n\n# 查看进程当前能力\ngetpcaps $(systemctl show -p MainPID --value app)',
      tags: ['CapabilityBoundingSet', 'capability', '权限', '沙箱']
    },
    {
      cmd: 'AmbientCapabilities=',
      title: '保留环境能力',
      cat: '资源限制',
      desc: '让非 root 进程以环境能力方式保留指定 capability，常用于以普通用户绑定 80/443 端口。',
      usage: 'AmbientCapabilities=<能力...>',
      example: '[Service]\nUser=app\nAmbientCapabilities=CAP_NET_BIND_SERVICE\nCapabilityBoundingSet=CAP_NET_BIND_SERVICE\nExecStart=/opt/app/bin/server --port 80',
      tags: ['AmbientCapabilities', 'capability', '非root', '端口']
    },
    {
      cmd: 'ReadWritePaths=',
      title: '放行可写路径',
      cat: '资源限制',
      desc: '在 ProtectSystem=strict 等只读沙箱下，额外把指定目录挂为可写；路径必须已存在。',
      usage: 'ReadWritePaths=<目录...>',
      example: '[Service]\nProtectSystem=strict\nReadWritePaths=/var/lib/app /var/log/app /run/app\n\n# 需要自动创建目录时配合\nStateDirectory=app\nLogsDirectory=app',
      tags: ['ReadWritePaths', '可写', '沙箱', '目录']
    },
    {
      cmd: 'IOWeight=',
      title: 'IO 权重',
      cat: '资源限制',
      desc: '设置 cgroup v2 的 IO 相对权重（1-10000），在磁盘竞争时按比例分配带宽。',
      usage: 'IOWeight=<1-10000>',
      example: '[Service]\nIOWeight=100\n\n# 按设备单独设置\nIOReadBandwidthMax=/dev/sda 50M\nIOWriteBandwidthMax=/dev/sda 20M\n\nsystemctl show app -p IOWeight',
      tags: ['IOWeight', 'IO', '权重', 'cgroup']
    },
    {
      cmd: 'Nice=',
      title: '进程优先级',
      cat: '资源限制',
      desc: '设置服务的 nice 值（-20 到 19），值越大优先级越低，适合后台批处理让出 CPU。',
      usage: 'Nice=<值>',
      example: '[Service]\nNice=10\n\n# 备份任务降低优先级\nNice=19\nIOSchedulingClass=idle\n\n# 查看\nps -o pid,ni,cmd -p $(systemctl show -p MainPID --value backup)',
      tags: ['Nice', '优先级', 'CPU', '批处理']
    },
    {
      cmd: 'OnStartupSec=',
      title: '系统管理器启动后触发',
      cat: '定时器',
      desc: '从 systemd 管理器启动算起经过指定时间触发一次，与 OnBootSec 类似但起点更晚。',
      usage: 'OnStartupSec=<时间>',
      example: '[Timer]\nOnStartupSec=10min\nOnUnitActiveSec=1h\n\n# 用户级 timer 中更常用\n# systemctl --user list-timers',
      tags: ['OnStartupSec', '定时器', '启动', '延时']
    },
    {
      cmd: 'AccuracySec=',
      title: '触发精度窗口',
      cat: '定时器',
      desc: '允许定时器在目标时间前后多久内触发，用于合并唤醒省电；默认 1min，精确定时设为 1us。',
      usage: 'AccuracySec=<时间>',
      example: '[Timer]\nOnCalendar=*-*-* 03:00:00\nAccuracySec=1min\n\n# 需要精确触发\nAccuracySec=1us\n\n# 或整体放宽省电\nAccuracySec=15min',
      tags: ['AccuracySec', '精度', '定时器', '省电']
    },
    {
      cmd: 'Unit=',
      title: '定时器绑定服务',
      cat: '定时器',
      desc: '在 [Timer] 中指定要触发的单元，默认是与 timer 同名的 service；需要跨名绑定时显式设置。',
      usage: 'Unit=<单元名>',
      example: '[Timer]\nUnit=backup-job.service\nOnCalendar=daily\n\n# 对应单元\n# backup-job.service\n\nsystemctl list-timers backup.timer',
      tags: ['Unit', 'timer', '绑定', '触发']
    },
    {
      cmd: 'systemd-analyze plot',
      title: '导出启动时序图',
      cat: '调试排查',
      desc: '生成 SVG 启动时序图，直观看出各单元启动区间和并行情况，适合分析开机慢。',
      usage: 'systemd-analyze plot > <文件.svg>',
      example: 'systemd-analyze plot > /tmp/boot.svg\nsystemd-analyze plot --order > /tmp/order.svg\n\n# 浏览器打开查看\n# xdg-open /tmp/boot.svg',
      tags: ['systemd-analyze', 'plot', 'SVG', '启动']
    },
    {
      cmd: 'systemd-run',
      title: '临时运行单元',
      cat: '调试排查',
      desc: '不写单元文件直接以临时 service 或 scope 运行命令，可施加资源限制并纳入 journal。',
      usage: 'systemd-run [--unit=名称] [--scope] [属性] <命令>',
      example: 'systemd-run --unit=test-job --property=MemoryMax=256M /opt/app/bin/job\nsystemd-run --scope --property=CPUQuota=50% stress-ng --cpu 4\nsystemd-run --on-active=10min /opt/scripts/cleanup.sh\n\njournalctl -u test-job',
      tags: ['systemd-run', '临时', 'scope', '资源限制']
    },
    {
      cmd: 'systemd-cgls',
      title: '查看 cgroup 进程树',
      cat: '调试排查',
      desc: '以树形展示 cgroup 层级和其中的进程，确认服务实际带起了哪些子进程。',
      usage: 'systemd-cgls [cgroup]',
      example: 'systemd-cgls\nsystemd-cgls /system.slice/app.service\nsystemd-cgls --no-pager | head -40\n\n# 只看某个 slice\nsystemd-cgls /user.slice',
      tags: ['systemd-cgls', 'cgroup', '进程树', '排查']
    },
    {
      cmd: 'journalctl --until',
      title: '查询截止时间之前',
      cat: '日志查询',
      desc: '只输出指定时间点之前的日志，常与 --since 组合界定窗口，也可单独指向故障前一刻。',
      usage: 'journalctl --until <时间>',
      example: 'journalctl --until "2026-12-05 09:00"\njournalctl -u app --until "10 min ago"\njournalctl --since "09:00" --until "09:30"\n\n# 定位崩溃前日志\njournalctl -b -1 --until "yesterday 18:00"',
      tags: ['--until', '时间', '截止', '日志']
    },
    {
      cmd: 'journalctl -k',
      title: '查看内核日志',
      cat: '日志查询',
      desc: '只显示内核 ring buffer 消息，等价于 dmesg，排查 OOM、磁盘和网卡错误常用。',
      usage: 'journalctl -k',
      example: 'journalctl -k\njournalctl -k -b -1\njournalctl -k -p err\njournalctl -k | grep -i -E "oom|error|fail"',
      tags: ['-k', '内核', 'dmesg', 'OOM']
    },
    {
      cmd: 'journalctl -o json',
      title: 'JSON 格式输出',
      cat: '日志查询',
      desc: '每条日志输出一行 JSON，便于 jq 解析字段；json-pretty 适合人工查看。',
      usage: 'journalctl -o json|json-pretty|short|cat|verbose',
      example: 'journalctl -u app -n 5 -o json-pretty\njournalctl -u app -o json | jq -r \'.["_PID"] + " " + .MESSAGE\'\njournalctl -o json | jq \'select(.PRIORITY=="3")\'',
      tags: ['-o', 'json', 'jq', '结构化']
    },
    {
      cmd: 'journalctl --rotate',
      title: '轮转日志文件',
      cat: '日志查询',
      desc: '让 journald 立即关闭当前文件并开启新文件，之后可用 --vacuum-* 清理旧归档。',
      usage: 'journalctl --rotate',
      example: 'journalctl --rotate\njournalctl --vacuum-time=7d\njournalctl --disk-usage\n\n# 也可主动触发归档\njournalctl --flush',
      tags: ['--rotate', '轮转', '清理', '磁盘']
    },
    {
      cmd: 'journalctl _PID=',
      title: '按进程 ID 查询',
      cat: '日志查询',
      desc: '用字段匹配精确过滤某进程产生的日志，进程重启换 PID 后需重新取值。',
      usage: 'journalctl _PID=<进程号>',
      example: 'journalctl _PID=12345\njournalctl _PID=$(systemctl show -p MainPID --value app)\njournalctl _PID=12345 --since "10 min ago"\n\n# 也可按 _COMM 或 _EXE 过滤\njournalctl _COMM=nginx',
      tags: ['_PID', '字段', '进程', '过滤']
    }
  ];

  window.SystemdData = { CATS: CATS, COMMANDS: COMMANDS };
})();
