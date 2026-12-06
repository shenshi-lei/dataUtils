/* tmux 命令数据：独立成文件，供命令速查工具按需加载，挂到 window.TmuxData。 */
(function () {
  'use strict';

  var CATS = ['全部', '会话', '窗口', '面板', '复制模式', '配置', '常用片段'];

  var COMMANDS = [
    {
      cmd: 'tmux new -s <name>',
      title: '新建命名会话',
      cat: '会话',
      desc: '创建一个带名字的会话并进入，名字便于之后 attach 和区分项目。',
      usage: 'tmux new -s <name>',
      example: 'tmux new -s dev\n\n# 新建会话并直接运行命令\ntmux new -s logs "tail -f app.log"\n\n# 退出会话\nCtrl+b d',
      tags: ['new', '会话', '新建', 'session']
    },
    {
      cmd: 'tmux attach -t <name>',
      title: '接入已有会话',
      cat: '会话',
      desc: '连接到指定会话；简写 tmux a -t。会话已在当前客户端打开时可用 switch-client 切换。',
      usage: 'tmux attach -t <name>',
      example: 'tmux attach -t dev\ntmux a -t dev\n\n# 在当前客户端切换会话\ntmux switch-client -t dev\n\n# 接入最近一次会话\ntmux attach',
      tags: ['attach', '接入', '会话', 'a']
    },
    {
      cmd: 'tmux ls',
      title: '列出会话',
      cat: '会话',
      desc: '列出所有会话及其窗口数量、创建时间；没有会话时会提示 no server running。',
      usage: 'tmux ls',
      example: 'tmux ls\ntmux list-sessions\n\n# 自定义输出格式\ntmux ls -F "#{session_name}: #{session_windows} windows"',
      tags: ['ls', '列表', '会话', 'list-sessions']
    },
    {
      cmd: 'tmux kill-session -t <name>',
      title: '结束会话',
      cat: '会话',
      desc: '关闭指定会话；-a 只保留指定会话，kill-server 结束所有会话和 tmux 服务。',
      usage: 'tmux kill-session -t <name>',
      example: 'tmux kill-session -t dev\n\n# 只保留 dev，结束其他会话\ntmux kill-session -a -t dev\n\n# 结束全部会话\ntmux kill-server',
      tags: ['kill', '关闭', '会话', 'kill-server']
    },
    {
      cmd: 'Ctrl+b d',
      title: '分离会话',
      cat: '会话',
      desc: '从当前会话分离，程序继续在后台运行，之后可重新 attach。',
      usage: 'Ctrl+b d',
      example: 'Ctrl+b d\n\n# 命令行等价\ntmux detach\n\n# 重新接入\ntmux attach -t dev',
      tags: ['detach', '分离', '后台', 'Ctrl+b d']
    },
    {
      cmd: 'tmux rename-session -t <old> <new>',
      title: '重命名会话',
      cat: '会话',
      desc: '修改会话名称；会话内可直接按 Ctrl+b $ 重命名当前会话。',
      usage: 'tmux rename-session -t <old> <new>',
      example: 'tmux rename-session -t dev work\n\n# 会话内快捷键\nCtrl+b $\n\n# 确认当前会话名\ntmux display-message -p "#{session_name}"',
      tags: ['rename', '重命名', '会话', '名字']
    },
    {
      cmd: 'tmux new -d -s <name>',
      title: '后台新建会话',
      cat: '会话',
      desc: '在后台创建会话不立即进入，适合脚本初始化环境后再 attach。',
      usage: 'tmux new -d -s <name> [command]',
      example: 'tmux new -d -s dev\ntmux new -d -s build "npm run build"\n\n# 确认创建成功\ntmux ls\n\n# 再接入\ntmux attach -t dev',
      tags: ['new', '后台', 'detached', '脚本']
    },
    {
      cmd: 'Ctrl+b c',
      title: '新建窗口',
      cat: '窗口',
      desc: '在当前会话中新建窗口并切换过去；命令行用 tmux new-window。',
      usage: 'Ctrl+b c',
      example: 'Ctrl+b c\n\n# 命令行新建并命名\ntmux new-window -n logs\ntmux new-window -t dev:2\n\n# 新建窗口但不切换\ntmux new-window -d',
      tags: ['窗口', '新建', 'new-window', 'c']
    },
    {
      cmd: 'tmux list-windows -t <session>',
      title: '列出窗口',
      cat: '窗口',
      desc: '查看指定会话的所有窗口及编号、名称、布局；会话内可按 Ctrl+b w 交互选择。',
      usage: 'tmux list-windows -t <session>',
      example: 'tmux list-windows -t dev\ntmux lsw -t dev\n\n# 自定义格式\ntmux list-windows -t dev -F "#{window_index}: #{window_name} #{window_panes} panes"\n\n# 交互式选择\nCtrl+b w',
      tags: ['list-windows', '窗口', '列表', 'lsw']
    },
    {
      cmd: 'tmux rename-window <name>',
      title: '重命名窗口',
      cat: '窗口',
      desc: '给窗口起有意义的名字；会话内按 Ctrl+b , 重命名当前窗口。',
      usage: 'tmux rename-window [-t target] <name>',
      example: 'tmux rename-window -t dev:1 api\n\n# 会话内\nCtrl+b ,\n\n# 查看结果\ntmux list-windows -t dev',
      tags: ['rename-window', '重命名', '窗口']
    },
    {
      cmd: 'tmux kill-window -t <target>',
      title: '关闭窗口',
      cat: '窗口',
      desc: '关闭指定窗口；会话内按 Ctrl+b & 并确认可关闭当前窗口。',
      usage: 'tmux kill-window -t <target>',
      example: 'tmux kill-window -t dev:2\n\n# 会话内\nCtrl+b &\n\n# 关闭除当前外的窗口\ntmux kill-window -a',
      tags: ['kill-window', '关闭', '窗口']
    },
    {
      cmd: 'Ctrl+b n / p',
      title: '切换窗口',
      cat: '窗口',
      desc: 'Ctrl+b n 下一个窗口，Ctrl+b p 上一个窗口，Ctrl+b l 跳到上一次的窗口。',
      usage: 'Ctrl+b n | Ctrl+b p | Ctrl+b l',
      example: 'Ctrl+b n\nCtrl+b p\nCtrl+b l\n\n# 命令行\ntmux next-window\ntmux previous-window\ntmux last-window',
      tags: ['切换', '窗口', 'next', 'previous']
    },
    {
      cmd: 'Ctrl+b 0-9',
      title: '按编号选择窗口',
      cat: '窗口',
      desc: '按窗口编号直接跳转；编号从 0 或 1 开始取决于 base-index 配置。',
      usage: 'Ctrl+b 0-9',
      example: 'Ctrl+b 1\nCtrl+b 2\n\n# 命令行\ntmux select-window -t dev:2\n\n# 窗口列表选择\nCtrl+b w',
      tags: ['编号', '选择', '窗口', 'select-window']
    },
    {
      cmd: 'tmux move-window / swap-window',
      title: '移动或交换窗口',
      cat: '窗口',
      desc: 'move-window 把窗口挪到另一个编号，swap-window 交换两个窗口的位置。',
      usage: 'tmux move-window -s <src> -t <dst> | tmux swap-window -s <src> -t <dst>',
      example: 'tmux move-window -s dev:2 -t dev:5\ntmux swap-window -s dev:1 -t dev:2\n\n# 会话内移动当前窗口\nCtrl+b .\n\n# 重新编号\ntmux move-window -r',
      tags: ['move-window', 'swap-window', '移动', '窗口']
    },
    {
      cmd: 'Ctrl+b %',
      title: '垂直分屏',
      cat: '面板',
      desc: '把当前面板左右分成两个；命令行用 tmux split-window -h。',
      usage: 'Ctrl+b %',
      example: 'Ctrl+b %\n\n# 命令行\ntmux split-window -h -t dev:1\n\n# 新面板占 30% 宽度\ntmux split-window -h -p 30',
      tags: ['分屏', '垂直', 'split-window', '%']
    },
    {
      cmd: 'Ctrl+b "',
      title: '水平分屏',
      cat: '面板',
      desc: '把当前面板上下分成两个；命令行用 tmux split-window -v。',
      usage: 'Ctrl+b "',
      example: 'Ctrl+b "\n\n# 命令行\ntmux split-window -v -t dev:1\n\n# 新面板占 30% 高度\ntmux split-window -v -p 30',
      tags: ['分屏', '水平', 'split-window', '面板']
    },
    {
      cmd: 'Ctrl+b 方向键',
      title: '切换面板',
      cat: '面板',
      desc: '按方向键在面板间移动；Ctrl+b o 循环切换，Ctrl+b ; 跳到上一个面板。',
      usage: 'Ctrl+b ←/→/↑/↓',
      example: 'Ctrl+b ←\nCtrl+b →\nCtrl+b o\nCtrl+b ;\n\n# 命令行\ntmux select-pane -L\ntmux select-pane -t dev:1.2',
      tags: ['切换', '面板', 'select-pane', '方向键']
    },
    {
      cmd: 'tmux swap-pane',
      title: '交换面板',
      cat: '面板',
      desc: '交换两个面板的位置；-U/-D 与相邻面板交换，会话内可用 Ctrl+b { 或 }。',
      usage: 'tmux swap-pane -s <src> -t <dst>',
      example: 'tmux swap-pane -s dev:1.1 -t dev:1.2\ntmux swap-pane -U\ntmux swap-pane -D\n\n# 会话内\nCtrl+b {\nCtrl+b }',
      tags: ['swap-pane', '交换', '面板', '布局']
    },
    {
      cmd: 'Ctrl+b Ctrl+方向键',
      title: '调整面板大小',
      cat: '面板',
      desc: '按住 Ctrl 再按方向键微调当前面板尺寸；命令行用 tmux resize-pane。',
      usage: 'Ctrl+b Ctrl+←/→/↑/↓',
      example: 'Ctrl+b Ctrl+←\n\n# 命令行\ntmux resize-pane -L 5\ntmux resize-pane -R 10\ntmux resize-pane -U 3\ntmux resize-pane -D 3',
      tags: ['resize-pane', '调整', '面板', '大小']
    },
    {
      cmd: 'Ctrl+b z',
      title: '最大化当前面板',
      cat: '面板',
      desc: '临时把当前面板放大到整个窗口，再按一次恢复原布局。',
      usage: 'Ctrl+b z',
      example: 'Ctrl+b z\n\n# 命令行\ntmux resize-pane -Z\n\n# 再次按 Ctrl+b z 还原',
      tags: ['zoom', '最大化', '面板', 'z']
    },
    {
      cmd: 'Ctrl+b x',
      title: '关闭面板',
      cat: '面板',
      desc: '关闭当前面板，需要确认；命令行用 tmux kill-pane，-a 关闭其他面板。',
      usage: 'Ctrl+b x',
      example: 'Ctrl+b x\n\n# 命令行\ntmux kill-pane -t dev:1.2\ntmux kill-pane -a\n\n# 关闭整个窗口\nCtrl+b &',
      tags: ['kill-pane', '关闭', '面板', 'x']
    },
    {
      cmd: 'tmux list-panes -a',
      title: '列出所有面板',
      cat: '面板',
      desc: '查看所有会话中的面板编号、当前命令和尺寸，排查布局和进程很方便。',
      usage: 'tmux list-panes -a',
      example: 'tmux list-panes -a\ntmux list-panes -t dev:1\n\n# 自定义格式\ntmux list-panes -t dev:1 -F "#{pane_index} #{pane_current_command} #{pane_width}x#{pane_height}"',
      tags: ['list-panes', '面板', '列表', '尺寸']
    },
    {
      cmd: 'Ctrl+b space',
      title: '切换预设布局',
      cat: '面板',
      desc: '在 tmux 内置的几种布局间循环切换；命令行用 tmux select-layout 指定布局。',
      usage: 'Ctrl+b space',
      example: 'Ctrl+b space\n\n# 命令行\ntmux select-layout even-horizontal\ntmux select-layout even-vertical\ntmux select-layout tiled\ntmux select-layout main-vertical',
      tags: ['布局', 'layout', 'select-layout', 'space']
    },
    {
      cmd: 'tmux break-pane',
      title: '把面板拆成窗口',
      cat: '面板',
      desc: '把当前面板独立成一个新窗口；-d 表示不切换过去。',
      usage: 'tmux break-pane [-d] [-t target]',
      example: 'tmux break-pane\ntmux break-pane -d -t dev:1.2\n\n# 反向：把窗口并入当前窗口\ntmux join-pane -s dev:2',
      tags: ['break-pane', '拆分', '面板', '窗口']
    },
    {
      cmd: 'Ctrl+b [',
      title: '进入复制模式',
      cat: '复制模式',
      desc: '进入复制模式后可用方向键或 vi 键位滚动、搜索和复制历史输出。',
      usage: 'Ctrl+b [',
      example: 'Ctrl+b [\n\n# 命令行\ntmux copy-mode\n\n# 退出\nq 或 Esc\n\n# 鼠标滚轮也会自动进入复制模式（需开启 mouse）',
      tags: ['copy-mode', '复制模式', '滚动', '历史']
    },
    {
      cmd: 'Ctrl+u / Ctrl+d',
      title: '复制模式翻页',
      cat: '复制模式',
      desc: '复制模式中向上、向下翻半页；PgUp/PgDn 翻整页，Ctrl+b/Ctrl+f 也可翻页。',
      usage: 'Ctrl+u | Ctrl+d',
      example: '# 复制模式中\nCtrl+u   # 向上半页\nCtrl+d   # 向下半页\nPgUp\nPgDn\n\n# vi 模式下的整页\nCtrl+b\nCtrl+f',
      tags: ['翻页', '复制模式', 'Ctrl+u', 'Ctrl+d']
    },
    {
      cmd: '? 或 /',
      title: '复制模式搜索',
      cat: '复制模式',
      desc: '在复制模式中向上或向下搜索历史输出，n/N 跳转匹配，回车确认。',
      usage: '?keyword | /keyword',
      example: '# 复制模式中\n?error\n/error\nn\nN\n\n# 从当前位置向上开始复制模式\ntmux copy-mode -u',
      tags: ['搜索', '复制模式', '查找', 'n']
    },
    {
      cmd: 'Ctrl+b ]',
      title: '粘贴缓冲区',
      cat: '复制模式',
      desc: '把复制模式中选中的内容粘贴到当前光标处；命令行用 tmux paste-buffer。',
      usage: 'Ctrl+b ]',
      example: 'Ctrl+b ]\n\n# 命令行\ntmux paste-buffer\ntmux paste-buffer -p   # 保留缩进\n\n# 查看缓冲区列表\ntmux list-buffers',
      tags: ['粘贴', 'paste-buffer', '缓冲区', '复制']
    },
    {
      cmd: 'tmux save-buffer',
      title: '保存或加载缓冲区',
      cat: '复制模式',
      desc: '把 tmux 缓冲区内容写入文件，或从文件加载；show-buffer 直接打印内容。',
      usage: 'tmux save-buffer <file> | tmux load-buffer <file>',
      example: 'tmux save-buffer /tmp/tmux-buffer.txt\ntmux load-buffer /tmp/tmux-buffer.txt\ntmux show-buffer\ntmux delete-buffer\n\n# 指定缓冲区名\ntmux save-buffer -b 0 /tmp/buf0.txt',
      tags: ['save-buffer', 'load-buffer', '缓冲区', '文件']
    },
    {
      cmd: 'setw -g mode-keys vi',
      title: '复制模式使用 vi 键位',
      cat: '复制模式',
      desc: '把复制模式的键位改成 vi 风格，支持 v 选择、y 复制、/ 搜索、Ctrl+u/d 翻页。',
      usage: 'setw -g mode-keys vi',
      example: '# ~/.tmux.conf\nsetw -g mode-keys vi\n\n# 之后复制模式支持\n# v 开始选择  y 复制  / 搜索  Ctrl+u/d 翻页\n\n# 立即生效\ntmux source-file ~/.tmux.conf',
      tags: ['vi', 'mode-keys', '复制模式', '键位']
    },
    {
      cmd: 'set -g prefix C-a',
      title: '修改前缀键',
      cat: '配置',
      desc: '把默认前缀 Ctrl+b 改成 Ctrl+a，并解除旧前缀；注意与 readline 的行首快捷键冲突。',
      usage: 'set -g prefix C-a',
      example: '# ~/.tmux.conf\nset -g prefix C-a\nunbind C-b\nbind C-a send-prefix\n\n# 重新加载\ntmux source-file ~/.tmux.conf',
      tags: ['prefix', '前缀键', 'C-a', '配置']
    },
    {
      cmd: 'set -g mouse on',
      title: '开启鼠标支持',
      cat: '配置',
      desc: '允许鼠标选择面板、调整大小和滚轮翻页；选中即复制需要额外配置。',
      usage: 'set -g mouse on',
      example: '# ~/.tmux.conf\nset -g mouse on\n\n# 滚轮进入复制模式，拖动选择文本\n# 旧版本 tmux 可能用\n# setw -g mode-mouse on',
      tags: ['mouse', '鼠标', '滚轮', '配置']
    },
    {
      cmd: 'set -g base-index 1',
      title: '窗口编号从 1 开始',
      cat: '配置',
      desc: '让窗口编号从 1 开始，更符合直觉；pane-base-index 控制面板编号起点。',
      usage: 'set -g base-index 1',
      example: '# ~/.tmux.conf\nset -g base-index 1\nsetw -g pane-base-index 1\n\n# 已有会话重新编号\ntmux move-window -r',
      tags: ['base-index', '编号', '窗口', '配置']
    },
    {
      cmd: 'set -g history-limit 10000',
      title: '增大回滚缓冲',
      cat: '配置',
      desc: '增加每个面板保留的历史行数，方便复制模式回看更多输出。',
      usage: 'set -g history-limit 10000',
      example: '# ~/.tmux.conf\nset -g history-limit 10000\n\n# 只对新建面板生效，已有会话需重建\n# 临时修改当前会话\ntmux set -g history-limit 20000',
      tags: ['history-limit', '回滚', '缓冲', '配置']
    },
    {
      cmd: 'set -g status-style / status-left',
      title: '自定义状态栏',
      cat: '配置',
      desc: '调整状态栏颜色、刷新间隔和左右显示内容，常用占位符如 #S、#W、%H:%M。',
      usage: 'set -g status-style "bg=colour235,fg=colour136"',
      example: '# ~/.tmux.conf\nset -g status-interval 5\nset -g status-style "bg=colour235,fg=colour136"\nset -g status-left "#[fg=green]#S "\nset -g status-right "%H:%M %d-%b-%y"\nset -g status-left-length 30',
      tags: ['status', '状态栏', '样式', '配置']
    },
    {
      cmd: 'bind | split-window -h',
      title: '自定义分屏快捷键',
      cat: '配置',
      desc: '把前缀加 | 和 - 绑定为垂直、水平分屏，比默认的 % 和双引号更顺手。',
      usage: 'bind | split-window -h',
      example: '# ~/.tmux.conf\nbind | split-window -h\nbind - split-window -v\n\n# 重新加载\ntmux source-file ~/.tmux.conf\n\n# 之后\nCtrl+b |\nCtrl+b -',
      tags: ['bind', '快捷键', '分屏', '配置']
    },
    {
      cmd: 'tmux source-file ~/.tmux.conf',
      title: '重新加载配置',
      cat: '配置',
      desc: '修改 .tmux.conf 后无需重启 tmux，执行该命令即可生效。',
      usage: 'tmux source-file ~/.tmux.conf',
      example: 'tmux source-file ~/.tmux.conf\n\n# 会话内\nCtrl+b :\nsource-file ~/.tmux.conf\n\n# 检查语法错误\ntmux source-file ~/.tmux.conf \\; display-message "reloaded"',
      tags: ['source-file', '重载', '配置', 'tmux.conf']
    },
    {
      cmd: 'tmux 脚本化创建布局',
      title: '脚本创建开发布局',
      cat: '常用片段',
      desc: '用一串 tmux 命令在后台建好会话、分屏并启动各服务，最后 attach 进入。',
      usage: 'tmux new -d ... && tmux split-window ...',
      example: 'tmux new -d -s dev\ntmux split-window -h -t dev:1\ntmux split-window -v -t dev:1.1\ntmux select-pane -t dev:1.1\ntmux send-keys -t dev:1.1 "npm run dev" C-m\ntmux select-pane -t dev:1.0\ntmux send-keys -t dev:1.0 "vim ." C-m\ntmux attach -t dev',
      tags: ['脚本', '布局', '自动化', '开发环境']
    },
    {
      cmd: 'tmux send-keys',
      title: '向面板发送按键',
      cat: '常用片段',
      desc: '把文本或按键发送到指定面板，C-m 表示回车，C-c 表示中断，适合自动化。',
      usage: 'tmux send-keys -t <target> <keys>',
      example: 'tmux send-keys -t dev:1.0 "ls -la" C-m\ntmux send-keys -t dev:1.0 C-c\n\n# 只输入不回车\ntmux send-keys -t dev:1.0 "git status"\n\n# 发送多个按键\ntmux send-keys -t dev:1.0 "clear" C-m',
      tags: ['send-keys', '自动化', '按键', '脚本']
    },
    {
      cmd: 'setw -g synchronize-panes on',
      title: '多面板同步输入',
      cat: '常用片段',
      desc: '开启后在一个面板输入会同步到同窗口所有面板，适合批量操作多台机器。',
      usage: 'setw synchronize-panes on',
      example: 'Ctrl+b :\nsetw synchronize-panes on\n\n# 关闭\nsetw synchronize-panes off\n\n# 只对当前窗口生效，切换窗口后需重新确认',
      tags: ['synchronize-panes', '同步', '批量', '多机器']
    },
    {
      cmd: 'tmux pipe-pane',
      title: '记录面板输出到文件',
      cat: '常用片段',
      desc: '把面板的实时输出通过管道写入文件，适合留日志或远程排障。',
      usage: 'tmux pipe-pane -o -t <target> <command>',
      example: 'tmux pipe-pane -o -t dev:1.0 "cat >> ~/dev.log"\n\n# 停止记录\ntmux pipe-pane -t dev:1.0\n\n# 带时间戳\ntmux pipe-pane -o -t dev:1.0 "ts \'[%Y-%m-%d %H:%M:%S]\' >> ~/dev.log"',
      tags: ['pipe-pane', '日志', '记录', '输出']
    },
    {
      cmd: 'Ctrl+b l',
      title: '跳到上一个窗口',
      cat: '常用片段',
      desc: '在最近使用的两个窗口之间来回切换，调试时非常高效。',
      usage: 'Ctrl+b l',
      example: 'Ctrl+b l\n\n# 命令行\ntmux last-window\n\n# 在最近两个窗口间反复切换\nCtrl+b l\nCtrl+b l',
      tags: ['last-window', '切换', '窗口', 'l']
    },
    {
      cmd: 'tmux-resurrect / continuum',
      title: '会话持久化与自动恢复',
      cat: '常用片段',
      desc: '用插件保存和恢复会话、窗口、面板及工作目录；continuum 可定时自动保存并在启动时恢复。',
      usage: 'set -g @plugin "tmux-plugins/tmux-resurrect"',
      example: '# ~/.tmux.conf\nset -g @plugin "tmux-plugins/tmux-resurrect"\nset -g @plugin "tmux-plugins/tmux-continuum"\nset -g @continuum-restore on\nset -g @continuum-save-interval 15\n\n# 手动保存/恢复\nCtrl+b Ctrl+s\nCtrl+b Ctrl+r',
      tags: ['resurrect', 'continuum', '持久化', '插件']
    },
    {
      cmd: 'tmux display-message',
      title: '查看当前会话信息',
      cat: '常用片段',
      desc: '用格式字符串输出会话名、窗口编号、面板路径等信息，便于脚本取值。',
      usage: 'tmux display-message -p "<format>"',
      example: 'tmux display-message -p "#{session_name} #{window_index} #{pane_index}"\ntmux display-message -p "#{pane_current_path}"\n\n# 在状态栏中使用类似占位符\n# #S 会话名  #W 窗口名  #P 面板编号',
      tags: ['display-message', '信息', '格式', '脚本']
    },
    {
      cmd: 'tmux new -A -s <name>',
      title: '连接或新建会话',
      cat: '会话',
      desc: '会话存在则接入，不存在则创建，脚本和别名里最省事的一条命令。',
      usage: 'tmux new -A -s <name>',
      example: 'tmux new -A -s dev\n\n# 不存在则新建并运行命令\ntmux new -A -s logs "tail -f app.log"',
      tags: ['new', '-A', 'attach', '幂等']
    },
    {
      cmd: 'tmux has-session -t <name>',
      title: '判断会话是否存在',
      cat: '会话',
      desc: '会话存在返回 0，不存在返回非 0，适合在脚本里做条件判断。',
      usage: 'tmux has-session -t <name>',
      example: 'tmux has-session -t dev 2>/dev/null && tmux attach -t dev\ntmux has-session -t dev || tmux new -d -s dev\n\n# 查看返回值\ntmux has-session -t dev; echo $?',
      tags: ['has-session', '判断', '脚本', '存在']
    },
    {
      cmd: 'tmux kill-server',
      title: '关闭 tmux 服务',
      cat: '会话',
      desc: '结束所有会话并停止 tmux 服务，会丢失全部窗口和面板，慎用。',
      usage: 'tmux kill-server',
      example: 'tmux kill-server\n\n# 先确认有哪些会话\ntmux ls\n\n# 只结束某个会话\ntmux kill-session -t dev',
      tags: ['kill-server', '全部关闭', '服务', '慎用']
    },
    {
      cmd: 'tmux switch-client -t <name>',
      title: '切换当前客户端会话',
      cat: '会话',
      desc: '在已连接的 tmux 客户端内切换到另一个会话，不会新建或分离客户端。',
      usage: 'tmux switch-client -t <name>',
      example: 'tmux switch-client -t dev\n\n# 会话内快捷键\ntmux switch-client -n\ntmux switch-client -p\n\n# 列出会话再切换\ntmux ls',
      tags: ['switch-client', '切换', '会话', '客户端']
    },
    {
      cmd: 'tmux choose-tree',
      title: '交互式选择会话和窗口',
      cat: '会话',
      desc: '打开树形选择界面，可在会话、窗口间快速跳转；Ctrl+b s 是会话选择。',
      usage: 'tmux choose-tree',
      example: 'tmux choose-tree\ntmux choose-tree -s\n\n# 会话内\nCtrl+b s\nCtrl+b w',
      tags: ['choose-tree', '选择', '会话', '窗口']
    },
    {
      cmd: 'tmux ls -F "<format>"',
      title: '自定义会话列表',
      cat: '会话',
      desc: '用格式字符串输出会话名、窗口数、创建时间等，便于脚本解析。',
      usage: 'tmux ls -F "<format>"',
      example: 'tmux ls -F "#{session_name}: #{session_windows} windows"\ntmux ls -F "#{session_name} #{session_created_string}"\n\n# 只看会话名\ntmux ls -F "#{session_name}"',
      tags: ['ls', 'format', '会话', '脚本']
    },
    {
      cmd: 'tmux new-window -n <name>',
      title: '新建并命名窗口',
      cat: '窗口',
      desc: '在指定会话中新建窗口并直接命名，可同时指定启动命令和工作目录。',
      usage: 'tmux new-window -n <name> [-t session] [command]',
      example: 'tmux new-window -n logs\ntmux new-window -n api -t dev\ntmux new-window -n shell -c ~/project\ntmux new-window -n build -t dev "npm run build"',
      tags: ['new-window', '命名', '窗口', '启动命令']
    },
    {
      cmd: 'tmux select-window -t <target>',
      title: '选择指定窗口',
      cat: '窗口',
      desc: '按编号或名字切换到目标窗口，脚本中常用于精确跳转。',
      usage: 'tmux select-window -t <session>:<index>',
      example: 'tmux select-window -t dev:2\ntmux select-window -t dev:logs\ntmux select-window -t +1\ntmux select-window -t -1',
      tags: ['select-window', '切换', '窗口', '目标']
    },
    {
      cmd: 'tmux next-window / previous-window',
      title: '前后切换窗口',
      cat: '窗口',
      desc: '按编号顺序切换到下一个或上一个窗口，等价于 Ctrl+b n / p。',
      usage: 'tmux next-window | tmux previous-window',
      example: 'tmux next-window\ntmux previous-window\ntmux next-window -t dev\ntmux previous-window -t dev',
      tags: ['next-window', 'previous-window', '切换', '窗口']
    },
    {
      cmd: 'tmux swap-window -s <src> -t <dst>',
      title: '交换两个窗口',
      cat: '窗口',
      desc: '交换两个窗口的编号位置，内容随窗口一起移动；-d 不切换当前窗口。',
      usage: 'tmux swap-window -s <src> -t <dst>',
      example: 'tmux swap-window -s dev:1 -t dev:3\ntmux swap-window -s dev:1 -t dev:2 -d\n\n# 会话内交换当前窗口与上一个\nCtrl+b :\nswap-window -t :-',
      tags: ['swap-window', '交换', '窗口', '编号']
    },
    {
      cmd: 'tmux link-window -s <src> -t <dst>',
      title: '链接窗口到其他会话',
      cat: '窗口',
      desc: '把已有窗口同时链接到另一个会话，多个会话共享同一个窗口内容。',
      usage: 'tmux link-window -s <src> -t <dst>',
      example: 'tmux link-window -s dev:1 -t work:3\ntmux link-window -s dev:logs -t work:logs\n\n# 目标编号被占用时\n# 加 -k 覆盖\ntmux link-window -k -s dev:1 -t work:1',
      tags: ['link-window', '链接', '共享', '会话']
    },
    {
      cmd: 'tmux unlink-window -t <target>',
      title: '取消窗口链接',
      cat: '窗口',
      desc: '只从当前会话移除窗口链接，不影响其他会话中的同一窗口；-k 会真正关闭。',
      usage: 'tmux unlink-window -t <target>',
      example: 'tmux unlink-window -t work:3\n\n# 仅剩一个链接时需 -k 才能移除\ntmux unlink-window -k -t work:3\n\n# 确认窗口\ntmux list-windows -t work',
      tags: ['unlink-window', '取消链接', '窗口', '会话']
    },
    {
      cmd: 'Ctrl+b ,',
      title: '重命名当前窗口',
      cat: '窗口',
      desc: '在当前窗口直接输入新名字，等价于 tmux rename-window。',
      usage: 'Ctrl+b ,',
      example: 'Ctrl+b ,\n# 输入新名字后回车\n\n# 命令行\ntmux rename-window api\n\n# 关闭自动重命名\nsetw -g automatic-rename off',
      tags: ['重命名', '窗口', 'rename-window', ',']
    },
    {
      cmd: 'Ctrl+b .',
      title: '移动当前窗口',
      cat: '窗口',
      desc: '交互式输入目标编号，把当前窗口移动到该位置，等价于 move-window。',
      usage: 'Ctrl+b .',
      example: 'Ctrl+b .\n# 输入目标编号后回车\n\n# 命令行\ntmux move-window -s dev:2 -t dev:5\n\n# 重新编号窗口\ntmux move-window -r',
      tags: ['移动', '窗口', 'move-window', '.']
    },
    {
      cmd: 'tmux split-window -p <percent>',
      title: '按比例分屏',
      cat: '面板',
      desc: '新面板占指定百分比尺寸，-h 左右分，-v 上下分，默认上下分。',
      usage: 'tmux split-window -h -p <percent>',
      example: 'tmux split-window -h -p 30\ntmux split-window -v -p 25 -t dev:1\ntmux split-window -h -p 70 -c ~/project',
      tags: ['split-window', '比例', '分屏', '面板']
    },
    {
      cmd: 'tmux select-pane -L/-R/-U/-D',
      title: '方向切换面板',
      cat: '面板',
      desc: '按左/右/上/下方向选择相邻面板，等价于 Ctrl+b 加方向键。',
      usage: 'tmux select-pane -L | -R | -U | -D',
      example: 'tmux select-pane -L\ntmux select-pane -R\ntmux select-pane -U\ntmux select-pane -D\ntmux select-pane -t dev:1.2',
      tags: ['select-pane', '方向', '面板', '切换']
    },
    {
      cmd: 'tmux resize-pane -L/-R/-U/-D',
      title: '调整面板尺寸',
      cat: '面板',
      desc: '按方向调整当前面板大小，可附加格数；-Z 用于临时最大化。',
      usage: 'tmux resize-pane -L <n>',
      example: 'tmux resize-pane -L 5\ntmux resize-pane -R 10\ntmux resize-pane -U 3\ntmux resize-pane -D 3\ntmux resize-pane -t dev:1.2 -R 5',
      tags: ['resize-pane', '尺寸', '面板', '调整']
    },
    {
      cmd: 'tmux resize-pane -Z',
      title: '缩放当前面板',
      cat: '面板',
      desc: '把当前面板临时放大到整个窗口，再次执行恢复，等价于 Ctrl+b z。',
      usage: 'tmux resize-pane -Z',
      example: 'tmux resize-pane -Z\ntmux resize-pane -Z -t dev:1.2\n\n# 会话内\nCtrl+b z',
      tags: ['resize-pane', 'zoom', '缩放', '面板']
    },
    {
      cmd: 'tmux join-pane -s <src> -t <dst>',
      title: '合并面板到窗口',
      cat: '面板',
      desc: '把源面板或窗口并入目标窗口，-h/-v 控制合并方向，-d 不切换。',
      usage: 'tmux join-pane -s <src> -t <dst>',
      example: 'tmux join-pane -s dev:2 -t dev:1\ntmux join-pane -h -s dev:1.2 -t dev:1.1\ntmux join-pane -d -s dev:logs -t dev:1',
      tags: ['join-pane', '合并', '面板', '窗口']
    },
    {
      cmd: 'tmux move-pane -s <src> -t <dst>',
      title: '移动面板',
      cat: '面板',
      desc: '把面板移动到另一个窗口或位置，与 join-pane 类似但语义更偏向移动。',
      usage: 'tmux move-pane -s <src> -t <dst>',
      example: 'tmux move-pane -s dev:1.2 -t dev:2\ntmux move-pane -h -s dev:1.2 -t dev:1.1\ntmux move-pane -d -s dev:1.0 -t dev:3',
      tags: ['move-pane', '移动', '面板', '窗口']
    },
    {
      cmd: 'tmux select-layout <layout>',
      title: '选择预设布局',
      cat: '面板',
      desc: '按名字应用布局，如 even-horizontal、even-vertical、main-vertical、tiled。',
      usage: 'tmux select-layout <layout>',
      example: 'tmux select-layout even-horizontal\ntmux select-layout even-vertical\ntmux select-layout main-vertical\ntmux select-layout tiled\ntmux select-layout -t dev:1 main-horizontal',
      tags: ['select-layout', '布局', '面板', 'tiled']
    },
    {
      cmd: 'tmux rotate-window',
      title: '轮换面板位置',
      cat: '面板',
      desc: '在窗口内轮换所有面板的位置，-D 反向轮换，调整布局时很方便。',
      usage: 'tmux rotate-window [-D]',
      example: 'tmux rotate-window\ntmux rotate-window -D\ntmux rotate-window -t dev:1\ntmux rotate-window -U -t dev:1',
      tags: ['rotate-window', '轮换', '面板', '布局']
    },
    {
      cmd: 'Ctrl+b o',
      title: '循环切换面板',
      cat: '面板',
      desc: '按创建顺序依次跳到下一个面板，面板较多时比方向键更快。',
      usage: 'Ctrl+b o',
      example: 'Ctrl+b o\n\n# 命令行\ntmux select-pane -t :.+\n\n# 反向循环\nCtrl+b ;',
      tags: ['循环', '面板', 'select-pane', 'o']
    },
    {
      cmd: 'Ctrl+b q',
      title: '显示面板编号',
      cat: '面板',
      desc: '短暂显示每个面板的编号，按对应数字可直接跳转，适合多面板场景。',
      usage: 'Ctrl+b q',
      example: 'Ctrl+b q\n# 再按面板编号跳转\nCtrl+b q 2\n\n# 命令行\ntmux display-panes',
      tags: ['编号', '面板', 'display-panes', 'q']
    },
    {
      cmd: 'Ctrl+b PageUp',
      title: '进入复制模式并上翻',
      cat: '复制模式',
      desc: '直接进入复制模式并向上翻页，比先按 Ctrl+b [ 再翻页更顺手。',
      usage: 'Ctrl+b PageUp',
      example: 'Ctrl+b PageUp\n\n# 继续上翻\nPgUp\n\n# 退出\nq\n\n# 从命令行进入\ntmux copy-mode -u',
      tags: ['PageUp', '复制模式', '翻页', '历史']
    },
    {
      cmd: 'Space（复制模式选择）',
      title: '开始选择文本',
      cat: '复制模式',
      desc: '在复制模式中按空格标记起点，移动光标后按回车复制选中内容。',
      usage: 'Space 开始选择',
      example: '# 复制模式中\nSpace\n# 移动光标选择\nEnter\n\n# vi 键位下也可用 v 开始选择\nv',
      tags: ['Space', '选择', '复制模式', '起点']
    },
    {
      cmd: 'Enter（复制模式复制）',
      title: '复制选中内容',
      cat: '复制模式',
      desc: '结束选择并把内容存入 tmux 缓冲区，随后可用 Ctrl+b ] 粘贴。',
      usage: 'Enter 复制选中内容',
      example: '# 复制模式中\nSpace\n# 选择文本\nEnter\n\n# 粘贴\nCtrl+b ]\n\n# 查看缓冲区\ntmux show-buffer',
      tags: ['Enter', '复制', '缓冲区', '复制模式']
    },
    {
      cmd: 'tmux show-buffer',
      title: '显示缓冲区内容',
      cat: '复制模式',
      desc: '把最新缓冲区的内容打印到标准输出，可配合管道写入文件。',
      usage: 'tmux show-buffer [-b <name>]',
      example: 'tmux show-buffer\ntmux show-buffer -b 0\ntmux show-buffer > /tmp/copy.txt\ntmux show-buffer | pbcopy',
      tags: ['show-buffer', '缓冲区', '输出', '复制']
    },
    {
      cmd: 'tmux paste-buffer',
      title: '粘贴缓冲区内容',
      cat: '复制模式',
      desc: '把缓冲区内容粘贴到当前面板，-p 保留缩进，-d 粘贴后删除缓冲区。',
      usage: 'tmux paste-buffer [-p] [-d]',
      example: 'tmux paste-buffer\ntmux paste-buffer -p\ntmux paste-buffer -d\ntmux paste-buffer -b 0 -t dev:1.0',
      tags: ['paste-buffer', '粘贴', '缓冲区', '缩进']
    },
    {
      cmd: 'tmux list-buffers',
      title: '列出所有缓冲区',
      cat: '复制模式',
      desc: '查看缓冲区编号、大小和内容摘要，便于选择要粘贴的历史复制。',
      usage: 'tmux list-buffers',
      example: 'tmux list-buffers\ntmux list-buffers -F "#{buffer_name} #{buffer_size}"\n\n# 简写\ntmux lsb',
      tags: ['list-buffers', '缓冲区', '列表', 'lsb']
    },
    {
      cmd: 'tmux delete-buffer',
      title: '删除缓冲区',
      cat: '复制模式',
      desc: '删除指定或最新缓冲区，避免敏感内容留在 tmux 缓冲区中。',
      usage: 'tmux delete-buffer [-b <name>]',
      example: 'tmux delete-buffer\ntmux delete-buffer -b 0\n\n# 查看剩余缓冲区\ntmux list-buffers',
      tags: ['delete-buffer', '删除', '缓冲区', '清理']
    },
    {
      cmd: 'set -g default-terminal "screen-256color"',
      title: '设置终端类型',
      cat: '配置',
      desc: '告诉 tmux 使用 256 色终端，影响颜色显示和程序对终端能力的判断。',
      usage: 'set -g default-terminal "screen-256color"',
      example: '# ~/.tmux.conf\nset -g default-terminal "screen-256color"\n\n# 新版可用 tmux-256color\nset -g default-terminal "tmux-256color"\nset -as terminal-features ",xterm-256color:RGB"',
      tags: ['default-terminal', '终端', '颜色', '256color']
    },
    {
      cmd: 'set -g status-left-length 40',
      title: '状态栏左侧长度',
      cat: '配置',
      desc: '控制状态栏左侧区域的最大字符数，避免会话名过长被截断。',
      usage: 'set -g status-left-length 40',
      example: '# ~/.tmux.conf\nset -g status-left-length 40\nset -g status-right-length 60\nset -g status-left "#[fg=green]#S "\ntmux source-file ~/.tmux.conf',
      tags: ['status-left-length', '状态栏', '长度', '配置']
    },
    {
      cmd: 'set -g pane-border-style ...',
      title: '面板边框样式',
      cat: '配置',
      desc: '设置非活动面板边框颜色和样式，活动面板用 pane-active-border-style 区分。',
      usage: 'set -g pane-border-style "fg=colour238"',
      example: '# ~/.tmux.conf\nset -g pane-border-style "fg=colour238"\nset -g pane-active-border-style "fg=colour51"\nset -g pane-border-status top\nset -g pane-border-format "#{pane_index} #{pane_title}"',
      tags: ['pane-border-style', '边框', '样式', '面板']
    },
    {
      cmd: 'bind-key r source-file ~/.tmux.conf',
      title: '快捷键重载配置',
      cat: '配置',
      desc: '把前缀加 r 绑定为重载配置并提示，修改 .tmux.conf 后一键生效。',
      usage: 'bind-key r source-file ~/.tmux.conf',
      example: '# ~/.tmux.conf\nbind-key r source-file ~/.tmux.conf\nbind-key R display-message "tmux.conf reloaded"\n\n# 之后\nCtrl+b r',
      tags: ['bind-key', '重载', '配置', '快捷键']
    },
    {
      cmd: 'set -g set-clipboard on',
      title: '同步系统剪贴板',
      cat: '配置',
      desc: '允许 tmux 通过终端 OSC 52 把复制内容写入系统剪贴板，远程场景很实用。',
      usage: 'set -g set-clipboard on',
      example: '# ~/.tmux.conf\nset -g set-clipboard on\n\n# 让复制模式直接写入系统剪贴板\nbind -T copy-mode-vi y send-keys -X copy-pipe-and-cancel "pbcopy"\n\n# 部分终端需开启 OSC 52 支持',
      tags: ['set-clipboard', '剪贴板', 'OSC52', '复制']
    },
    {
      cmd: 'set -g focus-events on',
      title: '启用焦点事件',
      cat: '配置',
      desc: '让 tmux 把终端焦点变化通知给程序，vim 等可据此自动保存或刷新。',
      usage: 'set -g focus-events on',
      example: '# ~/.tmux.conf\nset -g focus-events on\n\n# 之后在 vim 中可获得 FocusGained/FocusLost\n# 需要终端本身支持焦点上报\ntmux source-file ~/.tmux.conf',
      tags: ['focus-events', '焦点', 'vim', '配置']
    },
    {
      cmd: 'tmux new-session -d -s <name> "<cmd>"',
      title: '后台会话直接跑命令',
      cat: '常用片段',
      desc: '创建后台会话并在其中执行命令，命令结束后会话随之退出。',
      usage: 'tmux new-session -d -s <name> "<cmd>"',
      example: 'tmux new-session -d -s build "npm run build"\ntmux new-session -d -s api "uvicorn app:app --port 8000"\n\n# 保留会话等待输出\ntmux new-session -d -s shell "bash"',
      tags: ['new-session', '后台', '命令', '脚本']
    },
    {
      cmd: 'tmux send-keys -l <text>',
      title: '原样发送文本',
      cat: '常用片段',
      desc: '-l 让文本按字面发送，不把 Enter、C-c 等当作键名解析。',
      usage: 'tmux send-keys -l -t <target> <text>',
      example: 'tmux send-keys -l -t dev:1.0 "echo hello"\ntmux send-keys -t dev:1.0 C-m\n\n# 对比：不加 -l 时 C-m 会被解析为回车\ntmux send-keys -t dev:1.0 "C-m"',
      tags: ['send-keys', '字面', '文本', '自动化']
    },
    {
      cmd: 'tmux capture-pane -p',
      title: '抓取面板内容',
      cat: '常用片段',
      desc: '把面板当前可见内容或历史输出打印出来，便于脚本检查运行状态。',
      usage: 'tmux capture-pane -p -t <target>',
      example: 'tmux capture-pane -p -t dev:1.0\ntmux capture-pane -p -S -200 -t dev:1.0\ntmux capture-pane -p -t dev:1.0 > /tmp/pane.txt',
      tags: ['capture-pane', '抓取', '输出', '脚本']
    },
    {
      cmd: 'tmux wait-for <channel>',
      title: '跨会话等待与通知',
      cat: '常用片段',
      desc: '一个会话阻塞等待频道信号，另一个会话用 -S 发送信号，实现脚本同步。',
      usage: 'tmux wait-for <channel> | tmux wait-for -S <channel>',
      example: '# 会话 A 等待\ntmux wait-for build-done\n\n# 会话 B 完成后通知\ntmux wait-for -S build-done\n\n# 常用于串起多个 tmux 脚本步骤',
      tags: ['wait-for', '同步', '频道', '脚本']
    },
    {
      cmd: 'tmux display-message -p "<format>"',
      title: '格式化输出信息',
      cat: '常用片段',
      desc: '用 -p 把格式字符串直接打印到 stdout，可获取会话、窗口、面板的各种属性。',
      usage: 'tmux display-message -p "<format>"',
      example: 'tmux display-message -p "#{session_name}:#{window_index}.#{pane_index}"\ntmux display-message -p "#{pane_current_path}"\ntmux display-message -p "#{client_width}x#{client_height}"',
      tags: ['display-message', '格式', '输出', '脚本']
    },
    {
      cmd: 'Ctrl+b Alt+方向键',
      title: '大幅调整面板大小',
      cat: '面板',
      desc: '按住 Alt 再按方向键，一次调整 5 格；按住 Ctrl+Alt 则按 1 格微调，比 Ctrl+方向键更省力。',
      usage: 'Ctrl+b Alt+←/→/↑/↓',
      example: 'Ctrl+b Alt+←\nCtrl+b Alt+→\n\n# 更精细的 1 格调整\nCtrl+b Ctrl+Alt+↑\n\n# 命令行等价\ntmux resize-pane -L 5',
      tags: ['resize-pane', 'Alt', '调整', '面板', '大小']
    },
    {
      cmd: 'set -g escape-time 10',
      title: '降低 ESC 延迟',
      cat: '配置',
      desc: 'tmux 默认等待 500ms 判断 ESC 序列，导致 Vim 中按 Esc 有明显延迟，改成 10ms 即可。',
      usage: 'set -g escape-time 10',
      example: '# ~/.tmux.conf\nset -g escape-time 10\n\n# 立即生效\ntmux set -g escape-time 10\n\n# 验证当前值\ntmux show-options -g escape-time',
      tags: ['escape-time', 'ESC', 'vim', '延迟', '配置']
    },
    {
      cmd: 'Ctrl+b $',
      title: '重命名当前会话',
      cat: '会话',
      desc: '在当前会话内直接输入新名字并回车，等价于 tmux rename-session。',
      usage: 'Ctrl+b $',
      example: 'Ctrl+b $\n# 输入新名字后回车\n\n# 命令行\ntmux rename-session work\n\n# 确认会话名\ntmux display-message -p "#{session_name}"',
      tags: ['重命名', '会话', 'rename-session', '$']
    },
    {
      cmd: 'tmux list-sessions -f <filter>',
      title: '按条件筛选会话',
      cat: '会话',
      desc: '用 -f 过滤会话列表，-F 控制输出格式，可只列出已附加或指定用户的会话。',
      usage: 'tmux list-sessions [-f <条件>] [-F <格式>]',
      example: '# 只列出已附加的会话\ntmux list-sessions -f "#{!=:#{session_attached},0}"\n\n# 只输出会话名\ntmux list-sessions -F "#{session_name}"\n\n# 简写\ntmux ls -f "#{session_windows} > 3"',
      tags: ['list-sessions', 'filter', '筛选', '会话', 'format']
    },
    {
      cmd: 'Ctrl+b w',
      title: '打开窗口列表',
      cat: '窗口',
      desc: '弹出可交互的窗口列表，方向键选择、回车跳转，x 可关闭选中窗口。',
      usage: 'Ctrl+b w',
      example: 'Ctrl+b w\n# 方向键选择窗口，回车跳转\n\n# 命令行\ntmux choose-tree -w\n\n# 只看当前会话的窗口\ntmux choose-window',
      tags: ['窗口列表', 'choose-tree', 'choose-window', 'w']
    },
    {
      cmd: 'Ctrl+b &',
      title: '关闭当前窗口',
      cat: '窗口',
      desc: '关闭当前窗口并退出其中的所有面板，会弹出确认提示，按 y 确认。',
      usage: 'Ctrl+b &',
      example: 'Ctrl+b &\n# 按 y 确认关闭\n\n# 命令行\ntmux kill-window\n\n# 关闭除当前外的窗口\ntmux kill-window -a',
      tags: ['关闭', '窗口', 'kill-window', '&']
    },
    {
      cmd: 'tmux display-panes -d <ms>',
      title: '显示面板编号',
      cat: '面板',
      desc: '在每个面板中央显示编号和尺寸，-d 指定显示时长（毫秒），按编号可直接跳转。',
      usage: 'tmux display-panes [-d <毫秒>]',
      example: 'tmux display-panes\n\n# 显示 2 秒\ntmux display-panes -d 2000\n\n# 会话内快捷键\nCtrl+b q',
      tags: ['display-panes', '编号', '面板', 'q']
    },
    {
      cmd: 'tmux-continuum',
      title: '自动保存与恢复会话',
      cat: '常用片段',
      desc: 'continuum 基于 resurrect 定时自动保存会话，并在 tmux 启动时自动恢复，几乎不用手动操作。',
      usage: 'set -g @plugin "tmux-plugins/tmux-continuum"',
      example: '# ~/.tmux.conf\nset -g @plugin "tmux-plugins/tmux-continuum"\nset -g @continuum-restore on\nset -g @continuum-save-interval 15\nset -g @continuum-boot on\n\n# 安装插件后重载\ntmux source-file ~/.tmux.conf',
      tags: ['continuum', '自动保存', '恢复', '插件', 'resurrect']
    }
  ];

  window.TmuxData = { CATS: CATS, COMMANDS: COMMANDS };
})();
