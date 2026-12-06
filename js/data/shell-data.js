/* shell.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 shell.js 之前载入，挂到 window.ShellData。
 * 兼顾「Bash/Zsh 脚本语法」与「常用 Shell 命令」两类内容。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '基础语法', '变量与参数', '条件判断', '循环', '函数', '数组',
    '字符串处理', '重定向与管道', '进程与作业', '脚本健壮性', '调试',
    '常用命令', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: '#!/usr/bin/env bash',
      title: '脚本开头（shebang）',
      cat: '基础语法',
      desc: '指定脚本使用的解释器。用 env 查找 PATH 中的 bash，可移植性比写死 /bin/bash 更好。脚本需要可执行权限（chmod +x）。',
      usage: '#!/usr/bin/env bash',
      example: '#!/usr/bin/env bash\nset -euo pipefail\n\necho "hello"\n\n# 保存为 hello.sh 后：\nchmod +x hello.sh\n./hello.sh',
      tags: ['shebang', '解释器', '脚本', 'bash']
    },
    {
      cmd: 'set -euo pipefail',
      title: '开启严格模式',
      cat: '脚本健壮性',
      desc: '-e 命令失败即退出；-u 使用未定义变量报错；-o pipefail 管道中任一命令失败则整体失败。生产脚本建议开头就加。',
      usage: 'set -euo pipefail',
      example: '#!/usr/bin/env bash\nset -euo pipefail\n\n# 临时关闭某个检查\nset +e\nsome_command\nstatus=$?\nset -e',
      tags: ['严格模式', 'pipefail', '错误处理', 'set']
    },
    {
      cmd: 'set -x',
      title: '打印执行的命令',
      cat: '调试',
      desc: '打开调试输出，执行每条命令前打印展开后的命令。用 set +x 关闭；也可用 bash -x script.sh 临时调试。',
      usage: 'set -x / set +x',
      example: 'set -x\ncp "$src" "$dst"\nset +x\n\n# 自定义调试前缀\nPS4="+ ${BASH_SOURCE}:${LINENO}: "\nset -x',
      tags: ['调试', 'xtrace', 'set', 'PS4']
    },
    {
      cmd: 'bash -n',
      title: '语法检查',
      cat: '调试',
      desc: '只解析脚本、不执行，用于检查语法错误。配合 shellcheck 可发现更多问题。',
      usage: 'bash -n script.sh',
      example: 'bash -n deploy.sh\n# 没有输出表示语法通过\n\nshellcheck deploy.sh\n# 静态检查常见坑',
      tags: ['语法检查', 'bash', 'shellcheck']
    },
    {
      cmd: 'bash -x script.sh',
      title: '执行时跟踪脚本',
      cat: '调试',
      desc: '不修改脚本内容，直接以跟踪模式运行，逐行打印展开后的命令，适合临时定位问题。',
      usage: 'bash -x script.sh [参数]',
      example: 'bash -x deploy.sh\n# 逐行打印执行的命令\n\nbash -x deploy.sh 2> trace.log\n# 跟踪输出重定向到文件，避免刷屏\n\nbash -x -c "echo $HOME"\n# 调试单条命令',
      tags: ['调试', 'xtrace', 'bash', '跟踪']
    },
    {
      cmd: 'set -v',
      title: '打印读入的原始行',
      cat: '调试',
      desc: 'verbose 模式，在读取每一行输入时原样打印，不展开变量；常与 set -x 配合区分「读到了什么」和「执行了什么」。',
      usage: 'set -v / set +v',
      example: 'set -v\nfor f in *.txt; do\n  echo "$f"\ndone\nset +v\n\n# 同时看读入与展开\nset -vx\n./run.sh\nset +vx',
      tags: ['调试', 'verbose', 'set', '跟踪']
    },
    {
      cmd: 'set -E / trap ERR',
      title: '捕获错误并打印位置',
      cat: '调试',
      desc: 'set -E 让 ERR trap 在函数和子 shell 中继承，配合 trap 可在出错时打印行号与命令，快速定位失败点。',
      usage: 'set -E; trap \'...\' ERR',
      example: 'set -E\ntrap \'echo "FAIL line $LINENO: $BASH_COMMAND" >&2\' ERR\n\nfalse\n# 输出 FAIL line 4: false\n\n# 带函数调用栈\ntrap \'echo "ERR at ${FUNCNAME[1]:-main}:$LINENO"\' ERR',
      tags: ['调试', 'trap', 'ERR', '错误处理', '行号']
    },
    {
      cmd: 'shellcheck',
      title: 'Shell 静态检查',
      cat: '调试',
      desc: '静态分析脚本，发现引用未定义变量、未加引号、误用 test 等常见坑；可集成到 CI 与编辑器。',
      usage: 'shellcheck [选项] script.sh',
      example: 'shellcheck deploy.sh\n\nshellcheck -S warning *.sh\n# 只报告 warning 及以上\n\nshellcheck -f gcc deploy.sh\n# 输出 GCC 风格，便于编辑器跳转\n\n# 忽略某条规则\nshellcheck -e SC2086 deploy.sh',
      tags: ['shellcheck', '静态检查', 'lint', '调试']
    },
    {
      cmd: 'declare -p',
      title: '查看变量实际值',
      cat: '调试',
      desc: '打印变量的类型与带引号的值，能看清空格、换行和数组结构，比 echo 更适合排查变量异常。',
      usage: 'declare -p VAR [VAR...]',
      example: 'name="a b  c"\necho $name\n# a b c（空格被合并）\ndeclare -p name\n# declare -- name="a b  c"\n\ndeclare -p arr\n# declare -a arr=([0]="x" [1]="y")',
      tags: ['declare', '变量', '调试', '数组']
    },
    {
      cmd: 'VAR=value',
      title: '变量赋值',
      cat: '变量与参数',
      desc: '等号两边不能有空格。值默认按字符串处理；需要命令结果用 $(...)，需要算术用 $((...))。',
      usage: 'NAME=value',
      example: 'name="world"\ncount=3\nfiles=$(ls)\nsum=$((1 + 2))\n\necho "hello $name"\necho "sum=$sum"',
      tags: ['变量', '赋值', '字符串', '算术']
    },
    {
      cmd: 'export',
      title: '导出环境变量',
      cat: '变量与参数',
      desc: '把变量放入环境，传给子进程。只在当前 shell 生效；永久生效需写入 ~/.bashrc、~/.zshrc 或 /etc/profile。',
      usage: 'export NAME=value',
      example: 'export PATH="$HOME/bin:$PATH"\nexport APP_ENV=prod\n\n# 查看已导出的变量\nenv | grep APP_',
      tags: ['环境变量', 'export', 'PATH', '子进程']
    },
    {
      cmd: 'readonly / declare -r',
      title: '只读变量',
      cat: '变量与参数',
      desc: '声明后不能修改，适合配置常量。重复赋值会报错。',
      usage: 'readonly NAME=value',
      example: 'readonly BASE_DIR="/opt/app"\nreadonly MAX_RETRY=3\n\n# 下面这行会报错\n# BASE_DIR="/tmp"',
      tags: ['只读', '常量', 'readonly', 'declare']
    },
    {
      cmd: 'local',
      title: '函数内局部变量',
      cat: '函数',
      desc: '在函数内部声明局部变量，避免污染全局作用域。只能在函数内使用。',
      usage: 'local NAME=value',
      example: 'greet() {\n  local name="$1"\n  echo "hello $name"\n}\n\ngreet world',
      tags: ['函数', '局部变量', 'local', '作用域']
    },
    {
      cmd: '$1 $@ $# $? $$ $!',
      title: '常用特殊参数',
      cat: '变量与参数',
      desc: '$1..$9 位置参数；$@ 所有参数（逐个）；$* 所有参数（合并）；$# 参数个数；$? 上条命令退出码；$$ 当前进程 PID；$! 最近后台进程 PID。',
      usage: 'echo "$1" "$@" "$#" "$?" "$$" "$!"',
      example: 'echo "脚本名: $0"\necho "参数个数: $#"\necho "全部参数: $@"\n\nls /nope\n echo "上条退出码: $?"',
      tags: ['位置参数', '退出码', 'PID', '参数']
    },
    {
      cmd: '${VAR:-default}',
      title: '参数默认值与校验',
      cat: '变量与参数',
      desc: ':- 未设置或为空时用默认值；:= 同时赋值；:+ 已设置时替换；:? 未设置时报错退出。适合读取配置。',
      usage: '${VAR:-default} / ${VAR:=default} / ${VAR:?msg}',
      example: 'port="${PORT:-8080}"\n: "${APP_ENV:?APP_ENV 未设置}"\n\necho "port=$port"\n\n# 允许空值但必须有定义\nname="${NAME-default}"',
      tags: ['默认值', '参数展开', '校验', '配置']
    },
    {
      cmd: '${VAR#pattern} ${VAR%pattern}',
      title: '前后缀裁剪',
      cat: '字符串处理',
      desc: '# 从头删除最短匹配，## 最长匹配；% 从尾删除最短匹配，%% 最长匹配。常用于去掉路径前缀/扩展名。',
      usage: '${VAR#pattern} / ${VAR##pattern} / ${VAR%pattern} / ${VAR%%pattern}',
      example: 'file="/tmp/archive.tar.gz"\necho "${file##*/}"   # archive.tar.gz\necho "${file%%.*}"    # /tmp/archive\necho "${file%.*}"     # /tmp/archive.tar\necho "${file#*/}"     # tmp/archive.tar.gz',
      tags: ['字符串', '裁剪', '路径', '后缀']
    },
    {
      cmd: '${VAR/old/new}',
      title: '字符串替换',
      cat: '字符串处理',
      desc: '替换第一个匹配；${VAR//old/new} 替换全部；${VAR/#old/new} 只匹配开头；${VAR/%old/new} 只匹配结尾。',
      usage: '${VAR/old/new} / ${VAR//old/new}',
      example: 's="a-b-c"\necho "${s/-/_}"    # a_b-c\necho "${s//-/_}"   # a_b_c\necho "${s/#a/A}"   # A-b-c\necho "${s/%c/C}"   # a-b-C',
      tags: ['替换', '字符串', '参数展开']
    },
    {
      cmd: 'unset',
      title: '删除变量或函数',
      cat: '变量与参数',
      desc: '删除变量；-f 删除函数；-v 只删除变量。删除不存在的变量不报错。',
      usage: 'unset [-f] [-v] NAME',
      example: 'tmp="x"\nunset tmp\n\ngreet() { echo hi; }\nunset -f greet',
      tags: ['删除', '变量', '函数', 'unset']
    },
    {
      cmd: 'declare -a / -A / -i',
      title: '声明数组与整数',
      cat: '数组',
      desc: '-a 索引数组；-A 关联数组（键值对，bash 4+）；-i 整数变量；-p 打印声明。',
      usage: 'declare -a arr / declare -A map / declare -i n',
      example: 'declare -a arr=(one two three)\ndeclare -A map=([host]=localhost [port]=8080)\ndeclare -i n=1+2\n\necho "${arr[1]}"\necho "${map[host]}:${map[port]}"\necho "$n"',
      tags: ['数组', '关联数组', '整数', 'declare']
    },
    {
      cmd: 'if ... then ... fi',
      title: '条件分支',
      cat: '条件判断',
      desc: '按退出码判断：0 为真。可配合 elif/else。条件命令与 then 之间可用分号或换行。',
      usage: 'if COND; then ...; elif COND; then ...; else ...; fi',
      example: 'if [ -f "$file" ]; then\n  echo "文件存在"\nelif [ -d "$file" ]; then\n  echo "是目录"\nelse\n  echo "不存在"\nfi',
      tags: ['if', '条件', '分支', '退出码']
    },
    {
      cmd: '[ ] / test',
      title: 'POSIX 条件测试',
      cat: '条件判断',
      desc: '可移植的条件测试。注意 [ 后和 ] 前必须有空格；字符串比较用 = / !=；数字用 -eq/-ne/-lt/-le/-gt/-ge。',
      usage: '[ EXPR ] / test EXPR',
      example: '[ -f file.txt ] && echo yes\n[ "$a" = "$b" ] || echo diff\n[ "$n" -gt 10 ] && echo big\n[ -z "$s" ] && echo empty',
      tags: ['test', '条件', '文件测试', '数字比较']
    },
    {
      cmd: '[[ ]]',
      title: 'Bash 扩展条件测试',
      cat: '条件判断',
      desc: '支持 && ||、模式匹配 =~、通配符 ==，且不做单词拆分，变量一般无需加引号。仅 bash/zsh 可用。',
      usage: '[[ EXPR ]]',
      example: 'if [[ "$name" == *.log ]]; then echo log; fi\nif [[ "$s" =~ ^[0-9]+$ ]]; then echo number; fi\nif [[ -f "$f" && -r "$f" ]]; then echo readable; fi',
      tags: ['条件', 'bash', '正则', '模式匹配']
    },
    {
      cmd: 'case ... esac',
      title: '多分支匹配',
      cat: '条件判断',
      desc: '按模式匹配分支，支持通配符；每个分支以 ;; 结束。适合处理参数、文件类型等。',
      usage: 'case "$VAR" in pattern) ...;; *) ...;; esac',
      example: 'case "$1" in\n  start|up) echo start ;;\n  stop|down) echo stop ;;\n  *.log) echo "log file" ;;\n  *) echo "usage: $0 start|stop" ;;\nesac',
      tags: ['case', '分支', '通配符', '参数']
    },
    {
      cmd: '(( ))',
      title: '算术条件与运算',
      cat: '条件判断',
      desc: '在 bash 中进行整数运算并返回退出码。支持 C 风格运算符；非 0 结果为真。',
      usage: '(( EXPR ))',
      example: 'n=5\nif (( n > 3 )); then echo big; fi\n(( n++ ))\necho "$n"\n\n(( total = n * 2 ))\necho "$total"',
      tags: ['算术', '条件', '整数', 'bash']
    },
    {
      cmd: 'for i in ...',
      title: '遍历循环',
      cat: '循环',
      desc: '遍历列表、数组或命令输出。列表为空时循环不执行；遍历命令输出时注意按空白拆分。',
      usage: 'for VAR in LIST; do ...; done',
      example: 'for f in *.log; do\n  echo "$f"\ndone\n\nfor i in $(seq 1 3); do\n  echo "$i"\ndone\n\nfor x in "${arr[@]}"; do echo "$x"; done',
      tags: ['for', '循环', '遍历', '数组']
    },
    {
      cmd: 'for ((i=0; i<n; i++))',
      title: 'C 风格计数循环',
      cat: '循环',
      desc: 'bash 支持的算术 for 循环，适合固定次数或下标遍历。',
      usage: 'for ((init; cond; step)); do ...; done',
      example: 'for ((i = 0; i < 5; i++)); do\n  echo "$i"\ndone\n\nfor ((i = ${#arr[@]} - 1; i >= 0; i--)); do\n  echo "${arr[$i]}"\ndone',
      tags: ['for', '计数', '循环', '算术']
    },
    {
      cmd: 'while / until',
      title: '条件循环',
      cat: '循环',
      desc: 'while 条件为真时循环；until 条件为假时循环。常配合 read 逐行处理文件。',
      usage: 'while COND; do ...; done',
      example: 'i=0\nwhile (( i < 3 )); do\n  echo "$i"\n  ((i++))\ndone\n\nuntil [ -f done ]; do\n  sleep 1\ndone',
      tags: ['while', 'until', '循环', 'read']
    },
    {
      cmd: 'while IFS= read -r line',
      title: '逐行读取文件',
      cat: '常用片段',
      desc: '安全读取每一行：IFS= 保留行首尾空白，-r 禁止反斜杠转义。不要用 for line in $(cat file)（会按空白拆分）。',
      usage: 'while IFS= read -r line; do ...; done < file',
      example: 'while IFS= read -r line; do\n  echo "line: $line"\ndone < input.txt\n\n# 处理最后一行没有换行符的情况\nwhile IFS= read -r line || [ -n "$line" ]; do\n  echo "$line"\ndone < input.txt',
      tags: ['read', '逐行', '文件', 'IFS']
    },
    {
      cmd: 'select ... in ...',
      title: '交互式菜单',
      cat: '循环',
      desc: '生成编号菜单，把用户选择存入变量；输入无效时重复提示。适合简单交互脚本。',
      usage: 'select VAR in LIST; do ...; done',
      example: 'select env in dev test prod; do\n  case "$env" in\n    dev|test|prod) echo "deploy $env"; break ;;\n    *) echo "invalid" ;;\n  esac\ndone',
      tags: ['select', '菜单', '交互', '循环']
    },
    {
      cmd: 'break / continue',
      title: '跳出与继续循环',
      cat: '循环',
      desc: 'break 跳出当前循环（可带层数，如 break 2）；continue 跳过本次进入下一次。',
      usage: 'break [n] / continue [n]',
      example: 'for i in 1 2 3 4; do\n  [ "$i" = 2 ] && continue\n  [ "$i" = 4 ] && break\n  echo "$i"\ndone',
      tags: ['break', 'continue', '循环控制']
    },
    {
      cmd: 'function name() { ... }',
      title: '定义函数',
      cat: '函数',
      desc: '两种写法：name() { ... } 或 function name { ... }。函数参数用 $1/$@ 获取；return 只能返回 0-255 的状态码，输出用 echo。',
      usage: 'name() { ...; }',
      example: 'log() {\n  local level="$1"; shift\n  printf "[%s] %s\\n" "$level" "$*"\n}\n\nlog INFO "started"\nlog ERROR "failed"',
      tags: ['函数', '参数', 'return', 'local']
    },
    {
      cmd: 'return',
      title: '函数返回值',
      cat: '函数',
      desc: '返回 0-255 的退出状态码，0 表示成功。需要返回字符串或数字时用 echo 输出并 command substitution 接收。',
      usage: 'return [n]',
      example: 'is_root() {\n  [ "$(id -u)" -eq 0 ]\n}\n\nif is_root; then echo root; fi\n\nget_port() { echo 8080; }\nport=$(get_port)',
      tags: ['return', '函数', '退出码', '状态']
    },
    {
      cmd: 'arr=(a b c)',
      title: '定义与访问数组',
      cat: '数组',
      desc: '索引数组用空格分隔；${arr[0]} 取元素；${arr[@]} 展开全部；${#arr[@]} 取长度。',
      usage: 'arr=(a b c)',
      example: 'arr=(one two three)\necho "${arr[0]}"\necho "${arr[@]}"\necho "${#arr[@]}"\n\narr+=(four)\nfor x in "${arr[@]}"; do echo "$x"; done',
      tags: ['数组', '索引', '长度', '遍历']
    },
    {
      cmd: '${arr[@]:1:2}',
      title: '数组切片与追加',
      cat: '数组',
      desc: '${arr[@]:start:length} 取切片；arr+=(x) 追加；unset "arr[i]" 删除元素（索引不重排）。',
      usage: '${arr[@]:start:length}',
      example: 'arr=(a b c d e)\necho "${arr[@]:1:2}"   # b c\necho "${arr[@]: -2}"   # d e\n\narr+=(f)\nunset "arr[0]"',
      tags: ['数组', '切片', '追加', 'unset']
    },
    {
      cmd: 'declare -A map',
      title: '关联数组',
      cat: '数组',
      desc: 'bash 4+ 支持键值对。用 [key]=value 赋值，${map[key]} 取值，${!map[@]} 取所有键。',
      usage: 'declare -A map=([k]=v ...)',
      example: 'declare -A conf\nconf[host]=localhost\nconf[port]=8080\n\necho "${conf[host]}:${conf[port]}"\nfor k in "${!conf[@]}"; do echo "$k=${conf[$k]}"; done',
      tags: ['关联数组', 'map', '键值', 'declare']
    },
    {
      cmd: 'printf',
      title: '格式化输出',
      cat: '字符串处理',
      desc: '比 echo 更可控：支持格式串、宽度、精度、转义。推荐脚本输出用 printf，避免 echo -e 的平台差异。',
      usage: 'printf FORMAT [ARGS...]',
      example: 'printf "%s\\n" "hello"\nprintf "%-10s %5d\\n" "name" 42\nprintf "%.2f\\n" 3.14159\nprintf "%s\\n" "${arr[@]}"',
      tags: ['printf', '格式化', '输出', '转义']
    },
    {
      cmd: 'echo -e',
      title: '输出与转义',
      cat: '字符串处理',
      desc: 'echo 输出文本；-e 解释 \\n、\\t 等转义；-n 不换行。不同 shell 行为略有差异，复杂场景优先 printf。',
      usage: 'echo [-neE] TEXT',
      example: 'echo "hello"\necho -n "no newline"\necho -e "a\\tb\\nc"\n\necho "path: $PATH"',
      tags: ['echo', '输出', '转义', '换行']
    },
    {
      cmd: 'tr',
      title: '字符替换与删除',
      cat: '字符串处理',
      desc: '按字符（不是字符串）转换或删除。常用于大小写转换、删除回车、压缩空白。',
      usage: 'tr [OPTION] SET1 [SET2]',
      example: 'echo "abc" | tr a-z A-Z\ntr -d "\\r" < win.txt > unix.txt\ntr -s " " < in.txt\ncat file | tr -cd "0-9"',
      tags: ['tr', '字符', '替换', '删除']
    },
    {
      cmd: 'cut',
      title: '按列截取',
      cat: '字符串处理',
      desc: '-d 指定分隔符，-f 指定字段；-c 按字符位置。适合简单 CSV/日志字段提取。',
      usage: 'cut -d DELIM -f LIST [file]',
      example: 'cut -d: -f1 /etc/passwd\ncut -d, -f1,3 data.csv\necho "a:b:c" | cut -d: -f2\necho "abcdef" | cut -c1-3',
      tags: ['cut', '字段', '分隔符', '列']
    },
    {
      cmd: 'sed',
      title: '流式文本编辑',
      cat: '字符串处理',
      desc: '按行进行替换、删除、插入等。默认输出到 stdout，-i 直接改文件（建议先备份）。',
      usage: 'sed [OPTION] SCRIPT [file]',
      example: 'sed "s/old/new/" file\nsed "s/old/new/g" file\nsed -i.bak "s/foo/bar/g" file\nsed -n "1,5p" file\nsed "/^#/d" file',
      tags: ['sed', '替换', '删除', '文本']
    },
    {
      cmd: 'awk',
      title: '按字段处理文本',
      cat: '字符串处理',
      desc: '强大的按行/字段处理工具。$1、$2 表示字段，NR 行号，NF 字段数，-F 指定分隔符。',
      usage: 'awk [OPTION] PROGRAM [file]',
      example: 'awk "{print $1}" file\nawk -F: "{print $1, $3}" /etc/passwd\nawk -F, "NR>1 {sum+=$2} END {print sum}" data.csv\nawk "length($0) > 80" file',
      tags: ['awk', '字段', '统计', '文本']
    },
    {
      cmd: 'grep',
      title: '按模式搜索',
      cat: '常用命令',
      desc: '-r 递归；-i 忽略大小写；-n 显示行号；-v 反向匹配；-E 扩展正则；-l 只列文件名；--include 限定文件。',
      usage: 'grep [OPTION] PATTERN [FILE...]',
      example: 'grep -rn "TODO" src/\ngrep -i "error" app.log\ngrep -v "^#" config.ini\ngrep -E "error|warn" app.log\ngrep -rl "foo" --include="*.js" .',
      tags: ['grep', '搜索', '正则', '日志']
    },
    {
      cmd: 'sort / uniq',
      title: '排序与去重',
      cat: '字符串处理',
      desc: 'sort -n 数字排序，-r 倒序，-k 指定列，-u 去重；uniq 只能处理相邻重复行，通常先 sort。',
      usage: 'sort [OPTION] [file] | uniq [OPTION]',
      example: 'sort file\nsort -n numbers.txt\nsort -t: -k3 -n /etc/passwd\nsort file | uniq\nsort file | uniq -c | sort -nr | head',
      tags: ['sort', 'uniq', '排序', '去重']
    },
    {
      cmd: 'wc',
      title: '统计行数/词数/字节',
      cat: '常用命令',
      desc: '-l 行数；-w 词数；-c 字节数；-m 字符数。常配合管道统计。',
      usage: 'wc [-lwc] [file]',
      example: 'wc -l file.txt\nwc -l < file.txt\ngrep -c "error" app.log\nfind . -name "*.js" | wc -l',
      tags: ['wc', '统计', '行数', '字数']
    },
    {
      cmd: 'xargs',
      title: '把输入变成参数',
      cat: '常用命令',
      desc: '把 stdin 按空白/换行拆成参数传给命令。-0 配合 find -print0 处理含空格文件名；-n 控制每次参数个数；-P 并行。',
      usage: 'xargs [OPTION] COMMAND',
      example: 'find . -name "*.log" -print0 | xargs -0 rm\nprintf "%s\\n" a b c | xargs -n1 echo\ngrep -rl "foo" . | xargs sed -i "s/foo/bar/g"\nseq 1 10 | xargs -n1 -P4 echo',
      tags: ['xargs', '参数', '批量', '并行']
    },
    {
      cmd: '> >> <',
      title: '输入输出重定向',
      cat: '重定向与管道',
      desc: '> 覆盖写；>> 追加；< 读入；2> 错误输出；&> 全部输出。重定向顺序很重要。',
      usage: 'cmd > file / cmd >> file / cmd < file',
      example: 'echo hi > out.txt\necho more >> out.txt\nsort < names.txt\ncmd 2> err.log\ncmd > all.log 2>&1',
      tags: ['重定向', 'stdout', 'stderr', '文件']
    },
    {
      cmd: '2>&1 / &>',
      title: '合并标准输出与错误',
      cat: '重定向与管道',
      desc: '2>&1 把 stderr 指向当前 stdout；&> 是 bash 简写。顺序错误（如 2>&1 > file）会导致错误仍输出到终端。',
      usage: 'cmd > file 2>&1',
      example: 'cmd > out.log 2>&1\ncmd &> out.log\ncmd 2>&1 | tee all.log\n\n# 丢弃全部输出\ncmd > /dev/null 2>&1',
      tags: ['stderr', 'stdout', '重定向', '日志']
    },
    {
      cmd: '<<EOF',
      title: 'Here Document',
      cat: '重定向与管道',
      desc: '把一段文本作为标准输入。<<- 允许行首 Tab 缩进；给分隔符加引号（<<\'EOF\'）可禁止变量展开。',
      usage: 'cmd <<EOF ... EOF',
      example: 'cat <<EOF\nhello $USER\nEOF\n\ncat <<\'EOF\'\nliteral $USER\nEOF\n\nssh host <<EOF\nuptime\nEOF',
      tags: ['heredoc', '输入', '多行', '脚本']
    },
    {
      cmd: '<<<',
      title: 'Here String',
      cat: '重定向与管道',
      desc: '把单个字符串作为标准输入，等价于 echo "..." | cmd，但不会启动额外进程。',
      usage: 'cmd <<< "string"',
      example: 'grep foo <<< "foo bar"\nread -r a b <<< "one two"\necho "$a $b"\n\nbase64 -d <<< "aGVsbG8="',
      tags: ['herestring', '输入', '字符串', 'bash']
    },
    {
      cmd: '|',
      title: '管道',
      cat: '重定向与管道',
      desc: '把前一个命令的 stdout 接到后一个命令的 stdin。默认只有 stdout 进入管道，stderr 仍在终端。',
      usage: 'cmd1 | cmd2',
      example: 'ps aux | grep nginx\ncat access.log | awk "{print $1}" | sort | uniq -c | sort -nr | head\n\n# 同时捕获 stderr\ncmd 2>&1 | tee log',
      tags: ['管道', 'pipe', '组合', '过滤']
    },
    {
      cmd: 'tee',
      title: '同时输出到屏幕和文件',
      cat: '重定向与管道',
      desc: '把 stdin 写到 stdout 和文件；-a 追加。适合既要看日志又要留存。',
      usage: 'cmd | tee [-a] file',
      example: 'make 2>&1 | tee build.log\n./run.sh | tee -a run.log\necho hi | tee a.txt b.txt',
      tags: ['tee', '日志', '管道', '输出']
    },
    {
      cmd: '<(cmd) / >(cmd)',
      title: '进程替换',
      cat: '重定向与管道',
      desc: 'bash/zsh 特性，把命令输出伪装成文件描述符。适合 diff <(cmd1) <(cmd2) 或逐行处理。',
      usage: 'diff <(cmd1) <(cmd2)',
      example: 'diff <(sort a.txt) <(sort b.txt)\nwhile IFS= read -r line; do echo "$line"; done < <(find . -name "*.log")\n\n# 输出到进程\ntar czf >(gzip > out.tgz) dir',
      tags: ['进程替换', 'diff', 'bash', '文件描述符']
    },
    {
      cmd: '&',
      title: '后台运行',
      cat: '进程与作业',
      desc: '命令末尾加 & 放入后台，shell 立即返回。配合 wait 等待；长时间运行用 nohup 或 systemd。',
      usage: 'cmd &',
      example: 'sleep 10 &\npid=$!\necho "pid=$pid"\nwait "$pid"\necho "done"',
      tags: ['后台', 'job', 'PID', 'wait']
    },
    {
      cmd: 'jobs / fg / bg',
      title: '作业控制',
      cat: '进程与作业',
      desc: 'jobs 查看当前 shell 的作业；fg %1 调回前台；bg %1 让暂停的作业在后台继续；Ctrl+Z 暂停。',
      usage: 'jobs / fg %n / bg %n',
      example: 'sleep 100 &\njobs\nfg %1\n# Ctrl+Z 暂停后\nbg %1',
      tags: ['jobs', 'fg', 'bg', '作业']
    },
    {
      cmd: 'wait',
      title: '等待后台任务',
      cat: '进程与作业',
      desc: '等待指定 PID 或全部后台作业结束，并返回其退出码。并发脚本常用。',
      usage: 'wait [PID...]',
      example: 'cmd1 &\np1=$!\ncmd2 &\np2=$!\nwait "$p1"\nwait "$p2"\necho "all done"',
      tags: ['wait', '后台', '并发', '退出码']
    },
    {
      cmd: 'nohup',
      title: '退出终端后继续运行',
      cat: '进程与作业',
      desc: '忽略 SIGHUP，终端关闭后进程继续。通常配合 & 和输出重定向；生产环境优先用 systemd/supervisor。',
      usage: 'nohup cmd > out.log 2>&1 &',
      example: 'nohup python app.py > app.log 2>&1 &\necho $!\n\n# 查看是否还在运行\nps -p <pid>',
      tags: ['nohup', '后台', '长期运行', '日志']
    },
    {
      cmd: 'trap',
      title: '捕获信号与清理',
      cat: '脚本健壮性',
      desc: '在收到信号或退出时执行清理。常见：trap cleanup EXIT；trap "echo interrupted" INT TERM。',
      usage: 'trap COMMAND SIGNAL...',
      example: 'cleanup() {\n  rm -f "$tmpfile"\n}\ntrap cleanup EXIT\n\ntrap "echo bye; exit 130" INT TERM',
      tags: ['trap', '信号', '清理', 'EXIT']
    },
    {
      cmd: 'timeout',
      title: '限制命令运行时间',
      cat: '进程与作业',
      desc: '超时后发送信号并返回 124。适合避免脚本卡死；-s 指定信号，-k 指定强制杀死等待时间。',
      usage: 'timeout [OPTION] DURATION COMMAND',
      example: 'timeout 5s curl -s https://example.com\ntimeout -k 2 10 ./slow.sh\n\nif ! timeout 3 ping -c1 host; then\n  echo "unreachable"\nfi',
      tags: ['timeout', '超时', '信号', '限制']
    },
    {
      cmd: 'mktemp',
      title: '创建临时文件/目录',
      cat: '脚本健壮性',
      desc: '安全生成唯一临时路径。文件用 mktemp，目录用 mktemp -d；记得 trap 清理。',
      usage: 'mktemp [OPTION] [TEMPLATE]',
      example: 'tmpfile=$(mktemp)\ntmpdir=$(mktemp -d)\ntrap "rm -rf $tmpdir $tmpfile" EXIT\n\necho data > "$tmpfile"',
      tags: ['临时文件', 'mktemp', '清理', '安全']
    },
    {
      cmd: 'getopts',
      title: '解析命令行选项',
      cat: '脚本健壮性',
      desc: 'POSIX 选项解析。字符串中带冒号表示该选项需要参数；OPTARG 取参数值，OPTIND 为当前索引。',
      usage: 'getopts "ab:c" opt',
      example: 'while getopts "f:o:v" opt; do\n  case "$opt" in\n    f) input="$OPTARG" ;;\n    o) output="$OPTARG" ;;\n    v) verbose=1 ;;\n    *) echo "usage: $0 -f in -o out [-v]"; exit 2 ;;\n  esac\ndone\nshift $((OPTIND - 1))',
      tags: ['getopts', '参数解析', '选项', 'OPTARG']
    },
    {
      cmd: 'shift',
      title: '移动位置参数',
      cat: '变量与参数',
      desc: '把位置参数左移，$2 变 $1。常用于逐个处理参数或 getopts 后跳过已解析选项。',
      usage: 'shift [n]',
      example: 'while [ "$#" -gt 0 ]; do\n  echo "arg: $1"\n  shift\ndone\n\n# getopts 之后\nshift $((OPTIND - 1))',
      tags: ['shift', '位置参数', '参数', 'getopts']
    },
    {
      cmd: 'command -v',
      title: '判断命令是否存在',
      cat: '常用片段',
      desc: '比 which 更可移植，能识别函数、别名和内置命令。存在返回 0。',
      usage: 'command -v NAME',
      example: 'if command -v git >/dev/null 2>&1; then\n  echo "git installed"\nelse\n  echo "git missing"\nfi\n\nneed() { command -v "$1" >/dev/null 2>&1 || { echo "missing $1"; exit 1; }; }',
      tags: ['command', 'which', '依赖检查', '可移植']
    },
    {
      cmd: 'dirname / basename',
      title: '取目录与文件名',
      cat: '常用片段',
      desc: 'dirname 返回路径目录部分；basename 返回文件名，可去掉后缀。常用于拼接脚本自身路径。',
      usage: 'dirname PATH / basename PATH [SUFFIX]',
      example: 'path="/opt/app/bin/run.sh"\ndirname "$path"          # /opt/app/bin\nbasename "$path"         # run.sh\nbasename "$path" .sh     # run\n\nscript_dir=$(cd "$(dirname "$0")" && pwd)',
      tags: ['dirname', 'basename', '路径', '脚本目录']
    },
    {
      cmd: 'find',
      title: '查找文件',
      cat: '常用命令',
      desc: '按名称、类型、时间、大小查找；-exec 对结果执行命令；-print0 配合 xargs -0 处理空格。',
      usage: 'find PATH [EXPR]',
      example: 'find . -name "*.log"\nfind . -type f -mtime -7\nfind . -type f -size +100M\nfind . -name "*.tmp" -delete\nfind . -type f -print0 | xargs -0 grep -l "TODO"',
      tags: ['find', '查找', '文件', 'xargs']
    },
    {
      cmd: 'tar',
      title: '打包与解包',
      cat: '常用命令',
      desc: '-c 创建，-x 解包，-z gzip，-j bzip2，-f 指定文件，-v 显示过程，-C 指定目录。',
      usage: 'tar -czf out.tar.gz dir/',
      example: 'tar -czf app.tar.gz app/\ntar -xzf app.tar.gz\ntar -tzf app.tar.gz\ntar -xzf app.tar.gz -C /opt/\ntar -czf app.tar.gz --exclude="*.log" app/',
      tags: ['tar', '压缩', '解压', '打包']
    },
    {
      cmd: 'curl',
      title: 'HTTP 请求',
      cat: '常用命令',
      desc: '-X 方法，-H 请求头，-d 请求体，-o 保存，-L 跟随重定向，-s 静默，-f 失败返回错误码。',
      usage: 'curl [OPTION] URL',
      example: 'curl -s https://api.example.com/health\ncurl -X POST -H "Content-Type: application/json" -d "{\\"a\\":1}" https://api.example.com\ncurl -L -o file.zip https://example.com/file.zip\ncurl -I https://example.com',
      tags: ['curl', 'http', '请求', 'api']
    },
    {
      cmd: 'chmod',
      title: '修改权限',
      cat: '常用命令',
      desc: '数字模式如 755/644；符号模式 u+x、g-w、o=r。递归用 -R（谨慎）。',
      usage: 'chmod [OPTION] MODE FILE',
      example: 'chmod +x script.sh\nchmod 755 script.sh\nchmod 644 config.yml\nchmod -R u+rwX,go-w dir/\nchmod --reference=a.txt b.txt',
      tags: ['chmod', '权限', '755', '可执行']
    },
    {
      cmd: 'ps / pgrep',
      title: '查看进程',
      cat: '常用命令',
      desc: 'ps aux 查看全部进程；pgrep 按名称查 PID；-f 匹配完整命令行。',
      usage: 'ps aux / pgrep -af NAME',
      example: 'ps aux | grep nginx\npgrep -af python\npgrep -u "$USER" -a\nkill "$(pgrep -f app.py)"',
      tags: ['ps', 'pgrep', '进程', 'PID']
    },
    {
      cmd: 'df / du',
      title: '磁盘与目录占用',
      cat: '常用命令',
      desc: 'df -h 查看文件系统使用率；du -sh 查看目录总大小；du -h --max-depth=1 定位大目录。',
      usage: 'df -h / du -sh DIR',
      example: 'df -h\ndu -sh /var/log\ndu -h --max-depth=1 /var | sort -h\nfind /var -type f -size +500M',
      tags: ['df', 'du', '磁盘', '空间']
    },
    {
      cmd: 'ln',
      title: '创建链接',
      cat: '常用命令',
      desc: '默认创建硬链接；-s 创建符号链接；-f 覆盖；-n 不跟随目录链接。软链接可跨文件系统。',
      usage: 'ln [-s] TARGET LINK_NAME',
      example: 'ln -s /opt/app/current /usr/local/bin/app\nln -sf /opt/app/v2 /opt/app/current\nln file hardlink\nls -l /usr/local/bin/app',
      tags: ['ln', '软链接', '符号链接', '硬链接']
    },
    {
      cmd: 'head / tail',
      title: '查看文件头尾',
      cat: '常用命令',
      desc: 'head 默认前 10 行；tail 默认后 10 行；tail -f 实时跟踪日志，-n 指定行数。',
      usage: 'head [-n N] file / tail [-f] [-n N] file',
      example: 'head -n 20 app.log\ntail -n 50 app.log\ntail -f app.log\ntail -f app.log | grep ERROR',
      tags: ['head', 'tail', '日志', '跟踪']
    },
    {
      cmd: '$(...)',
      title: '命令替换',
      cat: '基础语法',
      desc: '执行命令并替换为其输出（去掉末尾换行）。推荐 $() 而不是反引号，便于嵌套。',
      usage: 'var=$(command)',
      example: 'now=$(date +%F)\nfiles=$(find . -name "*.log")\ncount=$(ls | wc -l)\n\n# 嵌套\nname=$(basename "$(pwd)")',
      tags: ['命令替换', 'subshell', '变量', 'date']
    },
    {
      cmd: '$((...))',
      title: '算术展开',
      cat: '基础语法',
      desc: '进行整数运算并返回结果。支持 + - * / % **、位运算、比较与自增。浮点运算需 awk/bc。',
      usage: 'result=$((expr))',
      example: 'a=5\nb=3\necho $((a + b))\necho $((a * b))\necho $((a > b ? a : b))\n\n# 浮点用 awk\nawk "BEGIN {printf \\"%.2f\\n\\", 1/3}"',
      tags: ['算术', '运算', '整数', '浮点']
    },
    {
      cmd: '( ) / { }',
      title: '子 shell 与命令组',
      cat: '基础语法',
      desc: '( ... ) 在子 shell 执行，变量和 cd 不影响父 shell；{ ...; } 在当前 shell 执行。',
      usage: '( commands ) / { commands; }',
      example: '( cd /tmp && ls )\necho "$PWD"\n\n{ echo a; echo b; } > out.txt\n\n# 子 shell 中修改变量不影响外部\nx=1\n( x=2; echo "$x" )\necho "$x"',
      tags: ['子shell', '命令组', '作用域', 'cd']
    },
    {
      cmd: '&& / || / ;',
      title: '命令连接',
      cat: '基础语法',
      desc: '&& 前一条成功才执行后一条；|| 前一条失败才执行后一条；; 无条件顺序执行。',
      usage: 'cmd1 && cmd2 || cmd3',
      example: 'mkdir -p build && cd build\n[ -f config ] || cp config.example config\ncmd1; cmd2; cmd3\n\n# 三元式写法\n[ -d dir ] && echo yes || echo no',
      tags: ['&&', '||', '连接', '条件']
    },
    {
      cmd: 'source / .',
      title: '加载脚本或配置',
      cat: '基础语法',
      desc: '在当前 shell 执行脚本，变量和函数会保留；适合加载配置。bash 用 source，POSIX 用 .。',
      usage: 'source file / . file',
      example: 'source ~/.bashrc\n. ./env.sh\n\n# env.sh 中定义变量\n# export APP_ENV=prod',
      tags: ['source', '加载', '配置', '环境']
    },
    {
      cmd: 'bash -c',
      title: '执行一段命令字符串',
      cat: '基础语法',
      desc: '在非交互 shell 中执行字符串。常用于定时任务、xargs、远程命令；注意引号与变量展开时机。',
      usage: 'bash -c "commands"',
      example: 'bash -c "cd /tmp && ls"\nssh host "bash -c \\"echo \\$HOME\\""\nfind . -name "*.sh" -exec bash -c "bash -n \\"$1\\"" _ {} \\;',
      tags: ['bash', '命令字符串', '远程', '脚本']
    },
    {
      cmd: 'mapfile / readarray',
      title: '把文件读入数组',
      cat: '常用片段',
      desc: '按行读入数组，保留空格。-t 去掉行尾换行；-n 限制行数。bash 4+。',
      usage: 'mapfile -t arr < file',
      example: 'mapfile -t lines < input.txt\nfor line in "${lines[@]}"; do\n  echo "$line"\ndone\n\nmapfile -t -n 5 head5 < input.txt',
      tags: ['mapfile', 'readarray', '数组', '逐行']
    },
    {
      cmd: 'logger',
      title: '写入系统日志',
      cat: '常用片段',
      desc: '把消息写入 syslog/journald，便于统一收集。-t 指定标签，-p 指定级别。',
      usage: 'logger [-t TAG] [-p PRI] MESSAGE',
      example: 'logger -t myapp "service started"\nlogger -p local0.err -t myapp "failed"\n\n# 查看\njournalctl -t myapp -n 20',
      tags: ['logger', '日志', 'syslog', 'journald']
    },
    {
      cmd: 'set -u',
      title: '未定义变量即报错',
      cat: '脚本健壮性',
      desc: '开启 nounset：引用未定义变量时立即退出并报错，避免变量拼写错误导致命令变成危险的空参数。用 set +u 关闭。',
      usage: 'set -u / set +u',
      example: 'set -u\n# 之后引用未定义变量会直接退出\n\necho "$UNDEFINED_VAR"\n# bash: UNDEFINED_VAR: unbound variable\n\n# 允许为空但必须定义\n: "${OPTIONAL:=}"',
      tags: ['set', 'nounset', '未定义变量', '严格模式']
    },
    {
      cmd: 'set -o nounset',
      title: '开启 nounset（可读形式）',
      cat: '脚本健壮性',
      desc: '与 set -u 等价，长选项形式更易读；可用 set +o nounset 关闭，set -o 单独执行可列出全部开关状态。',
      usage: 'set -o nounset',
      example: 'set -o nounset\nset -o pipefail\nset -o errexit\n# 等价于 set -euo pipefail\n\nset -o\n# 查看所有选项的当前状态',
      tags: ['set', 'nounset', '选项', 'errexit']
    },
    {
      cmd: 'set -o pipefail',
      title: '管道失败向上传播',
      cat: '脚本健壮性',
      desc: '默认管道退出码只取最后一个命令；开启 pipefail 后任一环节失败即返回非 0，配合 set -e 能及早发现上游错误。',
      usage: 'set -o pipefail',
      example: 'set -o pipefail\n# 没有它，下面的失败会被 head 的成功掩盖\ncurl -fsS https://example.com | head -n 1\n\n# 查看当前状态\nset -o | grep pipefail',
      tags: ['pipefail', '管道', '退出码', 'set']
    },
    {
      cmd: '${VAR:=assign}',
      title: '未设置则赋值',
      cat: '变量与参数',
      desc: '变量未设置或为空时，把 := 右侧的值赋给变量并返回该值；与 :- 不同，它会真正修改 VAR。适合设置可复用默认配置。',
      usage: 'VAR=${VAR:=默认值}',
      example: 'PORT=${PORT:=8080}\necho "$PORT"\n# 未设置时输出 8080，且 PORT 已被赋值\n\nexport LOG_LEVEL=${LOG_LEVEL:=info}\n# 后续子进程也能看到默认值',
      tags: ['参数展开', '默认值', '赋值', '配置']
    },
    {
      cmd: '${VAR:?err}',
      title: '未设置则报错退出',
      cat: '变量与参数',
      desc: '变量未设置或为空时，把 err 作为错误信息输出并让当前 shell（非交互）退出；适合校验必填配置。',
      usage: '${VAR:?错误信息}',
      example: ': "${DATABASE_URL:?DATABASE_URL 必须设置}"\n# 未设置时输出该错误并退出\n\necho "connecting ${DATABASE_URL}"\n\n# 允许空字符串：用 ${VAR?msg}',
      tags: ['参数展开', '校验', '必填', '报错']
    },
    {
      cmd: '${VAR:+alt}',
      title: '已设置则替换',
      cat: '变量与参数',
      desc: '变量已设置且非空时返回 alt，否则返回空串；常用于根据开关拼装可选参数。',
      usage: '${VAR:+替代值}',
      example: 'verbose=1\nopts=${verbose:+-v}\nls $opts\n# verbose 非空时 opts 为 -v\n\n# 条件拼接\ncurl ${DEBUG:+--trace-ascii /dev/stderr} https://example.com',
      tags: ['参数展开', '条件', '开关', '可选参数']
    },
    {
      cmd: '${#VAR}',
      title: '获取字符串长度',
      cat: '字符串处理',
      desc: '返回变量值的字符数；对数组 `${#arr[@]}` 返回元素个数。常用于长度校验。',
      usage: '${#VAR}',
      example: 'name="hello"\necho ${#name}\n# 输出 5\n\nif [ ${#password} -lt 8 ]; then\n  echo "密码至少 8 位"\nfi\n\necho ${#arr[@]}\n# 数组元素个数',
      tags: ['长度', '字符串', '参数展开', '数组']
    },
    {
      cmd: '${VAR:0:5}',
      title: '截取子串',
      cat: '字符串处理',
      desc: '从偏移量开始截取指定长度，偏移从 0 计；负数偏移表示从末尾算起，注意与 ${VAR:5} 区分。',
      usage: '${VAR:偏移:长度}',
      example: 's="abcdefghij"\necho ${s:0:5}\n# abcde\n\necho ${s:5}\n# fghij（从第 5 位到结尾）\n\necho ${s: -3}\n# hij（从末尾 3 个字符）',
      tags: ['子串', '截取', '字符串', '偏移']
    },
    {
      cmd: '${!prefix*}',
      title: '按前缀展开变量名',
      cat: '变量与参数',
      desc: '列出所有以 prefix 开头的变量名，${!prefix@} 在引号内逐项展开；适合批量读取同一前缀的配置。',
      usage: '${!prefix*} / ${!prefix@}',
      example: 'APP_HOST=localhost\nAPP_PORT=8080\necho ${!APP_*}\n# APP_HOST APP_PORT\n\nfor name in "${!APP_@}"; do\n  echo "$name=${!name}"\ndone',
      tags: ['间接引用', '前缀', '变量名', '配置']
    },
    {
      cmd: '[[ =~ ]]',
      title: '正则匹配',
      cat: '条件判断',
      desc: 'bash 的 [[ ]] 内用 =~ 做扩展正则匹配，匹配成功返回 0 并把捕获组存入 BASH_REMATCH。正则不要加引号。',
      usage: '[[ "$var" =~ 正则 ]]',
      example: 'if [[ "$email" =~ ^[^@]+@[^@]+\\.[a-z]{2,}$ ]]; then\n  echo "邮箱格式正确"\nfi\n# 正则写在 [[ ]] 内，不要加引号\n\nif [[ "$version" =~ ^v([0-9]+)\\.([0-9]+) ]]; then\n  echo "major=${BASH_REMATCH[1]} minor=${BASH_REMATCH[2]}"\nfi\n# 捕获组存入 BASH_REMATCH',
      tags: ['正则', '=~', '条件', 'bash']
    },
    {
      cmd: 'BASH_REMATCH',
      title: '正则捕获数组',
      cat: '变量与参数',
      desc: '[[ =~ ]] 匹配成功后，BASH_REMATCH[0] 是整体匹配，[1]、[2]… 依次是捕获组；匹配失败时内容不变，先判断再取值。',
      usage: '${BASH_REMATCH[n]}',
      example: 'url="https://example.com:8443/api"\nif [[ "$url" =~ ^https://([^:/]+):([0-9]+) ]]; then\n  host=${BASH_REMATCH[1]}\n  port=${BASH_REMATCH[2]}\n  echo "$host $port"\nfi\n# [0] 是整体匹配，[1] 起是捕获组\n\n# 匹配失败时数组内容不会更新，先判断再取值',
      tags: ['BASH_REMATCH', '捕获组', '正则', '数组']
    },
    {
      cmd: 'read -p',
      title: '带提示读取输入',
      cat: '常用片段',
      desc: '在提示符后读取一行输入到变量；-r 禁止反斜杠转义，-s 隐藏输入（密码），-t 设置超时秒数。',
      usage: 'read -r -p "提示" 变量',
      example: 'read -r -p "用户名: " user\nread -r -s -p "密码: " pass\necho\n# -s 不回显，读完补一个换行\n\nread -r -t 10 -p "10 秒内输入: " answer || echo "超时"',
      tags: ['read', '交互', '提示', '输入']
    },
    {
      cmd: 'hash -r',
      title: '清除命令路径缓存',
      cat: '常用命令',
      desc: 'bash 会缓存命令的完整路径；安装了新版本或切换 PATH 后仍指向旧位置时，用 hash -r 清空缓存重新查找。',
      usage: 'hash -r',
      example: 'hash -r\n# 清空命令哈希表\n\nhash\n# 查看当前缓存的命令路径\n\n# 典型场景：刚把新版本装到前面的 PATH\nwhich node\nhash -r\nwhich node',
      tags: ['hash', '缓存', 'PATH', '命令查找']
    },
    {
      cmd: 'realpath',
      title: '解析为绝对路径',
      cat: '常用命令',
      desc: '把相对路径、含 .. 或符号链接的路径解析成规范绝对路径；-m 允许路径不存在时也做规范化。',
      usage: 'realpath 路径',
      example: 'realpath ./scripts/../config/app.conf\n# 输出规范绝对路径\n\nrealpath -m ./not/../exist/file\n# 路径不存在也能规范化\n\nscript_dir=$(dirname "$(realpath "$0")")\n# 取脚本所在真实目录',
      tags: ['realpath', '绝对路径', '符号链接', '路径']
    },
    {
      cmd: 'trap EXIT',
      title: '退出时执行清理',
      cat: '脚本健壮性',
      desc: '无论正常结束还是出错退出，EXIT 钩子都会执行，适合清理临时文件、解锁、关闭连接；可配合 set -e 保证释放资源。',
      usage: 'trap 清理函数 EXIT',
      example: 'tmpdir=$(mktemp -d)\ncleanup() {\n  rm -rf "$tmpdir"\n}\ntrap cleanup EXIT\n\necho "work in $tmpdir"\n# 脚本退出时自动清理',
      tags: ['trap', 'EXIT', '清理', '临时文件']
    },
    {
      cmd: 'shift $((OPTIND-1))',
      title: '跳过已解析的选项',
      cat: '脚本健壮性',
      desc: 'getopts 解析完所有选项后，OPTIND 指向第一个非选项参数；用它把位置参数移到前面，方便后续处理。',
      usage: 'shift $((OPTIND-1))',
      example: 'while getopts "f:v" opt; do\n  case "$opt" in\n    f) file="$OPTARG" ;;\n    v) verbose=1 ;;\n    *) exit 2 ;;\n  esac\ndone\nshift $((OPTIND-1))\n# 跳过已解析的选项，$1 变成第一个位置参数\n\nfor arg in "$@"; do echo "剩余参数: $arg"; done',
      tags: ['getopts', 'OPTIND', 'shift', '位置参数']
    },
    {
      cmd: '<<-EOF',
      title: '可缩进的 Here Document',
      cat: '重定向与管道',
      desc: '与 <<EOF 相同，但会去掉每行开头的 Tab，让脚本里的 heredoc 能跟随代码缩进；注意只去除 Tab，不处理空格。',
      usage: 'cmd <<-EOF ... EOF',
      example: 'if true; then\n\tcat <<-EOF\n\t缩进的内容\n\t第二行\n\tEOF\nfi\n\n# 分隔符也必须是 Tab 缩进',
      tags: ['heredoc', '缩进', '输入', '脚本']
    },
    {
      cmd: 'disown',
      title: '从作业表中移除',
      cat: '进程与作业',
      desc: '把后台作业从当前 shell 的作业控制中移除，关闭终端时不会收到 SIGHUP；配合 & 可让进程在退出登录后继续运行。',
      usage: 'disown [%job] / disown -h %job',
      example: 'python long_task.py &\njobs\n# [1]+  Running ...\n\ndisown %1\n# 从作业表移除并忽略 HUP\n\ndisown -h %1\n# 仅忽略 HUP，仍在作业表中',
      tags: ['disown', '后台', 'HUP', '作业控制']
    },
    {
      cmd: 'shfmt',
      title: '格式化 Shell 脚本',
      cat: '调试',
      desc: 'Shell 脚本格式化工具，统一缩进、空格与换行；-w 直接写回文件，-d 只显示差异，可接入编辑器与 CI。',
      usage: 'shfmt [-w] [-i 缩进] 文件',
      example: 'shfmt -d deploy.sh\n# 只显示与格式化结果的差异\n\nshfmt -w -i 2 scripts/*.sh\n# 用 2 空格缩进并写回\n\nshfmt -w -sr -i 2 run.sh\n# -sr 把重定向改为 > 在前',
      tags: ['shfmt', '格式化', '缩进', 'lint']
    },
    {
      cmd: 'SECONDS',
      title: '脚本已运行秒数',
      cat: '常用片段',
      desc: 'bash 内置变量，返回 shell 启动至今的秒数；赋 0 可重置，常用来统计耗时。',
      usage: 'SECONDS',
      example: 'SECONDS=0\n# 重置计时\n\nsleep 3\necho "耗时 ${SECONDS}s"\n\n# 输出便于日志分析\necho "elapsed=${SECONDS}" >> run.log',
      tags: ['SECONDS', '计时', '耗时', '内置变量']
    },
    {
      cmd: 'RANDOM',
      title: '生成随机数',
      cat: '常用片段',
      desc: 'bash 内置变量，每次读取返回 0-32767 的随机整数；取模可限定范围，但不要用于安全敏感场景。',
      usage: '${RANDOM}',
      example: 'echo $RANDOM\n\n# 1-100 的随机数\nnum=$(( RANDOM % 100 + 1 ))\necho "$num"\n\n# 随机挑一个元素\nfiles=(a.log b.log c.log)\necho "${files[RANDOM % ${#files[@]}]}"\n\n# 安全场景用 openssl rand -hex 16',
      tags: ['RANDOM', '随机数', '取模', '脚本']
    },
    {
      cmd: 'shopt -s nullglob',
      title: '无匹配时展开为空',
      cat: '脚本健壮性',
      desc: '默认通配符无匹配时会保留原字符串，导致把 "*.log" 当文件名传给命令；nullglob 让无匹配时展开为空列表。',
      usage: 'shopt -s nullglob',
      example: 'shopt -s nullglob\nfor f in *.log; do\n  [ -e "$f" ] || continue\n  echo "$f"\ndone\n# 没有 .log 文件时循环体一次都不执行\n\nshopt -u nullglob\n# 恢复默认行为',
      tags: ['shopt', 'nullglob', '通配符', '健壮性']
    },
    {
      cmd: 'shopt -s globstar',
      title: '递归通配 **',
      cat: '脚本健壮性',
      desc: '开启后 ** 可匹配任意层级子目录，常与 nullglob 搭配做递归遍历；默认不开启。',
      usage: 'shopt -s globstar',
      example: 'shopt -s globstar nullglob\nfor f in src/**/*.js; do\n  echo "$f"\ndone\n# 递归匹配所有子目录中的 .js\n\nshopt -u globstar\n# 关闭递归匹配',
      tags: ['shopt', 'globstar', '递归', '通配符']
    },
    {
      cmd: 'eval',
      title: '动态求值（谨慎使用）',
      cat: '基础语法',
      desc: '把参数拼接成命令字符串再解析执行，分两轮展开。能实现动态变量名或命令，但极易被注入；优先用数组或 ${!var} 替代。',
      usage: 'eval "命令字符串"',
      example: 'cmd="ls -l /tmp"\neval "$cmd"\n\n# 动态变量名，更安全的写法\nname=PORT\necho "${!name}"\n\n# 危险：外部输入进入 eval 会执行任意命令\n# user_input="; rm -rf ~ #"\n# eval "echo $user_input"',
      tags: ['eval', '动态求值', '注入', '安全']
    }
  ];

  window.ShellData = { CATS: CATS, COMMANDS: COMMANDS };
})();
