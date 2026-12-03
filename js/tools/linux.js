/* =========================================================
 * 工具：Linux 命令速查
 * 可搜索的常用 Linux 命令参考，附中文说明、用法与示例。
 * ========================================================= */
(function () {
  'use strict';

  var TB = window.Toolbox;
  if (!TB) return;

  var ui = TB.ui;

  var CATS = ['全部', '文件', '目录', '查看', '搜索', '文本', '权限', '用户', '系统', '进程', '网络', '压缩', '磁盘'];

  var COMMANDS = [
    {
      cmd: 'ls',
      title: '列出目录内容',
      cat: '目录',
      desc: '列出目录下的条目（默认当前目录）。注意别名可能带 --color，通配符由 shell 展开。常用选项：-a 显示所有条目（含以 . 开头的隐藏文件，通常还包括 . 与 ..）；-A 类似 -a 但通常不列出 . 和 ..；-l 长格式（权限、硬链接数、属主、属组、大小、时间、名称）；-h 与 -l 配合以 K/M/G 等人类可读单位显示大小；-t 按修改时间排序（常与 -l 使用）；-S 按文件大小排序；-r 反向排序；-R 递归列出子目录；-1 每行一个（便于脚本）；-d 仅列出目录本身而不展开其内容；--color[=WHEN] 控制彩色输出。',
      usage: 'ls [选项] [路径...]',
      example: 'ls\n# 列出当前目录（多数实现不含隐藏文件）\n\nls -lah\n# 详细列表 + 隐藏文件 + 人类可读大小\n\nls -lt\n# 按修改时间倒序\n\nls -1\n# 每行一个\n\nls -d */\n# 只列出目录项',
      tags: ['列表', '目录', '文件', '隐藏', 'list']
    },
    {
      cmd: 'cd',
      title: '切换当前目录',
      cat: '目录',
      desc: '更改当前工作目录。是 shell 内建命令，影响后续命令的相对路径基准。',
      usage: 'cd [目录]',
      example: 'cd /etc\n# 切换到 /etc\n\ncd ..\n# 返回上一级目录\n\ncd ~\n# 回到当前用户主目录\n\ncd -\n# 返回上一次所在目录',
      tags: ['切换', '目录', '路径', 'change directory']
    },
    {
      cmd: 'pwd',
      title: '显示当前目录路径',
      cat: '目录',
      desc: '输出当前工作目录的绝对路径，便于确认所处位置。',
      usage: 'pwd [-P]',
      example: 'pwd\n# 显示当前绝对路径\n\npwd -P\n# 显示物理路径（解析符号链接）',
      tags: ['路径', '当前目录', 'print working directory']
    },
    {
      cmd: 'mkdir',
      title: '创建目录',
      cat: '目录',
      desc: '创建一个或多个新目录。常用 -p 递归创建多级目录且目录已存在时不报错。',
      usage: 'mkdir [选项] 目录...',
      example: 'mkdir logs\n# 创建 logs 目录\n\nmkdir -p a/b/c\n# 递归创建多级目录\n\nmkdir -m 755 public\n# 创建目录并指定权限',
      tags: ['创建', '目录', '文件夹', 'make directory']
    },
    {
      cmd: 'rmdir',
      title: '删除空目录',
      cat: '目录',
      desc: '删除空目录。若目录非空会报错；删除非空目录通常使用 rm -r（需谨慎）。',
      usage: 'rmdir [选项] 目录...',
      example: 'rmdir emptydir\n# 删除空目录\n\nrmdir -p a/b/c\n# 递归删除空的父目录',
      tags: ['删除', '空目录', 'remove directory']
    },
    {
      cmd: 'cp',
      title: '复制文件或目录',
      cat: '文件',
      desc: '复制源到目标。复制目录必须用 -r/-R 或 -a。常用选项：-r/-R 递归复制目录；-a 归档模式（尽量保留属性、链接等，通常包含 -r，行为依实现）；-i 覆盖前交互确认；-f 强制覆盖（尽量）；-n 不覆盖已存在文件（若支持）；-u 仅当源比目标新或目标不存在时复制；-v 显示过程；--preserve=... 指定保留属性（GNU）。注意路径语义：cp -r src dst 在 dst 已存在时会变成 dst/src；要复制内容进 dst 常用 src/. 。跨文件系统复制会产生新 inode。',
      usage: 'cp [选项] 源... 目标',
      example: 'cp -av src/ backup/\n# 归档复制并显示过程\n\ncp -i a.txt b.txt\n# 覆盖前确认\n\ncp -u *.c dist/\n# 仅更新较新的文件',
      tags: ['复制', '拷贝', '文件', '目录', 'copy']
    },
    {
      cmd: 'mv',
      title: '移动或重命名',
      cat: '文件',
      desc: '在同一文件系统内通常只是改名/移动目录项（快）；跨文件系统会先复制再删除原文件，耗时与空间取决于数据。若目标已存在且是目录，会把源移入该目录；若目标已存在且是文件，默认可能被覆盖（行为依实现/选项），建议用 -i 交互确认，或用 -n 尽量不覆盖。',
      usage: 'mv [选项] 源... 目标',
      example: 'mv old.txt new.txt\n# 同目录下重命名\n\nmv file.txt /tmp/\n# 移动到目录 /tmp/file.txt\n\nmv -i a.txt b.txt\n# 覆盖 b.txt 前提示\n\nmv -n a.txt b.txt\n# 若 b.txt 已存在则不覆盖（视实现支持）\n\nmv dir1 dir2/\n# 若 dir2 存在则移入 dir2/dir1，否则尝试改名为 dir2',
      tags: ['移动', '重命名', 'rename', 'move']
    },
    {
      cmd: 'rm',
      title: '删除文件或目录',
      cat: '文件',
      desc: '删除文件或目录（默认不删目录）。-r/-R 递归删除目录树；-f 忽略不存在的文件且不提示（部分场景仍受权限影响）。删除通常不可恢复；切勿在不确定路径时使用 rm -rf（尤其是以 /、*、变量未展开等开头的危险组合）。对重要数据优先用 -i 交互确认，或先用 ls/echo 打印将删除的内容再执行。',
      usage: 'rm [选项] 文件...',
      example: 'rm file.txt\n# 删除文件\n\nrm -i file.txt\n# 每次删除前确认\n\nrm -r build/\n# 递归删除目录 build 及内容（谨慎）\n\nrm -ri build/\n# 递归删除但每步/按实现提示确认\n\n# 危险示例勿随意执行：rm -rf / 或 rm -rf "$DIR"/\nrm -rf temp/\n# 强制递归删除且不提示（仅在你100%确认 temp/ 路径正确时使用）',
      tags: ['删除', '移除', 'remove', '递归', '危险']
    },
    {
      cmd: 'touch',
      title: '创建空文件或更新时间戳',
      cat: '文件',
      desc: '若文件不存在则创建空文件；若已存在则更新其访问和修改时间。常用于快速创建占位文件。',
      usage: 'touch [选项] 文件...',
      example: 'touch notes.txt\n# 创建空文件或更新时间戳\n\ntouch a.txt b.txt c.txt\n# 同时处理多个文件',
      tags: ['创建', '文件', '时间戳', '新建']
    },
    {
      cmd: 'cat',
      title: '查看或连接文件内容',
      cat: '查看',
      desc: '将文件（或标准输入）连接后输出到标准输出。适合小文件快速查看、拼接文件；大文件会刷屏且无翻页，建议用 less。cat -n 会给所有行编号，-b 仅对非空行编号（行为依实现）。重定向 > 会覆盖目标文件，>> 追加；合并时注意编码与二进制文件。',
      usage: 'cat [选项] [文件...]',
      example: 'cat file.txt\n# 输出文件内容\n\ncat -n file.txt\n# 显示行号（含空行）\n\ncat a.txt b.txt > all.txt\n# 合并到 all.txt（会覆盖 all.txt）\n\ncat >> notes.txt\n# 从标准输入追加写入，Ctrl+D 结束',
      tags: ['查看', '输出', '合并', '内容']
    },
    {
      cmd: 'more',
      title: '分页查看文件（逐屏）',
      cat: '查看',
      desc: '从标准输入或文件逐屏显示内容，适合在管道或简单场景下分页浏览。交互能力通常弱于 less（按空格翻页，回车下一行，q 退出，取决于实现）。',
      usage: 'more [选项] [文件]',
      example: 'more long.txt\n# 逐屏查看文件\n\nls -lR /etc | more\n# 分页查看命令输出\n\nmore -n 20 file.txt\n# 设置每屏行数（不同实现参数略有差异）',
      tags: ['分页', '查看', '逐屏', 'more']
    },
    {
      cmd: 'vi / vim',
      title: '终端文本编辑器（vi/vim）',
      cat: '查看',
      desc: 'vi 是经典终端编辑器，vim 为其增强版（多数系统上 vi 可能是 vim 的别名）。核心是多模式：正常模式（默认，移动/删除/命令）、插入模式（输入文本）、可视模式（选择文本）、命令行模式（: 开头执行命令）。首次使用建议先记“如何进入插入、如何保存退出、如何不保存退出”，避免卡住。',
      usage: 'vi [文件] | vim [文件]',
      example: '# 启动\nvim file.txt\n\n# 进入后常用（正常模式下按键；: 开头为命令行模式回车执行）\n# i        在光标前进入插入模式\n# a        在光标后进入插入模式\n# o        在下方新建一行并进入插入模式\n# Esc      从插入/可视等模式回到正常模式\n# :w       保存\n# :q       退出（未改动）\n# :wq 或 :x  保存并退出\n# ZZ       正常模式下保存并退出（快捷）\n# :q!      强制退出不保存\n# :set nu  显示行号（临时）\n# /pattern 搜索，n/N 下/上一个匹配\n# dd       删除当前行（正常模式）\n# yy       复制当前行，p 粘贴\n# u        撤销，Ctrl+r 重做（vim 常用）',
      tags: ['编辑器', 'vim', 'vi', '文本编辑', '终端']
    },
    {
      cmd: 'less',
      title: '分页查看文件',
      cat: '查看',
      desc: '以分页方式浏览文件内容，支持上下滚动和搜索，适合查看大文件。按 q 退出，/ 搜索，n/N 跳转匹配。',
      usage: 'less [选项] 文件',
      example: 'less /var/log/syslog\n# 分页查看日志\n\nless -N file.txt\n# 显示行号\n\n# 常用键：空格翻页，b 上翻，/pattern 搜索，q 退出',
      tags: ['分页', '查看', '日志', '浏览']
    },
    {
      cmd: 'head',
      title: '查看文件开头',
      cat: '查看',
      desc: '输出文件的前若干行（默认 10 行），常用于快速预览文件格式或日志开头。',
      usage: 'head [选项] [文件...]',
      example: 'head file.txt\n# 显示前 10 行\n\nhead -n 20 file.txt\n# 显示前 20 行\n\nhead -c 100 file.txt\n# 显示前 100 个字节',
      tags: ['开头', '前几行', '预览']
    },
    {
      cmd: 'tail',
      title: '查看文件末尾',
      cat: '查看',
      desc: '输出文件末尾内容（默认 10 行）。-n N 指定行数；也可用 -n +N 从第 N 行开始到末尾（GNU 常见写法）。-f 跟踪追加内容（日志常用）；在某些系统中 -F 更适合文件被轮转/重建的场景。大量二进制文件不适合直接查看。',
      usage: 'tail [选项] [文件...]',
      example: 'tail file.txt\n# 最后 10 行\n\ntail -n 50 app.log\n# 最后 50 行\n\ntail -n +20 file.txt\n# 从第 20 行开始输出到末尾\n\ntail -f /var/log/nginx/access.log\n# 实时跟踪（Ctrl+C 退出）\n\ntail -F app.log\n# 更适合日志轮转后的继续跟踪（取决于实现）',
      tags: ['末尾', '日志', '跟踪', '实时']
    },
    {
      cmd: 'grep',
      title: '文本搜索过滤',
      cat: '搜索',
      desc: '在文件或标准输入中匹配行。默认 BRE；-E 扩展正则、-P Perl 正则（若支持）；-F 按固定字符串匹配（不解析正则）。常用选项说明：-n 输出行号；-i 忽略大小写；-v 反向匹配（不含模式的行）；-w 按单词边界匹配；-x 整行匹配；-r 递归目录（行为因实现对符号链接有差异，部分有 -R）；-l 只输出包含匹配的文件名；-L 输出不包含匹配的文件名；-c 只输出每个文件的匹配行数；-C N 显示匹配行前后各 N 行上下文；-A N 显示匹配行后 N 行；-B N 显示匹配行前 N 行；-e PATTERN 可多次使用指定多个模式；--color 高亮匹配（若支持）。二进制文件可能被特殊处理（可用 -a 当文本、-I 忽略二进制）。模式含特殊字符时用单引号。',
      usage: 'grep [选项] 模式 [文件...]',
      example: 'grep -rn "main" ./src\n# 递归搜索并带行号\n\ngrep -nE "err(or|no)" app.log\n# 扩展正则\n\ngrep -F "a.b[c]" file.txt\n# 固定字符串\n\ngrep -C 2 "timeout" app.log\n# 显示前后 2 行上下文',
      tags: ['搜索', '过滤', '正则', '文本', '查找']
    },
    {
      cmd: 'find',
      title: '按条件查找文件',
      cat: '搜索',
      desc: '在目录树中按表达式筛选。常用选项/谓词说明：-name PATTERN 按名称匹配（通配符，注意引号避免 shell 展开）；-iname 忽略大小写（GNU 常见）；-type f 普通文件、d 目录、l 符号链接等；-path PATTERN 按路径匹配；-maxdepth N 限制向下遍历深度（GNU）；-mindepth N；-size +100M 大于约 100MiB（单位与精确含义依实现）；-mtime -N 最近 N*24 小时内修改（近似）；-mmin -N 最近 N 分钟；-newer FILE 比参考文件新。动作：-print 打印（默认）；-delete 直接删除（不可逆，先预览）；-exec CMD {} \\; 对每项执行；-exec CMD {} + 尽量合并参数；配合 -print0 | xargs -0 更安全处理空格。路径写在表达式前。',
      usage: 'find [路径...] [表达式]',
      example: 'find . -name "*.log" -print\n# 按名称查找\n\nfind /var -type f -size +100M\n# 大文件\n\nfind . -type f -mtime -1\n# 最近 1 天修改\n\nfind . -name "*.tmp" -print0 | xargs -0 rm -f\n# 安全删除含空格路径的文件（先确认匹配范围）',
      tags: ['查找', '文件', '路径', '条件', '搜索']
    },
    {
      cmd: 'locate',
      title: '快速按名称查找文件',
      cat: '搜索',
      desc: '基于预建数据库快速查找文件路径，速度通常比 find 快，但结果可能不是实时的（需 updatedb 更新索引）。',
      usage: 'locate [选项] 模式',
      example: 'locate nginx.conf\n# 快速查找包含 nginx.conf 的路径\n\nlocate -i readme\n# 忽略大小写\n\nsudo updatedb\n# 更新文件名数据库',
      tags: ['查找', '索引', '快速', '文件名']
    },
    {
      cmd: 'which / whereis',
      title: '查找命令位置',
      cat: '搜索',
      desc: 'which 显示命令在 PATH 中的可执行文件路径；whereis 可同时查找二进制、源码和手册页位置。',
      usage: 'which 命令 | whereis 命令',
      example: 'which python3\n# 显示 python3 可执行文件路径\n\nwhereis bash\n# 显示 bash 的程序、源码、手册位置',
      tags: ['命令', '路径', '可执行文件', 'PATH']
    },
    {
      cmd: 'chmod',
      title: '修改文件权限',
      cat: '权限',
      desc: '修改权限位（rwx）。选项常用：-R 递归（慎用于混合文件/目录，否则可能误去掉目录的 x）；-v 显示变更；-c 仅在实际变更时报告；--reference=RFILE 复制 RFILE 的权限。模式：数字三位 ugo（r=4,w=2,x=1，如 755、644）；四位首位为特殊位（setuid/setgid/sticky，需了解后再用）。符号模式：who 为 u/g/o/a，op 为 +/-/= ，perm 为 r/w/x/s/t 等，可用逗号分隔多段（如 u=rwx,g+rx,o-rwx）。递归时目录通常需要 x，文件不一定需要 x，盲目全树 chmod -R 644 常会破坏目录访问。',
      usage: 'chmod [选项] 模式 文件...',
      example: 'chmod 755 script.sh\n# rwxr-xr-x\n\nchmod -R u+rwX,go=rX dir/\n# 大写 X 表示“仅对目录或已具可执行者加 x”，递归时相对 644/755 混用更谨慎（依实现）\n\nfind docs -type d -exec chmod 755 {} \\;\nfind docs -type f -exec chmod 644 {} \\;',
      tags: ['权限', '可执行', '读写', 'mode']
    },
    {
      cmd: 'chown',
      title: '修改所有者和所属组',
      cat: '权限',
      desc: '修改文件/目录的属主和属组。格式常见为 user、user:group 或 :group（部分实现支持仅改组但写法随版本略有差异，更通用的是 chgrp 或 chown :group）。通常需要 root 或相应权限；递归 -R 会作用于整棵树，务必确认路径。符号链接的归属处理取决于选项（如 -h 作用于链接本身，行为因系统而异）。',
      usage: 'chown [选项] [用户][:[组]] 文件...',
      example: 'sudo chown alice file.txt\n# 仅修改所有者\n\nsudo chown alice:developers file.txt\n# 同时修改所有者和组\n\nsudo chown :developers file.txt\n# 仅修改组（是否可用取决于实现；也可用 chgrp）\n\nsudo chown -R www-data:www-data /var/www\n# 递归修改（谨慎确认路径）',
      tags: ['所有者', '用户', '组', '属主']
    },
    {
      cmd: 'chgrp',
      title: '修改所属组',
      cat: '权限',
      desc: '仅修改文件/目录的所属组。执行者通常需要对文件有足够权限，且目标组需为其所属组或具备管理员权限（具体由系统策略决定）。递归 -R 影响范围大，操作前请确认路径。',
      usage: 'chgrp [选项] 组 文件...',
      example: 'sudo chgrp developers project/\n# 修改单个路径的所属组\n\nsudo chgrp -R developers project/\n# 递归修改（谨慎）\n\n# 查看当前组信息可用 ls -l 或 stat',
      tags: ['组', '权限', '属组']
    },
    {
      cmd: 'umask',
      title: '查看或设置默认权限掩码',
      cat: '权限',
      desc: '控制新建文件和目录的默认权限。umask 值表示要从默认权限中“去掉”的权限位。',
      usage: 'umask [掩码]',
      example: 'umask\n# 查看当前掩码\n\numask 022\n# 常见设置：新目录默认 755，新文件默认 644（受实现影响）',
      tags: ['默认权限', '掩码', '新建文件']
    },
    {
      cmd: 'ln',
      title: '创建链接',
      cat: '文件',
      desc: '创建硬链接或符号链接（软链接）。符号链接类似快捷方式，可跨文件系统并可指向目录；硬链接与原文件共享 inode。',
      usage: 'ln [选项] 目标 链接名',
      example: 'ln -s /usr/bin/python3 /usr/local/bin/python\n# 创建符号链接\n\nln file.txt hardlink.txt\n# 创建硬链接',
      tags: ['链接', '软链接', '符号链接', '硬链接', 'symlink']
    },
    {
      cmd: 'df',
      title: '查看磁盘空间使用',
      cat: '磁盘',
      desc: '显示文件系统的磁盘空间使用情况，包括总量、已用、可用和挂载点。',
      usage: 'df [选项] [文件系统...]',
      example: 'df -h\n# 以人类可读单位显示各挂载点空间\n\ndf -hT\n# 同时显示文件系统类型\n\ndf -h /home\n# 查看指定路径所在分区',
      tags: ['磁盘', '空间', '容量', '挂载点']
    },
    {
      cmd: 'du',
      title: '查看目录或文件占用空间',
      cat: '磁盘',
      desc: '统计文件和目录的磁盘占用大小，常用于定位占空间的大目录。',
      usage: 'du [选项] [路径...]',
      example: 'du -sh .\n# 查看当前目录总大小\n\ndu -h --max-depth=1 /var\n# 查看 /var 下一级子目录大小\n\ndu -ah . | sort -hr | head\n# 按大小排序列出前几项（依赖 sort/head）',
      tags: ['大小', '占用', '目录', '空间']
    },
    {
      cmd: 'mount / umount',
      title: '挂载与卸载文件系统',
      cat: '磁盘',
      desc: 'mount 将设备或文件系统挂载到目录树；umount 卸载已挂载的文件系统。操作前需确认设备与挂载点。',
      usage: 'mount [设备] [挂载点] | umount [挂载点|设备]',
      example: 'mount\n# 查看已挂载的文件系统\n\nsudo mount /dev/sdb1 /mnt/usb\n# 挂载设备到目录\n\nsudo umount /mnt/usb\n# 卸载挂载点',
      tags: ['挂载', '卸载', '设备', '文件系统']
    },
    {
      cmd: 'free',
      title: '查看内存使用情况',
      cat: '系统',
      desc: '显示系统物理内存、交换分区（swap）的总量、已用和可用情况。',
      usage: 'free [选项]',
      example: 'free -h\n# 以易读单位显示内存信息\n\nfree -m\n# 以 MB 为单位显示',
      tags: ['内存', 'swap', 'RAM', '资源']
    },
    {
      cmd: 'top / htop',
      title: '实时查看系统与进程状态',
      cat: '进程',
      desc: '动态显示 CPU、内存和进程占用情况。top 为系统常见工具；htop 交互更友好但可能需额外安装。',
      usage: 'top | htop',
      example: 'top\n# 实时查看进程与资源占用（按 q 退出）\n\nhtop\n# 交互式进程查看器（若已安装）',
      tags: ['进程', 'CPU', '内存', '监控', '实时']
    },
    {
      cmd: 'ps',
      title: '查看进程快照',
      cat: '进程',
      desc: '显示当前时刻的进程信息，可按用户、终端、命令等筛选。常与 grep 配合查找特定进程。',
      usage: 'ps [选项]',
      example: 'ps aux\n# 查看系统所有进程（BSD 风格）\n\nps -ef\n# 查看所有进程（System V 风格）\n\nps aux | grep nginx\n# 查找 nginx 相关进程',
      tags: ['进程', '列表', 'PID', '状态']
    },
    {
      cmd: 'kill / killall',
      title: '向进程发送信号',
      cat: '进程',
      desc: '向指定 PID（kill）或按名称（killall）发送信号，常用于终止进程。默认 SIGTERM(15)，-9 为 SIGKILL 强制结束（谨慎）。',
      usage: 'kill [-信号] PID... | killall [选项] 名称',
      example: 'kill 1234\n# 请求进程 1234 正常退出\n\nkill -9 1234\n# 强制结束进程（可能丢失数据，谨慎）\n\nkillall nginx\n# 向名为 nginx 的进程发送信号',
      tags: ['终止', '进程', '信号', 'PID']
    },
    {
      cmd: 'nohup / &',
      title: '后台运行命令',
      cat: '进程',
      desc: '在命令末尾加 & 可放到后台运行；nohup 可让命令在终端退出后继续运行，并默认把输出写到 nohup.out。',
      usage: 'nohup 命令 [参数] &',
      example: 'python app.py &\n# 后台运行（终端关闭可能中断，视环境而定）\n\nnohup python app.py > app.log 2>&1 &\n# 后台运行并重定向输出，终端退出后仍继续',
      tags: ['后台', '守护', '运行', 'nohup']
    },
    {
      cmd: 'jobs / fg / bg',
      title: '管理当前 shell 作业',
      cat: '进程',
      desc: 'jobs 列出当前 shell 的后台/挂起作业；fg 将作业切到前台；bg 让挂起作业在后台继续运行。',
      usage: 'jobs | fg [%n] | bg [%n]',
      example: 'jobs\n# 查看作业列表\n\nCtrl+Z\n# 挂起当前前台任务\n\nbg %1\n# 让 1 号作业后台继续\n\nfg %1\n# 将 1 号作业切回前台',
      tags: ['作业', '前台', '后台', 'shell']
    },
    {
      cmd: 'systemctl',
      title: '管理 systemd 服务',
      cat: '系统',
      desc: '在使用 systemd 的发行版中管理系统服务（启动、停止、开机自启等）和查看状态。通常需要管理员权限。',
      usage: 'systemctl <命令> [服务名]',
      example: 'systemctl status nginx\n# 查看 nginx 服务状态\n\nsudo systemctl start nginx\n# 启动服务\n\nsudo systemctl enable nginx\n# 设置开机自启\n\nsudo systemctl restart nginx\n# 重启服务\n\nsudo systemctl stop nginx\n# 停止服务',
      tags: ['服务', '守护进程', '开机自启', 'systemd']
    },
    {
      cmd: 'journalctl',
      title: '查看 systemd 日志',
      cat: '系统',
      desc: '查询 systemd 日志（journald），可按服务、时间、优先级过滤，适合排查服务启动和运行问题。',
      usage: 'journalctl [选项]',
      example: 'journalctl -u nginx -e\n# 查看 nginx 单元日志并跳到末尾\n\njournalctl -u nginx -f\n# 实时跟踪 nginx 日志\n\njournalctl --since "1 hour ago"\n# 查看最近 1 小时日志',
      tags: ['日志', '服务', '排查', 'journal']
    },
    {
      cmd: 'uname',
      title: '显示系统内核信息',
      cat: '系统',
      desc: '输出内核名称、主机名、内核版本、架构等系统信息。',
      usage: 'uname [选项]',
      example: 'uname -a\n# 显示全部系统信息\n\nuname -r\n# 显示内核版本\n\nuname -m\n# 显示机器硬件架构',
      tags: ['内核', '系统', '架构', '版本']
    },
    {
      cmd: 'hostname / hostnamectl',
      title: '查看或设置主机名',
      cat: '系统',
      desc: 'hostname 显示或临时设置主机名；hostnamectl 在 systemd 系统中可持久化设置主机名并查看主机信息。',
      usage: 'hostname | hostnamectl [set-hostname 名称]',
      example: 'hostname\n# 显示主机名\n\nhostnamectl\n# 显示主机详细信息（systemd）\n\nsudo hostnamectl set-hostname my-server\n# 设置主机名',
      tags: ['主机名', '网络标识', '系统']
    },
    {
      cmd: 'date',
      title: '显示或设置系统时间',
      cat: '系统',
      desc: '显示当前日期时间，支持自定义输出格式；在有权限时也可用于设置系统时间。',
      usage: 'date [选项] [+格式]',
      example: 'date\n# 显示当前时间\n\ndate "+%Y-%m-%d %H:%M:%S"\n# 按指定格式输出\n\ndate -u\n# 显示 UTC 时间',
      tags: ['时间', '日期', '时区', '格式']
    },
    {
      cmd: 'uptime',
      title: '查看运行时间与负载',
      cat: '系统',
      desc: '显示系统当前时间、已运行时长、登录用户数以及 1/5/15 分钟平均负载。',
      usage: 'uptime [-p]',
      example: 'uptime\n# 显示运行时间和负载\n\nuptime -p\n# 以易读方式显示已运行时长',
      tags: ['运行时间', '负载', 'load average']
    },
    {
      cmd: 'whoami / id',
      title: '查看当前用户身份',
      cat: '用户',
      desc: 'whoami 显示当前有效用户名；id 显示用户 UID、GID 及所属组信息，便于排查权限问题。',
      usage: 'whoami | id [用户名]',
      example: 'whoami\n# 当前用户名\n\nid\n# 显示 uid/gid 和组信息\n\nid alice\n# 查看指定用户的信息',
      tags: ['用户', '身份', 'UID', 'GID', '组']
    },
    {
      cmd: 'sudo',
      title: '以管理员权限执行命令',
      cat: '用户',
      desc: '以超级用户（root）或其他用户身份执行命令。是否可用及权限范围取决于 /etc/sudoers 配置。',
      usage: 'sudo [选项] 命令',
      example: 'sudo apt update\n# 以管理员权限执行命令\n\nsudo -i\n# 切换到 root 交互式 shell（谨慎）\n\nsudo -u postgres psql\n# 以指定用户身份执行',
      tags: ['管理员', 'root', '权限', '提权']
    },
    {
      cmd: 'su',
      title: '切换用户',
      cat: '用户',
      desc: '切换到其他用户身份。su - 会同时加载目标用户的登录环境；需要目标用户密码（切到 root 时通常如此）。',
      usage: 'su [-] [用户名]',
      example: 'su -\n# 切换到 root 并加载其环境\n\nsu - alice\n# 切换到用户 alice',
      tags: ['切换用户', '登录', '身份']
    },
    {
      cmd: 'useradd / usermod / userdel',
      title: '管理用户账号',
      cat: '用户',
      desc: 'useradd 创建用户，usermod 修改用户属性，userdel 删除用户。通常需要管理员权限，具体选项因发行版略有差异。',
      usage: 'useradd/usermod/userdel [选项] 用户名',
      example: 'sudo useradd -m alice\n# 创建用户并生成主目录\n\nsudo usermod -aG sudo alice\n# 将用户加入 sudo 组\n\nsudo passwd alice\n# 设置或修改用户密码\n\nsudo userdel -r alice\n# 删除用户及其主目录（谨慎）',
      tags: ['用户', '创建', '修改', '删除', '账号']
    },
    {
      cmd: 'passwd',
      title: '修改用户密码',
      cat: '用户',
      desc: '修改当前用户或指定用户的登录密码。普通用户只能改自己的密码，管理员可改他人密码。',
      usage: 'passwd [用户名]',
      example: 'passwd\n# 修改当前用户密码\n\nsudo passwd alice\n# 管理员修改指定用户密码',
      tags: ['密码', '认证', '安全']
    },
    {
      cmd: 'ip',
      title: '查看与配置网络',
      cat: '网络',
      desc: 'iproute2 核心命令，用于查看/配置地址(addr)、链路(link)、路由(route)等。常用只读查看；修改操作（如 ip addr add、ip link set）通常需要 root 且会立即影响网络，务必在可控环境操作。-br 可简洁输出，-4/-6 过滤协议族。',
      usage: 'ip [选项] 对象 {命令}',
      example: 'ip addr\n# 查看所有接口地址（详细）\n\nip -br addr\n# 简洁列出接口、状态、IP\n\nip -4 addr show dev eth0\n# 仅查看 IPv4\n\nip route\n# 查看路由表\n\nip route get 8.8.8.8\n# 查看到目标会走哪条路由/出口\n\nip link show\n# 查看链路层状态',
      tags: ['IP', '网卡', '路由', '网络', '地址']
    },
    {
      cmd: 'dig',
      title: 'DNS 查询工具',
      cat: '网络',
      desc: '向 DNS 服务器查询记录（A/AAAA/MX/TXT 等），输出详细，适合脚本与排障。nslookup 也常见但交互/输出风格不同；在很多发行版中 dig 属于 bind-utils/dnsutils 包。',
      usage: 'dig [@服务器] 域名 [类型] [选项]',
      example: 'dig example.com\n# 查询 A 记录（默认）\n\ndig example.com AAAA\n# 查询 IPv6 记录\n\ndig @8.8.8.8 example.com MX\n# 指定 DNS 服务器查询 MX 记录\n\ndig +short example.com\n# 只输出精简结果',
      tags: ['DNS', '解析', '查询', 'dig', '网络排障']
    },
    {
      cmd: 'nslookup',
      title: '交互式/简单 DNS 查询',
      cat: '网络',
      desc: '查询 DNS 记录的常用工具，常见于多系统。可直接查域名或进入交互模式；输出与 dig 不同，排障时两者可互补。部分最小系统可能未预装。',
      usage: 'nslookup [域名] [DNS服务器]',
      example: 'nslookup example.com\n# 使用系统配置的 DNS 查询\n\nnslookup example.com 8.8.8.8\n# 指定 DNS 服务器\n\nnslookup -type=mx example.com\n# 查询 MX 记录（语法因实现略有差异）',
      tags: ['DNS', '解析', '查询', 'nslookup']
    },
    {
      cmd: 'mtr',
      title: '结合 ping 与 traceroute 的网络诊断',
      cat: '网络',
      desc: 'mtr 实时统计到目标路径上各跳的丢包率与延迟，比单次 traceroute 更适合观察间歇性问题。可能需要安装（如 mtr 或 mtr-tiny），部分功能需要 root。',
      usage: 'mtr [选项] 主机',
      example: 'mtr example.com\n# 交互式动态显示（按 q 退出）\n\nmtr -rw example.com\n# 报告模式，输出后结束（适合粘贴到工单）\n\nmtr -n example.com\n# 不解析主机名',
      tags: ['路由', '丢包', '延迟', '网络诊断', 'mtr']
    },
    {
      cmd: 'ping',
      title: '测试网络连通性',
      cat: '网络',
      desc: '向目标主机发送 ICMP 回显请求，检测网络连通性和往返延迟。部分环境可能禁用 ICMP。',
      usage: 'ping [选项] 主机',
      example: 'ping -c 4 8.8.8.8\n# 发送 4 个探测包后停止\n\nping example.com\n# 持续探测（Ctrl+C 停止）',
      tags: ['连通性', '延迟', 'ICMP', '网络测试']
    },
    {
      cmd: 'ss / netstat',
      title: '查看网络连接与端口',
      cat: '网络',
      desc: '查看套接字/连接/监听端口。ss 来自 iproute2，查询内核更直接、通常更快；netstat 来自 net-tools，部分精简系统可能未预装。常用组合：-t TCP、-u UDP、-l 监听、-n 数字不解析、-p 显示进程（常需 root）。排查“端口被谁占用”时，ss -tulnp 或 netstat -tulnp 最常用。',
      usage: 'ss [选项] | netstat [选项]',
      example: 'ss -tuln\n# 列出 TCP/UDP 监听端口（数字形式）\n\nss -tunap\n# 含已建立连接及进程信息（需权限才能看到部分进程）\n\nss -tn state established\n# 仅已建立的 TCP 连接\n\nnetstat -tulnp\n# net-tools 等效写法（若已安装）',
      tags: ['端口', '连接', '监听', 'socket', 'TCP', 'UDP']
    },
    {
      cmd: 'curl',
      title: '发送 HTTP/网络请求',
      cat: '网络',
      desc: '通过 URL 传输数据，支持 HTTP(S)、FTP 等多种协议。常用于接口调试、下载文件和脚本自动化。',
      usage: 'curl [选项] URL',
      example: 'curl https://example.com\n# 获取网页内容\n\ncurl -I https://example.com\n# 只获取响应头\n\ncurl -fsSL https://example.com/file -o file\n# 下载文件并失败时返回非零\n\ncurl -X POST -H "Content-Type: application/json" -d \'{"a":1}\' https://api.example.com\n# 发送 JSON POST 请求',
      tags: ['HTTP', '请求', '下载', 'API', '接口']
    },
    {
      cmd: 'wget',
      title: '下载文件',
      cat: '网络',
      desc: '从网络下载文件，支持 HTTP/HTTPS/FTP，适合脚本化下载和断点续传（依赖服务器支持）。',
      usage: 'wget [选项] URL',
      example: 'wget https://example.com/file.zip\n# 下载文件\n\nwget -O out.zip https://example.com/file.zip\n# 指定保存文件名\n\nwget -c https://example.com/big.iso\n# 断点续传',
      tags: ['下载', 'HTTP', '文件', '续传']
    },
    {
      cmd: 'ssh',
      title: '远程登录服务器',
      cat: '网络',
      desc: '通过 SSH 登录远程主机或执行远程命令。默认端口 22；可用 -p 指定端口，-i 指定私钥，-L/-R/-D 做端口转发与代理（较进阶）。首次连接会提示主机指纹并写入 ~/.ssh/known_hosts，确认主机身份很重要。密钥认证推荐 ed25519/RSA（按策略），私钥权限应严格（如 chmod 600）。',
      usage: 'ssh [选项] [用户@]主机 [命令]',
      example: 'ssh user@192.168.1.10\n# 交互式登录\n\nssh -p 2222 user@host\n# 指定端口\n\nssh -i ~/.ssh/id_ed25519 user@host\n# 指定私钥文件\n\nssh user@host "uname -a"\n# 在远程执行单条命令并返回\n\nssh -o StrictHostKeyChecking=accept-new user@host\n# 首次连接自动接受新主机键（脚本场景谨慎使用）',
      tags: ['远程', '登录', '加密', '终端']
    },
    {
      cmd: 'scp / rsync',
      title: '远程复制与同步文件',
      cat: '网络',
      desc: 'scp 通过 SSH 进行简单文件复制，递归用 -r。rsync 更适合重复同步：可增量传输、保留属性、断点续传（配合合适选项）、压缩等。rsync 路径尾部斜杠含义很关键：src/ 表示“复制目录内内容”到目标；src 表示“复制整个目录”到目标下（结果常为 target/src）。跨机器用 user@host:/path。首次大同步后再跑 rsync 可显著减少传输量。',
      usage: 'scp [选项] 源 目标 | rsync [选项] 源 目标',
      example: 'scp file.txt user@host:/tmp/\n# 本地 -> 远程\n\nscp -r dir/ user@host:/opt/\n# 递归复制目录\n\nscp -P 2222 user@host:/var/log/app.log .\n# 指定端口（注意 scp 用大写 -P）\n\nrsync -avz ./src/ user@host:/app/src/\n# 同步 src/ 内内容到远端 /app/src/\n\nrsync -avz ./src user@host:/app/\n# 同步得到 /app/src（多一层目录）\n\nrsync -avzn --delete ./src/ user@host:/app/src/\n# 先 dry-run(-n) 查看将删除/变更的内容，再去掉 -n 执行（--delete 谨慎）',
      tags: ['复制', '同步', '远程', '传输', '备份', 'rsync']
    },
    {
      cmd: 'tar',
      title: '打包与解包归档',
      cat: '压缩',
      desc: '常用操作与选项：-c 创建归档、-x 解开归档、-t 列出归档内容（三者通常二选一作为主模式）；-f FILE 指定归档文件（后面紧跟文件名，习惯写法）；-v 详细输出；-z 用 gzip（.tar.gz）；-j 用 bzip2；-J 用 xz；-C DIR 切换到 DIR 后再操作（打包/解压时控制路径）。注意：不可信归档可能含路径穿越，解压前可先 -t 查看；打包时用 -C 或相对路径可避免把绝对路径写进归档。',
      usage: 'tar -c|-x|-t [选项] -f 归档文件 [文件或目录...]',
      example: 'tar -tzf archive.tar.gz\n# 列出内容\n\ntar -xzf archive.tar.gz -C /tmp/out\n# 解压到指定目录\n\ntar -czf out.tar.gz -C /src project',
      tags: ['打包', '解压', '压缩', '归档', 'gzip']
    },
    {
      cmd: 'zip / unzip',
      title: 'zip 压缩与解压',
      cat: '压缩',
      desc: '创建或解压 zip 格式压缩包，跨平台兼容性好。解压到指定目录可用 -d。',
      usage: 'zip [选项] 压缩包 文件... | unzip [选项] 压缩包',
      example: 'zip -r archive.zip dir/\n# 递归压缩目录\n\nunzip archive.zip\n# 解压到当前目录\n\nunzip archive.zip -d /tmp/out\n# 解压到指定目录\n\nunzip -l archive.zip\n# 查看压缩包内容',
      tags: ['压缩', '解压', 'zip', '打包']
    },
    {
      cmd: 'gzip / gunzip',
      title: 'gzip 压缩与解压',
      cat: '压缩',
      desc: '对单个文件进行 gzip 压缩或解压，默认会替换原文件（可用 -k 保留）。常与 tar 配合使用。',
      usage: 'gzip [选项] 文件 | gunzip [选项] 文件.gz',
      example: 'gzip file.txt\n# 压缩为 file.txt.gz（默认删除原文件）\n\ngzip -k file.txt\n# 压缩并保留原文件\n\ngunzip file.txt.gz\n# 解压\n\ngzip -d file.txt.gz\n# 等价解压',
      tags: ['压缩', '解压', 'gz']
    },
    {
      cmd: 'bzip2 / bunzip2',
      title: 'bzip2 压缩与解压',
      cat: '压缩',
      desc: '对单个文件进行 bzip2 压缩或解压（.bz2），压缩率通常高于 gzip 但较慢。也可用 bunzip2 或 bzip2 -d 解压。',
      usage: 'bzip2 [选项] 文件 | bunzip2 [选项] 文件.bz2',
      example: 'bzip2 file.txt\n# 压缩为 file.txt.bz2\n\nbzip2 -k file.txt\n# 压缩并保留原文件\n\nbunzip2 file.txt.bz2\n# 解压\n\nbzip2 -d file.txt.bz2\n# 等价解压',
      tags: ['压缩', '解压', 'bz2']
    },
    {
      cmd: 'xz / unxz',
      title: 'xz 压缩与解压',
      cat: '压缩',
      desc: '对单个文件进行 xz 压缩或解压（.xz），压缩率高、速度较慢。常见于源码包；tar 可用 -J 处理 .tar.xz。',
      usage: 'xz [选项] 文件 | unxz [选项] 文件.xz',
      example: 'xz file.txt\n# 压缩为 file.txt.xz\n\nxz -k file.txt\n# 压缩并保留原文件\n\nunxz file.txt.xz\n# 解压\n\nxz -d file.txt.xz\n# 等价解压',
      tags: ['压缩', '解压', 'xz']
    },
    {
      cmd: 'clear',
      title: '清屏',
      cat: '查看',
      desc: '清除当前终端屏幕显示（依赖终端/termcap）。不会清除终端滚动缓冲区的历史内容取决于终端实现；在某些环境下可用 reset 恢复终端状态。',
      usage: 'clear',
      example: 'clear\n# 清空当前终端可见区域',
      tags: ['清屏', '终端']
    },
    {
      cmd: 'echo',
      title: '输出文本或变量',
      cat: '查看',
      desc: '将字符串或变量值输出到标准输出，常用于脚本提示、写入文件和查看环境变量。注意：不同 shell 对反斜杠转义处理不同（bash 中 echo -e 可解释转义，部分实现默认不解释）；在脚本中需要可移植时常用 printf。',
      usage: 'echo [选项] [字符串...]',
      example: 'echo "Hello"\n# 输出文本\n\necho $HOME\n# 输出环境变量\n\necho -e "a\\nb"\n# 解释转义（bash 等，视实现）\n\necho -n "no newline"\n# 不自动换行（常见选项）',
      tags: ['输出', '打印', '变量', '文本']
    },
    {
      cmd: 'printf',
      title: '格式化输出',
      cat: '查看',
      desc: '按指定格式输出文本，比 echo 更可控，适合脚本中生成对齐或格式化内容。',
      usage: 'printf 格式 [参数...]',
      example: 'printf "%s\\n" "hello"\n# 输出字符串并换行\n\nprintf "%-10s %5d\\n" "apple" 3\n# 左对齐字符串和右对齐数字',
      tags: ['格式化', '输出', '脚本']
    },
    {
      cmd: 'nl',
      title: '给文件内容加行号',
      cat: '查看',
      desc: '把文件或标准输入按行输出并标注行号，适合在不等同于 cat -n 行为细节时进行更细粒度的编号（与实现参数有关）。',
      usage: 'nl [选项] [文件]',
      example: 'nl file.txt\n# 显示带行号的内容\n\nnl -ba file.txt\n# 尽量为所有行编号（取决于实现）',
      tags: ['行号', '查看', '文本']
    },
    {
      cmd: 'file',
      title: '识别文件类型',
      cat: '查看',
      desc: '根据文件内容特征判断文件类型（文本、可执行、图片、压缩包等），比仅靠扩展名更可靠。',
      usage: 'file [选项] 文件...',
      example: 'file /bin/ls\n# 查看可执行文件类型\n\nfile image.png\n# 查看文件类型\n\nfile -i notes.txt\n# 显示 MIME 类型（若支持）',
      tags: ['文件类型', 'MIME', '识别']
    },
    {
      cmd: 'stat',
      title: '显示文件或文件系统详细状态',
      cat: '查看',
      desc: '显示文件的 inode、大小、权限、时间戳等详细信息，也可查看文件系统信息（取决于选项）。',
      usage: 'stat [选项] 文件...',
      example: 'stat file.txt\n# 查看文件详细状态\n\nstat -f /\n# 查看文件系统信息（若支持 -f）',
      tags: ['元数据', 'inode', '时间戳', '权限']
    },
    {
      cmd: 'diff',
      title: '比较文件差异',
      cat: '文本',
      desc: '逐行比较两个文件或目录的差异。常用 -u 生成统一格式补丁，便于阅读与传递给 patch。',
      usage: 'diff [选项] 文件1 文件2',
      example: 'diff a.txt b.txt\n# 显示差异\n\ndiff -u a.txt b.txt\n# 统一格式输出（常用于补丁）\n\ndiff -r dir1 dir2\n# 递归比较目录',
      tags: ['比较', '差异', '补丁', '文本']
    },
    {
      cmd: 'tac',
      title: '反向输出文件内容',
      cat: '文本',
      desc: '从最后一行开始向前输出文件内容，与 cat 相反。可用于快速查看倒序日志片段。',
      usage: 'tac [选项] [文件...]',
      example: 'tac file.txt\n# 反向输出整文件\n\ntac a.log | less\n# 从末尾方向浏览',
      tags: ['反向', '文本', '查看']
    },
    {
      cmd: 'tr',
      title: '字符转换或删除',
      cat: '文本',
      desc: '对标准输入进行字符替换、删除或压缩重复字符。常用于大小写转换、清洗分隔符等简单文本处理。',
      usage: 'tr [选项] 集合1 [集合2]',
      example: "tr 'a-z' 'A-Z' < file.txt\n# 转为大写\n\necho \"a  b\" | tr -s ' '\n# 压缩连续空格\n\ntr -d '\\r' < win.txt > unix.txt\n# 删除回车符",
      tags: ['字符', '替换', '删除', '文本']
    },
    {
      cmd: 'column',
      title: '对齐文本为多列',
      cat: '文本',
      desc: '将输入按列对齐显示，常用于把分隔文本整理成表格状输出（依赖实现支持）。',
      usage: 'column [选项] [文件]',
      example: "mount | column -t\n# 按表格对齐显示\n\necho -e \"a:1\\nb:22\" | column -t -s ':'\n# 指定分隔符对齐",
      tags: ['列', '对齐', '表格', '文本']
    },
    {
      cmd: 'wc',
      title: '统计行数、词数和字节数',
      cat: '查看',
      desc: '统计文件或输入的行数、单词数和字节/字符数，常用于快速了解文本规模。',
      usage: 'wc [选项] [文件...]',
      example: 'wc file.txt\n# 输出 行数 词数 字节数 文件名\n\nwc -l file.txt\n# 只统计行数\n\ncat file.txt | wc -c\n# 统计字节数',
      tags: ['统计', '行数', '字数', '计数']
    },
    {
      cmd: 'sort',
      title: '排序文本行',
      cat: '查看',
      desc: '对文本行进行排序。支持按字典序、数值、去重等方式处理，常与 uniq、cut 等配合。',
      usage: 'sort [选项] [文件...]',
      example: 'sort names.txt\n# 按字典序排序\n\nsort -n numbers.txt\n# 按数值排序\n\nsort -u list.txt\n# 排序并去重\n\nsort -t: -k3 -n /etc/passwd\n# 指定分隔符和字段排序',
      tags: ['排序', '文本', '去重']
    },
    {
      cmd: 'uniq',
      title: '去除相邻重复行',
      cat: '查看',
      desc: '过滤或统计相邻的重复行。通常需要先 sort 再 uniq 才能对全文件去重。',
      usage: 'uniq [选项] [输入 [输出]]',
      example: 'sort list.txt | uniq\n# 去除重复行\n\nsort list.txt | uniq -c\n# 统计每行出现次数\n\nsort list.txt | uniq -d\n# 只显示重复的行',
      tags: ['去重', '重复', '统计']
    },
    {
      cmd: 'cut',
      title: '按列提取文本',
      cat: '查看',
      desc: '从每行中按字节、字符或字段提取指定部分，适合处理结构化文本（如以分隔符分列的数据）。',
      usage: 'cut [选项] [文件...]',
      example: 'cut -d: -f1 /etc/passwd\n# 以冒号分隔，取第 1 列\n\ncut -c1-10 file.txt\n# 取每行第 1-10 个字符',
      tags: ['列', '字段', '提取', '分隔符']
    },
    {
      cmd: 'awk',
      title: '文本处理与按列分析',
      cat: '查看',
      desc: '强大的文本处理工具，适合按字段过滤、计算和格式化输出。常用于日志分析和报表生成。',
      usage: 'awk \'模式 {动作}\' [文件...]',
      example: "awk '{print $1}' file.txt\n# 输出每行第 1 列（默认空白分隔）\n\nawk -F: '{print $1, $3}' /etc/passwd\n# 指定冒号分隔并输出列\n\nawk '$3 > 100 {print $0}' data.txt\n# 输出第 3 列大于 100 的行",
      tags: ['文本处理', '列', '过滤', '脚本']
    },
    {
      cmd: 'sed',
      title: '流式文本编辑',
      cat: '查看',
      desc: '对输入流或文件内容按行进行替换、删除、插入等编辑操作。常用于批量文本替换。',
      usage: 'sed [选项] \'脚本\' [文件...]',
      example: "sed 's/foo/bar/g' file.txt\n# 将 foo 替换为 bar 并输出（不改原文件）\n\nsed -i 's/foo/bar/g' file.txt\n# 直接修改文件（谨慎，建议先备份）\n\nsed -n '10,20p' file.txt\n# 只输出第 10-20 行",
      tags: ['替换', '编辑', '文本', '流']
    },
    {
      cmd: 'xargs',
      title: '将输入转为命令参数',
      cat: '搜索',
      desc: '从标准输入读取数据并构造为命令行参数执行命令，常与 find、grep 等管道组合使用。',
      usage: 'xargs [选项] [命令]',
      example: 'find . -name "*.log" | xargs grep "error"\n# 在找到的日志文件中搜索 error\n\nprintf "%s\\n" a b c | xargs -n 1 echo\n# 每次传 1 个参数执行命令\n\nfind . -name "*.tmp" -print0 | xargs -0 rm -f\n# 安全处理包含空格的文件名',
      tags: ['参数', '管道', '批处理', '组合']
    },
    {
      cmd: 'realpath',
      title: '解析为绝对规范路径',
      cat: '文件',
      desc: '将路径解析为绝对路径，并可解析符号链接（行为依赖选项）。适合脚本里需要稳定路径时使用。',
      usage: 'realpath [选项] 文件...',
      example: 'realpath ././a/../b\n# 输出规范化后的绝对路径\n\nrealpath -m ./maybe/missing\n# 不要求路径存在时也尝试规范化（视实现）',
      tags: ['路径', '绝对路径', '规范化']
    },
    {
      cmd: 'basename / dirname',
      title: '提取路径的文件名或目录部分',
      cat: '文件',
      desc: 'basename 取路径最后一段（可去掉后缀）；dirname 取目录部分。常用于 shell 脚本路径处理。',
      usage: 'basename 路径 [后缀] | dirname 路径',
      example: 'basename /etc/passwd\n# 输出 passwd\n\nbasename /etc/passwd .conf\n# 可按需去掉后缀\n\ndirname /etc/passwd\n# 输出 /etc',
      tags: ['路径', '文件名', '目录', '脚本']
    },
    {
      cmd: 'readlink',
      title: '读取符号链接指向',
      cat: '文件',
      desc: '读取符号链接的目标或解析路径（GNU 常用 -f 解析到最终路径）。用于排查链接指向或脚本中获取真实路径。',
      usage: 'readlink [选项] 链接',
      example: 'readlink /usr/bin/python3\n# 显示链接目标\n\nreadlink -f /usr/bin/python3\n# 递归解析到最终路径',
      tags: ['符号链接', '路径', '解析']
    },
    {
      cmd: 'pgrep / pkill',
      title: '按名称查找或发送信号给进程',
      cat: '进程',
      desc: 'pgrep 按进程名或条件查找 PID；pkill 按名称向匹配进程发送信号。使用 pkill 时要注意匹配范围，避免误杀。',
      usage: 'pgrep [选项] 模式 | pkill [选项] 模式',
      example: 'pgrep -fl nginx\n# 列出匹配进程的 PID 与命令行\n\npgrep -u alice sshd\n# 查找某用户下匹配进程\n\npkill -TERM nginx\n# 向匹配名称的进程发送 TERM（谨慎）',
      tags: ['进程', 'PID', '查找', '信号']
    },
    {
      cmd: 'lsof',
      title: '列出被进程打开的文件',
      cat: '进程',
      desc: '查看哪些进程打开了某文件、目录或网络套接字。排查“文件被占用”“端口被谁监听”等问题常用（通常需权限）。',
      usage: 'lsof [选项]',
      example: 'lsof -i :80\n# 查看占用 80 端口的进程\n\nlsof /var/log/syslog\n# 查看谁打开了该文件\n\nlsof -u alice\n# 查看某用户打开的文件（视权限）',
      tags: ['打开文件', '端口', '占用', '排查']
    },
    {
      cmd: 'dmesg',
      title: '查看内核环形缓冲区消息',
      cat: '系统',
      desc: '显示内核启动信息与硬件/驱动相关日志。排查硬件识别、驱动错误、OOM 等问题常用；可配合 tail、grep 或 --follow。',
      usage: 'dmesg [选项]',
      example: 'dmesg | tail -n 80\n# 查看最近内核消息\n\ndmesg -T\n# 尽量显示可读时间（若支持）\n\nsudo dmesg --follow\n# 实时跟踪内核消息',
      tags: ['内核', '日志', '硬件', '排查']
    },
    {
      cmd: 'timedatectl',
      title: '查看与设置系统时间（systemd）',
      cat: '系统',
      desc: 'systemd 环境下查看和设置时间、时区、NTP 同步状态。是 date 的补充，便于统一管理时间服务。',
      usage: 'timedatectl [命令]',
      example: 'timedatectl\n# 查看时间、时区与 NTP 状态\n\nsudo timedatectl set-timezone Asia/Shanghai\n# 设置时区\n\nsudo timedatectl set-ntp true\n# 启用网络时间同步',
      tags: ['时间', '时区', 'NTP', 'systemd']
    },
    {
      cmd: 'lsblk',
      title: '列出块设备信息',
      cat: '磁盘',
      desc: '以树形方式列出块设备（磁盘、分区、LVM 等）的名称、大小、挂载点等信息，便于快速了解存储布局。',
      usage: 'lsblk [选项]',
      example: 'lsblk\n# 查看块设备树\n\nlsblk -f\n# 显示文件系统与 UUID\n\nlsblk -o NAME,SIZE,TYPE,MOUNTPOINT',
      tags: ['磁盘', '分区', '块设备', '挂载']
    },
    {
      cmd: 'lscpu',
      title: '显示 CPU 架构信息',
      cat: '系统',
      desc: '显示 CPU 型号、核心数、线程、架构等信息（来自 /proc/cpuinfo 等），用于确认硬件能力。',
      usage: 'lscpu',
      example: 'lscpu\n# 查看 CPU 详细信息\n\nlscpu | grep -E "Model name|Socket|CPU\\(s\\)"',
      tags: ['CPU', '硬件', '架构', '系统信息']
    },
    {
      cmd: 'tee',
      title: '同时输出到屏幕和文件',
      cat: '查看',
      desc: '从标准输入读取并同时写入标准输出和文件，适合在查看命令输出的同时保存日志。',
      usage: 'tee [选项] 文件...',
      example: 'ls -l | tee list.txt\n# 显示结果并保存到文件\n\nmake 2>&1 | tee build.log\n# 保存构建输出\n\ncommand | tee -a app.log\n# 追加写入文件',
      tags: ['输出', '保存', '日志', '管道']
    },
    {
      cmd: 'history',
      title: '查看命令历史',
      cat: '系统',
      desc: '显示当前 shell 记录的历史命令（bash 常用）。可用 history n 查看最近 n 条；!n 执行第 n 条（谨慎），!! 执行上一条，!string 执行最近以 string 开头的命令。Ctrl+R 反向搜索历史（交互）。历史写入文件（如 ~/.bash_history）时机依赖 shell 设置（HISTFILE、HISTSIZE 等）。',
      usage: 'history [n]',
      example: 'history\n# 列出历史\n\nhistory 20\n# 最近 20 条\n\n!42\n# 执行历史编号 42（bash）\n\n!!\n# 执行上一条命令\n\n# 搜索：按 Ctrl+R 后输入关键字',
      tags: ['历史', '命令', 'shell']
    },
    {
      cmd: 'time',
      title: '测量命令执行时间',
      cat: '系统',
      desc: '统计命令的运行时间（real/user/sys）。shell 可能有内建 time，行为与 /usr/bin/time 略有差异；需要详细资源统计时可用 /usr/bin/time -v（GNU）。',
      usage: 'time 命令 [参数...]',
      example: 'time ls -R /usr\n# 显示耗时统计\n\n{ time sleep 1; } 2>&1\n# 在某些 shell 中需这样捕获输出\n\n/usr/bin/time -v your_cmd\n# 更详细的资源统计（GNU time）',
      tags: ['性能', '耗时', 'time']
    },
    {
      cmd: 'timeout',
      title: '限制命令运行时长',
      cat: '系统',
      desc: '在指定时间后向命令发送信号（默认 SIGTERM），超时则终止，常用于防止命令卡死。可用 -s 指定信号，--foreground 等选项视实现而定。',
      usage: 'timeout [选项] 持续时间 命令 [参数...]',
      example: 'timeout 5s sleep 10\n# 5 秒后终止 sleep，返回非零（视实现）\n\ntimeout 30 ping -c 100 example.com\n# 最多运行约 30 秒\n\ntimeout --signal=KILL 10s slow_cmd\n# 超时后发送 SIGKILL',
      tags: ['超时', '限制', 'timeout']
    },
    {
      cmd: 'nice / renice',
      title: '调整进程优先级',
      cat: '进程',
      desc: 'nice 启动时设置优先级（niceness，数值越大越“友好”、优先级越低，范围通常 -20 到 19，普通用户只能调高不能调低）。renice 调整已运行进程的优先级，需相应权限。',
      usage: 'nice [-n 值] 命令 | renice 优先级 [-p PID] [-u 用户]',
      example: 'nice -n 10 long_job\n# 以较低优先级运行\n\nrenice 5 -p 1234\n# 调整 PID 1234 的优先级\n\nrenice 10 -u alice\n# 调整用户 alice 的部分进程优先级（需权限）',
      tags: ['优先级', 'nice', 'renice', '进程']
    },
    {
      cmd: 'shutdown / reboot / poweroff',
      title: '关机与重启（systemd 常用）',
      cat: '系统',
      desc: 'shutdown 可安排定时关机/重启并通知用户（如 shutdown -h now、shutdown -r now）。reboot、poweroff 常为快捷命令（可能是 systemctl 的封装）。操作会影响所有用户，通常需要 root；在生产环境务必确认。',
      usage: 'shutdown [选项] 时间 [消息] | reboot | poweroff',
      example: 'sudo shutdown -h now\n# 立即关机\n\nsudo shutdown -r +5 "系统将在5分钟后重启"\n# 5 分钟后重启并广播消息\n\nsudo reboot\n# 立即重启\n\nsudo poweroff\n# 立即关机',
      tags: ['关机', '重启', 'shutdown', 'reboot', 'systemd']
    },
    {
      cmd: 'traceroute / tracepath',
      title: '追踪到目标的网络路径',
      cat: '网络',
      desc: 'traceroute 显示数据包到达目标经过的路由节点（TTL 递增探测），常用 UDP/ICMP（取决于实现与权限）。tracepath 类似且通常不需要特权，输出信息略有不同。结果受防火墙与 ICMP 策略影响，可能出现 *。',
      usage: 'traceroute [选项] 主机 | tracepath 主机',
      example: 'traceroute example.com\n# 跟踪路由（可能需 root 才能用某些模式）\n\ntraceroute -n 8.8.8.8\n# 不解析主机名，加快显示\n\ntracepath example.com\n# 无需 root 的路径探测（能力视系统而定）',
      tags: ['路由', '路径', '网络诊断', 'traceroute']
    },
    {
      cmd: 'md5sum / sha256sum',
      title: '计算文件校验和',
      cat: '文件',
      desc: 'md5sum、sha256sum（以及 sha1sum 等）计算文件的哈希值，用于完整性校验。校验时可用 -c 读取校验文件。注意 md5/sha1 抗碰撞性较弱，不应用于安全签名场景；sha256 更常用于完整性校验。',
      usage: 'md5sum 文件... | sha256sum 文件... | sha256sum -c 校验文件',
      example: 'sha256sum file.iso\n# 输出 SHA256 校验和\n\nmd5sum file.iso\n# 输出 MD5（仅用于完整性/兼容场景）\n\nsha256sum file1 file2 > SHA256SUMS\n# 生成校验文件\n\nsha256sum -c SHA256SUMS\n# 校验文件是否匹配',
      tags: ['校验', '哈希', 'sha256', 'md5', '完整性']
    },
    {
      cmd: 'tree',
      title: '以树形显示目录结构',
      cat: '目录',
      desc: 'tree 递归以树状图列出目录内容，便于直观查看层级。部分精简系统可能未预装（需单独安装包）。也可用 ls -R，但可读性不如 tree。',
      usage: 'tree [选项] [目录]',
      example: 'tree\n# 显示当前目录树\n\ntree -L 2\n# 限制显示深度为 2 层\n\ntree -a\n# 包含隐藏文件\n\ntree -d\n# 仅显示目录',
      tags: ['目录树', '结构', 'tree']
    },
    {
      cmd: 'cal',
      title: '显示日历',
      cat: '系统',
      desc: '在终端显示日历（默认当月）。可指定年月；不同实现参数略有差异（如 ncal）。适合快速查看日期。',
      usage: 'cal [[月] 年]',
      example: 'cal\n# 显示本月日历\n\ncal 2025\n# 显示整年日历（部分实现）\n\ncal 12 2025\n# 显示 2025 年 12 月',
      tags: ['日历', '日期', 'cal']
    },
    {
      cmd: 'alias / unalias',
      title: '设置命令别名',
      cat: '系统',
      desc: '为命令创建简短别名，提高输入效率。alias 查看或设置别名，unalias 删除别名；持久化需写入 shell 配置文件。',
      usage: 'alias [名称=\'命令\'] | unalias 名称',
      example: "alias ll='ls -alF'\n# 定义别名\n\nalias\n# 查看当前别名\n\nunalias ll\n# 删除别名",
      tags: ['别名', '快捷', 'shell', '配置']
    },
    {
      cmd: 'export',
      title: '设置环境变量',
      cat: '系统',
      desc: '设置环境变量并导出给当前 shell 及其子进程。持久化需写入 ~/.bashrc、~/.profile 等配置文件。',
      usage: 'export 变量名=值',
      example: 'export PATH="$PATH:/opt/bin"\n# 追加 PATH\n\nexport JAVA_HOME=/usr/lib/jvm/java-17\n# 设置变量\n\nenv | grep JAVA_HOME\n# 查看环境变量',
      tags: ['环境变量', 'PATH', '配置', 'shell']
    },
    {
      cmd: 'env / printenv',
      title: '查看环境变量',
      cat: '系统',
      desc: '显示当前环境变量；env 也可在临时修改环境后运行命令。',
      usage: 'env | printenv [变量名]',
      example: 'env\n# 列出所有环境变量\n\nprintenv HOME\n# 查看指定变量\n\nenv LANG=C ls\n# 以指定环境变量运行命令',
      tags: ['环境变量', '查看', '运行环境']
    },
    {
      cmd: 'who / w',
      title: '查看已登录用户',
      cat: '系统',
      desc: 'who 显示当前已登录用户及来源/终端；w 在 who 基础上显示每个用户正在执行的命令和负载，便于了解谁在用系统。',
      usage: 'who [选项] | w [选项]',
      example: 'who\n# 列出已登录用户\n\nw\n# 显示登录用户及当前活动\n\nwho -b\n# 显示上次系统启动时间（若支持）',
      tags: ['登录', '用户会话', '在线']
    },
    {
      cmd: 'last',
      title: '查看登录历史记录',
      cat: '系统',
      desc: '读取 /var/log/wtmp（及相关文件）显示历史登录/登出与系统重启等记录，用于审计或排查异常登录。',
      usage: 'last [选项] [用户名|终端]',
      example: 'last\n# 显示最近登录记录\n\nlast -n 10\n# 最近 10 条\n\nlast alice\n# 查看指定用户的登录历史',
      tags: ['登录历史', '审计', 'wtmp']
    },
    {
      cmd: 'type / command',
      title: '查看命令类型与解析位置',
      cat: '系统',
      desc: 'shell 内建 type 用于判断命令是别名、函数、内建还是外部程序；command -v 可脚本化检查命令是否存在。',
      usage: 'type 命令... | command -v 命令',
      example: 'type ls\n# 显示 ls 的解析类型（别名/内建/路径等）\n\ntype -a python3\n# 列出所有匹配项\n\ncommand -v node >/dev/null && echo "found"',
      tags: ['shell', '别名', '内建', '命令解析']
    },
    {
      cmd: 'crontab',
      title: '管理定时任务',
      cat: '系统',
      desc: '为当前用户设置按时间周期执行的计划任务。编辑后由 cron 服务按计划运行。',
      usage: 'crontab [-e|-l|-r]',
      example: 'crontab -l\n# 查看当前用户定时任务\n\ncrontab -e\n# 编辑定时任务\n\n# 示例：每天 2:30 执行脚本\n# 30 2 * * * /home/user/backup.sh',
      tags: ['定时任务', '计划', 'cron', '调度']
    },
    {
      cmd: 'man / --help / info',
      title: '查看命令帮助文档',
      cat: '查看',
      desc: 'man 打开手册页（man page），按 q 退出，/ 搜索，n/N 跳转；多数命令支持 --help 或 -h 输出简要用法。info 常用于 GNU 软件的更长文档（节点导航），不同系统可能未安装全部内容。shell 内建命令可用 help 命令名（如 help cd）查看 bash 内建帮助。',
      usage: 'man 命令 | 命令 --help | info 命令 | help 内建命令',
      example: 'man ls\n# 查看 ls 手册（q 退出，/ 搜索）\n\nls --help\n# 简要用法\n\nman -k keyword\n# 按关键字搜索手册（apropos）\n\ninfo coreutils "ls invocation"\n# 查看 info 文档（若已安装）\n\nhelp cd\n# 查看 bash 内建 cd 的帮助',
      tags: ['帮助', '文档', '手册', 'info', '用法']
    },
    {
      cmd: 'nano',
      title: '简单终端文本编辑器（nano）',
      cat: '查看',
      desc: 'nano 界面比 vi/vim 更接近“所见即输入”，底部会显示常用快捷键提示（^ 表示 Ctrl）。适合快速改配置文件；保存用 Ctrl+O，退出用 Ctrl+X。若文件为只读或无权限会提示，需用 sudo 或调整权限。',
      usage: 'nano [选项] 文件',
      example: 'nano file.txt\n# 打开或新建文件\n\n# 常用快捷键（nano 界面底部提示）：\n# Ctrl+O  保存（Write Out），回车确认文件名\n# Ctrl+X  退出；若有未保存修改会询问\n# Ctrl+W  搜索\n# Ctrl+K  剪切当前行（可多次剪切拼接）\n# Ctrl+U  粘贴\n# Ctrl+G  帮助',
      tags: ['编辑器', 'nano', '文本编辑', '终端']
    },
    {
      cmd: 'watch',
      title: '周期性执行并全屏刷新输出',
      cat: '系统',
      desc: 'watch 每隔一段时间重新执行命令并清屏显示结果，便于观察变化（如监控进程、磁盘、网络）。默认间隔约 2 秒，可用 -n 指定秒数；Ctrl+C 退出。注意命令中的管道/引号在 shell 中解析，复杂命令建议用引号包裹。',
      usage: 'watch [选项] 命令...',
      example: 'watch -n 1 date\n# 每秒刷新显示时间\n\nwatch -n 2 "df -h"\n# 每 2 秒查看磁盘使用\n\nwatch -d "ss -tuln"\n# -d 高亮显示变化（若支持）\n\nwatch -n 5 "ps aux | grep nginx"\n# 周期查看匹配进程（注意 grep 也可能匹配自身，视环境）',
      tags: ['监控', '周期', '刷新', 'watch']
    },
    {
      cmd: 'tmux',
      title: '终端复用器（tmux）',
      cat: '系统',
      desc: 'tmux 可在一个终端里创建多个会话/窗口/窗格，断线后会话可保留（配合重新 attach）。默认前缀键常为 Ctrl+b（以下用 C-b 表示）。会话与窗口/窗格概念不同：会话可包含多个窗口，窗口可分多个窗格。',
      usage: 'tmux [命令]',
      example: '# 会话\n# tmux            新建会话\n# tmux new -s dev 新建命名会话\n# tmux ls         列出会话\n# tmux attach -t dev  连接会话\n# tmux kill-session -t dev  删除会话\n\n# 在 tmux 内常用（先按 C-b，再按下键）：\n# c        新建窗口\n# n/p      下/上一个窗口\n# "        水平分割窗格\n# %        垂直分割窗格\n# 方向键   切换窗格\n# d        脱离（detach）会话\n# ,        重命名当前窗口',
      tags: ['终端复用', 'tmux', '会话', '远程']
    },
    {
      cmd: 'screen',
      title: '终端复用器（GNU screen）',
      cat: '系统',
      desc: 'screen 与 tmux 类似，用于会话保持与多窗口。默认前缀键常为 Ctrl+a（以下用 C-a 表示）。适合旧环境或习惯 screen 的场景；新项目更常见 tmux，但两者都很常用。',
      usage: 'screen [选项]',
      example: '# 常用命令（shell 中）\n# screen          新建会话\n# screen -S name  新建命名会话\n# screen -ls      列出会话\n# screen -r name  恢复会话\n\n# 在 screen 内常用（先按 C-a，再按键）：\n# c        新建窗口\n# n/p      下/上一个窗口\n# d        脱离会话\n# k        关闭当前窗口（有确认）\n# ?        查看帮助',
      tags: ['终端复用', 'screen', '会话', '远程']
    },
    {
      cmd: 'getent',
      title: '查询系统数据库条目',
      cat: '系统',
      desc: 'getent 从系统数据库（Name Service Switch）查询条目，如 passwd、group、hosts、services 等，结果反映系统实际解析顺序（可能包含 LDAP/NIS 等），比直接读 /etc/passwd 更贴近运行时。',
      usage: 'getent 数据库 [键...]',
      example: 'getent passwd alice\n# 查询用户 alice 的记录\n\ngetent group sudo\n# 查询组信息\n\ngetent hosts example.com\n# 解析主机名（类似 gethostbyname）\n\ngetent services 80\n# 按端口查服务名',
      tags: ['用户', '组', 'DNS', '查询', 'nss']
    },
  ];

  /* ============ 扩展命令（linux-ext.js）============
   * 让 linxu 主体文件保持可读：新增命令、选项、示例都写进扩展文件，
   * 这里做一次合并。扩展文件缺失时不影响原工具。 */
  var EXT = window.LinuxExt || { items: [], opts: {}, ex: {} };

  Array.prototype.push.apply(COMMANDS, EXT.items || []);

  /* 常用选项速查：键为 COMMANDS 里的 cmd 字段。
   * 每行格式「选项: 作用」，用 \n 分隔；尽量以 GNU 实现为准，差异较大处标注「视实现」。 */
  var OPTS = {
    'ls': [
      '-a: 显示所有条目，包含以 . 开头的隐藏文件（通常也包括 . 与 ..）',
      '-A: 同 -a，但不显示 . 和 ..',
      '-l: 长格式，显示权限、硬链接数、属主、属组、大小、修改时间、名称',
      '-h: 与 -l 搭配，把大小显示为 K/M/G 等人类可读单位',
      '-t: 按修改时间排序，最新的在前',
      '-S: 按文件大小排序，最大的在前',
      '-r: 反转排序结果',
      '-R: 递归列出所有子目录内容',
      '-1: 每行只输出一个名称，便于脚本处理',
      '-d: 只列出目录本身，不展开其内容',
      '-F: 按类型追加标识（/ 目录、* 可执行、@ 符号链接、= 套接字）',
      '-i: 显示 inode 号',
      '-n: 以数字显示 UID/GID，而不是用户名/组名（与 -l 搭配）',
      '-p: 只给目录追加 / 标识',
      '--color[=WHEN]: 彩色输出，WHEN 可为 always / auto / never'
    ].join('\n'),
    'cd': [
      '-P: 使用物理路径，解析符号链接后再切换',
      '-L: 使用逻辑路径，保留符号链接形式（多数 shell 默认）',
      '--: 选项结束，后面即使以 - 开头也按目录名处理',
      'cd -: 回到上一次所在目录，并打印该路径（shell 内建行为）'
    ].join('\n'),
    'pwd': [
      '-P: 输出物理路径，解析掉符号链接',
      '-L: 输出逻辑路径，保留符号链接（默认，视实现）'
    ].join('\n'),
    'mkdir': [
      '-p: 递归创建多级目录，目录已存在时不报错',
      '-m MODE: 创建时直接指定权限（如 -m 755）',
      '-v: 每创建一个目录就输出一条信息',
      '--parents: 与 -p 相同（GNU 长选项）'
    ].join('\n'),
    'rmdir': [
      '-p: 删除目录后，若其父目录也变空则一并递归删除',
      '-v: 显示删除过程',
      '--ignore-fail-on-non-empty: 目录非空时不报错（GNU）',
      '注意: 只能删空目录；删非空目录请用 rm -r'
    ].join('\n'),
    'cp': [
      '-r / -R: 递归复制目录及其内容',
      '-a: 归档模式，尽量保留权限、时间、链接等属性（通常隐含 -r）',
      '-i: 覆盖已存在目标前交互确认',
      '-f: 目标无法打开时先删除再尝试（强制覆盖）',
      '-n: 不覆盖已存在的目标文件',
      '-u: 仅在源比目标新、或目标不存在时才复制',
      '-v: 显示复制过程',
      '-p: 保留权限、属主与时间戳（普通用户无法保留属主）',
      '--preserve=LIST: 精确指定要保留的属性（mode/ownership/timestamps/links/xattr）',
      '-l: 创建硬链接而不是复制内容',
      '-s: 创建符号链接而不是复制内容',
      '-t DIR: 把 DIR 当作目标目录，源参数全部放在后面',
      '注意: cp -r src dst 若 dst 已存在，结果是 dst/src'
    ].join('\n'),
    'mv': [
      '-i: 覆盖已存在目标前交互确认',
      '-f: 强制覆盖，不询问',
      '-n: 不覆盖已存在的目标',
      '-u: 仅在源比目标新、或目标不存在时才移动',
      '-v: 显示移动过程',
      '-b: 覆盖前先备份目标文件（生成 ~ 结尾的备份）',
      '-t DIR: 把 DIR 当作目标目录',
      '注意: 同分区是改名（快）；跨分区是先复制再删除'
    ].join('\n'),
    'rm': [
      '-r / -R: 递归删除目录及其内容',
      '-f: 忽略不存在的文件，且不再提示确认',
      '-i: 每删除一项都询问一次',
      '-I: 删除超过 3 个文件或递归删除前，只询问一次（比 -i 温和）',
      '-d: 删除空目录（等价 rmdir）',
      '-v: 显示删除过程',
      '--preserve-root: 拒绝删除 /（GNU 默认开启）',
      '--no-preserve-root: 取消上述保护，极度危险',
      '危险: 先用 ls 或 echo 确认通配符展开范围，再执行删除'
    ].join('\n'),
    'touch': [
      '-a: 只更新访问时间（atime）',
      '-m: 只更新修改时间（mtime）',
      '-c / --no-create: 文件不存在时不创建',
      '-t STAMP: 指定时间，格式 [[CC]YY]MMDDhhmm[.ss]',
      '-d STRING: 用可读日期字符串指定时间（如 -d "2024-01-01 10:00"）',
      '-r FILE: 使用参考文件的时间',
      '-h: 作用于符号链接本身而不是其目标（视实现）'
    ].join('\n'),
    'cat': [
      '-n: 给所有输出行编号（空行也编号）',
      '-b: 只给非空行编号（覆盖 -n）',
      '-s: 把连续多个空行压缩成一个空行',
      '-A: 显示所有不可见字符，等价于 -vET',
      '-E: 在每行结尾显示 $',
      '-T: 把 Tab 显示为 ^I',
      '-e: 等价于 -vE',
      '-t: 等价于 -vT',
      '-v: 显示非打印字符（Tab、换行除外）',
      '注意: > 覆盖目标、>> 追加；大文件用 less'
    ].join('\n'),
    'more': [
      '-n NUM: 每屏显示 NUM 行',
      '-d: 显示翻页与退出提示（如 "Press space to continue"）',
      '-s: 把连续空行压缩为一行（实现相关）',
      '-c: 逐屏清屏后重绘而不是滚动（实现相关）',
      '+NUM: 从第 NUM 行开始显示',
      '+/PATTERN: 从第一次匹配 PATTERN 的位置开始显示',
      '交互: 空格翻页、Enter 下一行、q 退出、h 帮助（视实现）'
    ].join('\n'),
    'less': [
      '-N: 显示行号',
      '-S: 长行不折行，改为横向滚动（表格类日志更好读）',
      '-i: 搜索时忽略大小写（若查询含大写则仍区分）',
      '-I: 搜索时始终忽略大小写',
      '-F: 内容不足一屏时直接退出（适合短文件）',
      '-X: 退出时不清屏，保留内容在终端',
      '-R: 允许显示 ANSI 颜色转义（看彩色日志必需）',
      '-G: 关闭搜索高亮（提升大文件性能）',
      '+F: 像 tail -f 一样跟踪文件末尾',
      '交互: 空格/b 翻页、g/G 首尾、/ 与 ? 搜索、n/N 跳转、q 退出'
    ].join('\n'),
    'vi / vim': [
      '默认(正常)模式: 打开后即处于此模式，按键是命令而非输入',
      'i: 在光标前进入插入模式；a 光标后；o 下方新行；O 上方新行',
      'Esc: 从插入/可视/命令行模式回到正常模式',
      ':w: 保存；:q 退出；:wq 或 :x 保存并退出；:q! 放弃修改强制退出',
      'ZZ: 正常模式下保存并退出（等价 :wq）',
      'dd: 删除（剪切）当前行；N dd 删除 N 行',
      'yy: 复制当前行；p 粘贴到光标后；P 粘贴到光标前',
      'u: 撤销；Ctrl+r 重做',
      'gg / G: 跳到文件首 / 尾；N G 跳到第 N 行；:N 同样效果',
      '/pattern: 向下搜索；?pattern 向上；n 下一个；N 上一个',
      ':set nu: 显示行号（:set nonu 关闭）',
      ':s/old/new/g: 当前行替换；:%s/old/new/g 全文替换；加 c 逐个确认',
      'v: 可视模式选择字符；V 按行选择；Ctrl+v 块选择',
      ':e! : 放弃修改重新加载；:set paste 粘贴前关闭自动缩进'
    ].join('\n'),
    'head': [
      '-n NUM: 显示前 NUM 行（默认 10）',
      '-n -NUM: 除最后 NUM 行外全部显示',
      '-c NUM: 显示前 NUM 个字节',
      '-q: 多文件时不打印文件名标题',
      '-v: 多文件时总是打印文件名标题',
      '-z: 以 NUL 而不是换行作为记录分隔（GNU，配合 -0 工具）'
    ].join('\n'),
    'tail': [
      '-n NUM: 显示末尾 NUM 行（默认 10）',
      '-n +NUM: 从第 NUM 行开始显示到文件末尾',
      '-c NUM: 按字节取末尾',
      '-f: 跟踪文件增长，新写入的内容实时输出',
      '-F: 同 -f，但文件被轮转/重建后会自动重新打开（日志必备）',
      '--pid=PID: 与 -f 搭配，进程退出后自动结束跟踪',
      '-s SEC: 与 -f 搭配，设置轮询间隔秒数',
      '-q / -v: 多文件时是否打印文件名标题'
    ].join('\n'),
    'grep': [
      '-i: 忽略大小写',
      '-v: 反向选择，输出不含匹配的行',
      '-n: 输出匹配行的行号',
      '-c: 只输出每个文件的匹配行数',
      '-l: 只输出包含匹配的文件名',
      '-L: 只输出不包含匹配的文件名',
      '-r: 递归搜索目录；-R 同时跟随符号链接（差异视实现）',
      '-w: 按整词匹配',
      '-x: 整行完全匹配',
      '-F: 按固定字符串匹配，不解析正则',
      '-E: 使用扩展正则（ERE）',
      '-P: 使用 Perl 正则（GNU grep，非标准）',
      '-e PATTERN: 指定模式，可重复多次做多模式匹配',
      '-f FILE: 从文件读取模式，每行一个',
      '-A NUM: 同时输出匹配行之后的 NUM 行',
      '-B NUM: 同时输出匹配行之前的 NUM 行',
      '-C NUM: 同时输出匹配行前后各 NUM 行',
      '-a: 把二进制文件当作文本处理',
      '-I: 跳过二进制文件',
      '-o: 只输出匹配到的部分，而不是整行',
      '-m NUM: 每个文件最多匹配 NUM 次后停止',
      '-q: 静默模式，仅用退出码表示是否匹配（脚本常用）',
      '-Z: 文件名后输出 NUL，便于配合 xargs -0',
      '--color=auto: 高亮匹配文本'
    ].join('\n'),
    'find': [
      '-name PATTERN: 按文件名匹配（支持通配符，记得加引号）',
      '-iname PATTERN: 按文件名匹配，忽略大小写',
      '-path PATTERN: 按完整路径匹配',
      '-type f|d|l: 按类型筛选，f 普通文件、d 目录、l 符号链接',
      '-maxdepth N: 最多向下遍历 N 层（GNU/BSD 常见）',
      '-mindepth N: 从第 N 层开始才算匹配',
      '-size +NM / -NM: 大于/小于 N 个块（结合 c 为字节、k 为 KB、M 为 MB）',
      '-mtime -N / +N: 修改时间在 N 天内 / 超过 N 天（按 24 小时计）',
      '-mmin -N: 修改时间在 N 分钟内',
      '-atime / -ctime: 按访问时间 / 状态变更时间筛选',
      '-newer FILE: 比参考文件更新的文件',
      '-user / -group: 按属主 / 属组筛选',
      '-perm MODE: 按权限位筛选（-perm -644 表示至少包含这些位）',
      '-empty: 空文件或空目录',
      '-print: 输出路径（默认动作）',
      '-print0: 用 NUL 分隔输出，配合 xargs -0 处理特殊文件名',
      '-delete: 直接删除匹配项（不可恢复，先用 -print 预览）',
      '-exec CMD {} \\;: 对每个匹配执行一次命令，{} 为路径占位符',
      '-exec CMD {} +: 尽量把多个路径合并成一次调用，速度快得多',
      '-prune: 不再进入该目录继续查找（常与 -path 组合）',
      '-o / -a / !: 逻辑或 / 与 / 取反，用于组合条件'
    ].join('\n'),
    'locate': [
      '-i: 忽略大小写',
      '-l NUM: 只输出前 NUM 条结果',
      '-n NUM: 同 -l（不同实现写法不同）',
      '-c: 只统计匹配数量',
      '-r REGEXP: 使用正则匹配',
      '-b: 只匹配路径中的文件名部分',
      '-e: 要求匹配的路径真实存在',
      '注意: 依赖 updatedb 生成的数据库，刚创建的文件可能查不到；手动执行 sudo updatedb 更新'
    ].join('\n'),
    'which / whereis': [
      'which -a: 列出 PATH 中所有同名可执行文件，而不只是第一个',
      'which -p: 检查 PATH 全部路径，不因权限问题提前跳过（视实现）',
      'whereis -b: 只查可执行文件',
      'whereis -m: 只查手册页',
      'whereis -s: 只查源代码',
      'whereis -B/-M/-S DIR: 指定搜索可执行/手册/源码的目录',
      '注意: which 只查 PATH 中的外部命令，别名与 shell 内建请用 type'
    ].join('\n'),
    'chmod': [
      '-R: 递归处理目录及其内容',
      '-v: 显示每个被处理的文件（即使未变更）',
      '-c: 只在权限实际变化时输出',
      '-f: 抑制大部分错误信息',
      '--reference=RFILE: 采用 RFILE 的权限，而不是手写模式',
      '数字模式: 三位 ugo，r=4 w=2 x=1（如 755=rwxr-xr-x，644=rw-r--r--）',
      '四位数字: 首位为特殊位，4=setuid、2=setgid、1=sticky（如 4755、1777）',
      '符号模式: who(u/g/o/a) + op(+/-/=) + perm(r/w/x/s/t)',
      'X: 仅对目录或已具可执行位的文件加 x（递归时比 x 安全）',
      'u+s / g+s: 设置 setuid / setgid；o+t 设置目录粘滞位（如 /tmp）',
      '注意: 对混合树递归设 644 会让目录失去 x，进而无法进入'
    ].join('\n'),
    'chown': [
      '-R: 递归修改目录及其内容',
      '-v: 显示处理过程',
      '-c: 只显示实际发生变化的项',
      '-f: 抑制错误信息',
      '-h: 修改符号链接本身而不是它指向的目标',
      '--reference=RFILE: 采用 RFILE 的属主与属组',
      '--from=OLDUSER: 只修改原本属于 OLDUSER 的文件（GNU）',
      '写法: 用户、用户:组、:组（只改组），只写用户时属组不变',
      '注意: 通常需要 root；递归前确认路径'
    ].join('\n'),
    'chgrp': [
      '-R: 递归修改目录及其内容',
      '-v: 显示处理过程',
      '-c: 只显示实际变化',
      '-f: 抑制错误信息',
      '-h: 作用于符号链接本身',
      '--reference=RFILE: 采用 RFILE 的属组',
      '注意: 只能改到自己所属的组，或需要 root 权限'
    ].join('\n'),
    'umask': [
      'umask: 不带参数时显示当前掩码（八进制）',
      'umask -S: 以符号形式显示（如 u=rwx,g=rx,o=rx）',
      'umask 022: 新建文件 644、新建目录 755',
      'umask 077: 新建文件 600、新建目录 700（私有）',
      'umask -p: 输出可直接执行的 umask 语句，便于写入脚本（GNU）',
      '原理: 权限 = 0777 减去掩码中被清除的位；文件默认不带 x'
    ].join('\n'),
    'ln': [
      'ln SRC LINK: 创建硬链接（同一分区内，多个目录项指向同一 inode）',
      '-s: 创建符号链接（软链接），可跨分区、可指向目录',
      '-f: 目标已存在时先删除再创建',
      '-i: 目标已存在时询问',
      '-n: 目标是符号链接指向的目录时，替换链接本身而不是往目录里建',
      '-r: 创建相对路径的符号链接（GNU）',
      '-v: 显示创建过程',
      '-T: 始终把目标当作普通文件处理，不当作目录（GNU）',
      '注意: 硬链接不能跨文件系统，也不能指向目录；删源文件硬链接仍可访问'
    ].join('\n'),
    'df': [
      '-h: 人类可读单位（K/M/G）',
      '-H: 按 1000 进制而不是 1024 进制',
      '-T: 同时显示文件系统类型',
      '-i: 显示 inode 使用情况（inode 耗尽也会报“磁盘满”）',
      '-a: 包含伪文件系统在内的所有条目',
      '-x TYPE: 排除指定类型的文件系统',
      '-t TYPE: 只显示指定类型的文件系统',
      '-l: 只显示本地文件系统',
      '--total: 末尾追加一行汇总（GNU）'
    ].join('\n'),
    'du': [
      '-h: 人类可读单位',
      '-s: 只输出每个参数的总计，不展开子目录',
      '-a: 同时列出所有文件，而不只是目录',
      '-c: 末尾追加总计行',
      '-d N / --max-depth=N: 限制统计深度（-d 1 只看一层）',
      '-x: 不跨越文件系统边界',
      '-L: 跟随符号链接（默认不跟随）',
      '--exclude=PATTERN: 排除匹配的路径',
      '--apparent-size: 按表观大小统计而不是实际占用块数'
    ].join('\n'),
    'mount / umount': [
      'mount: 不带参数时列出当前挂载的所有文件系统',
      'mount -t TYPE: 指定文件系统类型（如 ext4、xfs、nfs、cifs）',
      'mount -o OPTIONS: 挂载选项，逗号分隔（ro 只读、rw 读写、noexec、nosuid、remount 重新挂载）',
      'mount -a: 挂载 /etc/fstab 中标记为自动挂载的全部条目',
      'mount -r / -w: 只读 / 读写挂载',
      'mount --bind OLD NEW: 把一个目录绑定挂载到另一个位置',
      'umount 挂载点: 卸载',
      'umount -l: 惰性卸载，等不再被占用后再真正释放',
      'umount -f: 强制卸载（网络文件系统卡死时常用）',
      '注意: 设备被进程占用时卸载会报 target is busy，可用 lsof 或 fuser 排查'
    ].join('\n'),
    'free': [
      '-h: 人类可读单位',
      '-m / -g: 以 MB / GB 为单位显示',
      '-s SEC: 每隔 SEC 秒刷新一次输出',
      '-c NUM: 与 -s 搭配，刷新 NUM 次后退出',
      '-t: 末尾增加一行总计',
      '-w: 把 buff/cache 拆成 buff 与 cache 两列（较老实现）',
      '-l: 显示 low/high 内存明细（较老实现）',
      '看 available: 比 free 更能反映还能分配多少内存，不要只看 free 列'
    ].join('\n'),
    'top / htop': [
      'top -d SEC: 刷新间隔秒数（也可写成 -d 1.5）',
      'top -n NUM: 刷新 NUM 次后自动退出，适合脚本采集',
      'top -p PID,...: 只监控指定进程',
      'top -u USER: 只显示指定用户的进程',
      'top -b: 批处理模式，输出为纯文本（重定向到文件时必需）',
      'top -H: 按线程显示',
      'top -c: 显示完整命令行而不是仅进程名',
      '交互(运行中): P 按 CPU 排序、M 按内存排序、T 按时间排序、k 杀进程、1 展开每核、q 退出',
      'htop: F3 搜索、F4 过滤、F5 树状、F6 排序、F9 杀进程、F10 退出'
    ].join('\n'),
    'ps': [
      'ps aux: BSD 风格，列出所有用户的全部进程（含 CPU/内存占比、完整命令）',
      'ps -ef: System V 风格，列出全部进程（含 PPID、启动时间）',
      '-e: 所有进程；-f 完整格式；-l 长格式',
      '-u USER: 只看指定用户的进程',
      '-p PID: 只看指定 PID（可逗号分隔多个）',
      '-o FORMAT: 自定义输出列，如 -o pid,ppid,cmd,%cpu,%mem',
      '--forest: 以树状显示父子关系',
      '-T: 显示线程',
      '-L: 显示线程及其 LWP',
      '-ww: 不截断命令行宽度',
      '-N / --deselect: 反向选择（排除匹配项）',
      '-C NAME: 按进程名精确筛选（GNU）'
    ].join('\n'),
    'kill / killall': [
      'kill -l: 列出所有可用信号名与编号',
      'kill PID: 默认发送 SIGTERM(15)，请求进程优雅退出',
      'kill -9 PID / -KILL: 发送 SIGKILL，强制杀死，进程无法清理（最后手段）',
      'kill -1 / -HUP: 挂起信号，很多守护进程用它重新加载配置',
      'kill -2 / -INT: 相当于 Ctrl+C',
      'kill -15 / -TERM: 优雅终止（默认）',
      'kill -0 PID: 不发信号，只检查进程是否存在（脚本常用）',
      'kill -s SIG PID: 用名字指定信号',
      'killall NAME: 按进程名杀，-i 逐个确认、-u USER 限定用户、-9 强制',
      'pkill: 支持模式匹配，可配合 -f 匹配完整命令行',
      '注意: 先 TERM 后 KILL，直接 -9 可能丢数据'
    ].join('\n'),
    'nohup / &': [
      '&: 把命令放到后台运行，但仍绑定当前终端；终端关闭时可能被 SIGHUP 终止',
      'nohup CMD: 忽略 SIGHUP，退出终端后仍继续运行',
      'nohup CMD & : 后台运行且不受挂断影响（最常用组合）',
      'nohup CMD > out.log 2>&1 & : 同时把标准输出与错误重定向到日志',
      'disown: 把已有后台作业从 shell 作业表移除，使其不受退出影响',
      'setsid CMD: 新会话中运行，彻底脱离终端（比 nohup 更彻底）',
      'jobs: 查看当前 shell 的后台作业；fg/bg 切换前后台',
      '长期任务更推荐 tmux / screen，能重新接管交互'
    ].join('\n'),
    'jobs / fg / bg': [
      'jobs: 列出当前 shell 的作业及编号（[1]、[2]…）',
      'jobs -l: 同时显示 PID',
      'fg %N: 把编号 N 的作业切回前台',
      'bg %N: 让暂停中的作业在后台继续运行',
      'Ctrl+Z: 挂起当前前台作业（发送 SIGTSTP）',
      'Ctrl+C: 中断当前前台作业（发送 SIGINT）',
      'kill %N: 按作业编号结束作业',
      '注意: 作业表是当前 shell 私有的，换个终端就看不到了'
    ].join('\n'),
    'systemctl': [
      'systemctl status UNIT: 查看服务状态、最近日志与进程',
      'systemctl start / stop / restart UNIT: 启动 / 停止 / 重启',
      'systemctl reload UNIT: 重新加载配置（不中断进程）',
      'systemctl enable / disable UNIT: 设置 / 取消开机自启',
      'systemctl enable --now UNIT: 设为开机自启并立即启动',
      'systemctl is-active / is-enabled UNIT: 判断运行 / 自启状态（脚本友好）',
      'systemctl list-units --type=service: 列出所有服务单元',
      'systemctl list-unit-files: 列出所有单元文件及其启用状态',
      'systemctl daemon-reload: 修改 unit 文件后重新加载配置',
      'systemctl --failed: 只列出失败的单元',
      'systemctl mask / unmask UNIT: 彻底禁止 / 恢复某单元被启动',
      'systemctl cat / edit UNIT: 查看 / 覆盖编辑 unit 文件'
    ].join('\n'),
    'journalctl': [
      '-u UNIT: 只看指定服务的日志',
      '-f: 实时跟踪新增日志（类似 tail -f）',
      '-n NUM: 最近 NUM 条（默认 10）',
      '-r: 倒序，最新在前',
      '-p LEVEL: 按优先级过滤（err、warning、info、debug，或 0-7）',
      '--since / --until: 时间范围，如 --since "1 hour ago"、"2024-01-01 10:00"',
      '-b: 只看本次启动；-b -1 看上一次启动',
      '-k: 只看内核消息（相当于 dmesg）',
      '-o short|json|cat: 输出格式',
      '-x: 附带解释性帮助信息',
      '--no-pager: 不分页，直接输出（管道/脚本必需）',
      '-g PATTERN: 按消息内容 grep（systemd 较新版本）',
      '--disk-usage / --vacuum-time=7d: 查看 / 清理日志占用'
    ].join('\n'),
    'uname': [
      '-a: 显示全部信息（内核名、主机名、版本、架构等）',
      '-s: 内核名称（Linux）',
      '-r: 内核发行版本号',
      '-m: 硬件架构（x86_64、aarch64）',
      '-n: 主机名',
      '-v: 内核构建版本',
      '-o: 操作系统名（GNU/Linux）',
      '-p: 处理器类型（常显示 unknown）',
      '-i: 硬件平台（常显示 unknown）',
      '-a 之外常用组合: uname -mrs'
    ].join('\n'),
    'hostname / hostnamectl': [
      'hostname: 显示当前主机名',
      'hostname NEWNAME: 临时修改主机名（重启失效，需 root）',
      'hostname -f: 显示完整域名（FQDN）',
      'hostname -s: 只显示短名（第一个点之前）',
      'hostname -I: 显示所有网络地址（GNU 扩展）',
      'hostnamectl: 显示主机名、操作系统、内核、虚拟化等概况',
      'hostnamectl set-hostname NAME: 永久修改主机名（systemd）',
      'hostnamectl status: 同不带参数的 hostnamectl'
    ].join('\n'),
    'date': [
      'date: 显示当前日期时间',
      'date +FORMAT: 自定义格式，%Y 年、%m 月、%d 日、%H 时、%M 分、%S 秒、%F 等价 %Y-%m-%d、%T 等价 %H:%M:%S',
      'date -u: 以 UTC 显示',
      'date -d "STRING": 解析并显示指定时间，如 -d "yesterday"、-d "@1700000000"（GNU）',
      'date +%s: 输出 Unix 时间戳（秒）',
      'date -R: 输出 RFC 2822 格式（邮件/日志常用）',
      'date -Iseconds: 输出 ISO 8601 带时区',
      'date -s "STRING": 设置系统时间（需 root）',
      'TZ=Asia/Shanghai date: 临时用指定时区显示'
    ].join('\n'),
    'uptime': [
      'uptime: 显示当前时间、开机时长、登录用户数、1/5/15 分钟平均负载',
      'uptime -p: 以可读短语输出开机时长（GNU）',
      'uptime -s: 输出系统启动时刻（GNU）',
      '看负载: 平均负载持续高于 CPU 核心数，说明有排队'
    ].join('\n'),
    'whoami / id': [
      'whoami: 只输出当前用户名',
      'id: 输出 UID、GID 及所属全部组',
      'id -u: 只输出 UID（脚本判断 root 常用 [ "$(id -u)" -eq 0 ]）',
      'id -g / -G: 主组 GID / 所有组 GID',
      'id -un / -gn: 以名称而不是数字显示用户 / 组',
      'id USER: 查看指定用户的信息',
      'groups: 只列出当前用户所属的组名'
    ].join('\n'),
    'sudo': [
      'sudo CMD: 以 root（或目标用户）身份执行单条命令',
      'sudo -u USER CMD: 以指定用户身份执行',
      'sudo -i: 启动一个 root 登录 shell（环境变量按 root 配置）',
      'sudo -s: 启动 root shell，但保留当前环境',
      'sudo -l: 列出当前用户被允许执行的 sudo 命令',
      'sudo -k: 立即失效已缓存的免密凭据',
      'sudo -E: 保留当前用户的环境变量',
      'sudo -v: 预先刷新凭据有效期，避免中途再输密码',
      'sudo !!: 用 sudo 重跑上一条命令',
      '注意: 危险操作前用 sudo -l 确认权限范围，配置在 /etc/sudoers（用 visudo 编辑）'
    ].join('\n'),
    'su': [
      'su: 切换到 root（需要 root 密码）',
      'su -: 切换并加载目标用户的完整登录环境（推荐）',
      'su USER: 切换到指定用户',
      'su -c "CMD": 以目标用户身份执行单条命令后返回',
      'su -s SHELL: 指定使用的 shell',
      'su -l: 同 su -',
      '注意: su 需要目标账户密码；sudo 只需自己的密码且可细粒度授权，生产环境更推荐 sudo'
    ].join('\n'),
    'useradd / usermod / userdel': [
      'useradd -m USER: 创建用户并生成家目录（发行版默认行为不同，建议显式写 -m）',
      'useradd -m -s /bin/bash USER: 同时指定登录 shell',
      'useradd -G GROUP1,GROUP2 USER: 追加到附加组',
      'useradd -g GROUP: 指定主组',
      'useradd -d DIR: 指定家目录路径',
      'useradd -u UID: 指定 UID',
      'useradd -r: 创建系统账户（不建家目录、UID 较小）',
      'useradd -e YYYY-MM-DD: 设置账户过期日期',
      'usermod -aG GROUP USER: 追加附加组（漏掉 -a 会把附加组覆盖掉，务必注意）',
      'usermod -s SHELL / -d DIR / -l NEWNAME: 改 shell / 家目录 / 登录名',
      'usermod -L / -U: 锁定 / 解锁账户密码',
      'userdel USER: 删除用户；userdel -r USER 连家目录与邮件一起删（不可恢复）',
      '注意: 修改后用 id USER 或 groups USER 验证'
    ].join('\n'),
    'passwd': [
      'passwd: 修改当前用户自己的密码',
      'sudo passwd USER: 由 root 修改指定用户的密码',
      'passwd -l USER: 锁定账户（在密码前加 !）',
      'passwd -u USER: 解锁账户',
      'passwd -d USER: 清空密码（极不安全，仅特殊场景）',
      'passwd -e USER: 强制用户下次登录时修改密码',
      'passwd -S USER: 查看密码状态（是否已设、是否锁定）',
      'chage -l USER: 查看密码有效期策略（比 passwd 更全）',
      '注意: 密码强度由 PAM 策略控制，弱密码会被拒绝'
    ].join('\n'),
    'ip': [
      'ip a / ip addr: 查看所有接口的地址信息',
      'ip -br a: 简洁输出（接口名、状态、地址一行一个）',
      'ip -4 / -6: 只看 IPv4 / IPv6',
      'ip a show dev eth0: 只看指定接口',
      'ip link show: 查看链路层状态（UP/DOWN、MAC）',
      'ip link set eth0 up|down: 启停网卡（需 root）',
      'ip r / ip route: 查看路由表',
      'ip route get 8.8.8.8: 查看到某目标会走哪条路由与出口',
      'ip neigh: 查看 ARP/邻居表（替代 arp -a）',
      'ip addr add 192.168.1.10/24 dev eth0: 添加地址（临时，重启失效）',
      'ip route add default via 192.168.1.1: 添加默认网关（临时）',
      'ip -s link: 显示收发统计与错误计数'
    ].join('\n'),
    'dig': [
      'dig DOMAIN: 查询 A 记录（默认）',
      'dig DOMAIN TYPE: 指定类型，A/AAAA/MX/TXT/NS/CNAME/SOA/PTR 等',
      'dig @SERVER DOMAIN: 向指定 DNS 服务器查询（如 @8.8.8.8）',
      'dig +short: 只输出结果值，便于脚本处理',
      'dig +noall +answer: 只保留 answer 段，输出干净',
      'dig -x IP: 反查 PTR 记录',
      'dig +trace: 从根域名开始逐级跟踪解析过程',
      'dig +tcp: 强制使用 TCP 而不是 UDP',
      'dig +dnssec: 请求 DNSSEC 记录',
      'dig ANY / AXFR: 查询全部记录 / 尝试区域传送（多数服务器已禁用）',
      '看结果: status 为 NOERROR 正常、NXDOMAIN 域名不存在、SERVFAIL 服务器故障；ANSWER SECTION 是结果'
    ].join('\n'),
    'nslookup': [
      'nslookup DOMAIN: 用系统配置的 DNS 查询',
      'nslookup DOMAIN SERVER: 向指定服务器查询',
      'nslookup -type=TYPE DOMAIN: 指定记录类型（mx、txt、ns、aaaa 等）',
      'nslookup -type=any DOMAIN: 查询所有类型（视服务器策略）',
      'nslookup -debug DOMAIN: 输出完整请求与响应细节',
      'nslookup -timeout=N: 设置超时秒数',
      '交互模式: 直接运行 nslookup 后可用 server、set type=、exit 等子命令',
      '对比: dig 输出更详细且更适合脚本，nslookup 更精简'
    ].join('\n'),
    'mtr': [
      'mtr HOST: 交互式实时显示各跳丢包率与延迟（q 退出）',
      'mtr -r HOST: 报告模式，输出一次统计后退出',
      'mtr -w HOST: 宽输出，不截断主机名',
      'mtr -n HOST: 不解析主机名，数字显示',
      'mtr -c NUM HOST: 发送 NUM 轮探测后结束',
      'mtr -i SEC HOST: 探测间隔秒数',
      'mtr -4 / -6: 强制 IPv4 / IPv6',
      'mtr -T / -u: 使用 TCP / UDP 探测（绕开 ICMP 被拦截的情况）',
      'mtr -P PORT: 与 -T 搭配指定目标端口',
      '读结果: 中间跳的丢包若在后续跳恢复，通常是 ICMP 限速而非真丢包'
    ].join('\n'),
    'ping': [
      '-c NUM: 发送 NUM 个包后停止（Linux 默认无限）',
      '-i SEC: 发包间隔秒数（默认 1）',
      '-s SIZE: 指定数据部分字节数',
      '-W SEC: 等待单次响应的超时时间',
      '-w SEC: 整个命令的总超时时间',
      '-t TTL: 设置 TTL',
      '-I IFACE/IP: 指定出口网卡或源地址',
      '-4 / -6: 强制 IPv4 / IPv6',
      '-f: 洪泛模式（需 root，慎用）',
      '-q: 只输出汇总统计',
      '-D: 输出时间戳（便于对齐日志）',
      '读结果: time 为往返延迟，loss 为丢包率；不通也可能是对方禁 ping 或防火墙拦截 ICMP'
    ].join('\n'),
    'ss / netstat': [
      '-t / -u: 只看 TCP / UDP',
      '-l: 只看监听状态的套接字',
      '-n: 不解析服务名与主机名（数字显示，快且准确）',
      '-p: 显示所属进程（多数情况需 root 才能看到别人的进程）',
      '-a: 全部套接字（含监听与非监听）',
      '-s: 输出协议统计摘要',
      '-e: 显示套接字详细信息（inode、uid 等）',
      '-o: 显示定时器信息',
      'ss -tn state established: 只看已建立的 TCP 连接',
      'ss -tulnp: 最常用的“谁在监听哪个端口”组合',
      'ss -tlnp "sport = :80": 按端口过滤（ss 支持过滤表达式）',
      'netstat: 同义选项 -tulnp；-r 看路由表、-i 看接口统计；net-tools 新系统可能未预装',
      '注意: -p 看不到进程通常是权限不足，用 sudo 重试'
    ].join('\n'),
    'curl': [
      '-I: 只发 HEAD 请求，查看响应头（调试接口最快）',
      '-i: 输出中包含响应头',
      '-v: 详细模式，显示请求/响应全过程与握手信息',
      '-s: 静默模式，不显示进度与错误；-S 与 -s 搭配仍显示错误',
      '-L: 自动跟随 3xx 重定向',
      '-o FILE: 把响应体写入文件；-O 用远端文件名保存',
      '-X METHOD: 指定方法（POST/PUT/DELETE/PATCH）',
      '-H HEADER: 添加请求头，可多次使用（例如 Content-Type 这样的名值对）',
      '-d DATA: 发送请求体（默认转为 POST）；-d @file 从文件读取',
      '--data-urlencode: 对请求体做 URL 编码（表单常用）',
      '-F "k=v": 以 multipart/form-data 上传表单或文件（-F "file=@path"）',
      '-u USER:PASS: HTTP Basic 认证',
      '-b / -c: 发送 cookie / 把响应的 cookie 写入文件',
      '-k: 跳过 TLS 证书校验（仅调试自签证书时使用）',
      '--connect-timeout / -m: 连接超时 / 整体最大耗时（秒）',
      '-w "%{http_code}\\n": 输出状态码等指标（脚本判断成败常用）',
      '-x PROXY: 通过代理访问',
      '--retry N: 失败自动重试 N 次'
    ].join('\n'),
    'wget': [
      'wget URL: 下载到当前目录，保留远端文件名',
      '-O FILE: 指定输出文件名（-O - 输出到标准输出）',
      '-c: 断点续传',
      '-b: 后台下载，日志写入 wget-log',
      '-q: 静默；-v 详细（默认）',
      '-P DIR: 指定保存目录',
      '-r: 递归下载（整站镜像，慎用）',
      '-np: 递归时不向上进入父目录',
      '-l N: 递归深度限制',
      '-k: 下载后把 HTML 中的链接转换为本地相对路径',
      '-p: 下载页面显示所需的全部资源（图片、CSS 等）',
      '-m: 镜像模式，等价 -r -N -l inf --no-remove-listing',
      '-N: 仅在远端文件更新时下载',
      '--limit-rate=200k: 限速',
      '-t N / --tries: 重试次数（0 或 inf 为无限）',
      '--spider: 只检查链接是否有效，不下载内容',
      '--user / --password: 认证信息',
      '--no-check-certificate: 跳过证书校验（慎用）'
    ].join('\n'),
    'ssh': [
      '-p PORT: 指定远端 SSH 端口（默认 22）',
      '-i FILE: 指定私钥文件',
      '-l USER: 指定登录用户名（等价于 user@host 写法）',
      '-L LOCAL:LPORT:RHOST:RPORT: 本地端口转发',
      '-R: 远程端口转发',
      '-D PORT: 建立 SOCKS 代理',
      '-N: 不执行远程命令，仅做端口转发',
      '-f: 认证后转入后台',
      '-T: 不分配伪终端（跑脚本常用）',
      '-t: 强制分配伪终端（需要交互时）',
      '-o Key=Value: 设置配置项，如 -o StrictHostKeyChecking=no、-o ConnectTimeout=5',
      '-v / -vvv: 调试输出，排查连接问题',
      '-C: 压缩传输',
      '-A: 转发本地 agent（方便跳板机使用密钥，注意安全）',
      '-J HOST: 通过跳板机连接（等价 ProxyJump）',
      '注意: 首次连接会写入 known_hosts；私钥权限应设为 600'
    ].join('\n'),
    'scp / rsync': [
      'scp -r DIR user@host:/path: 递归复制目录到远端',
      'scp -P PORT: 指定 SSH 端口（注意是大写 P，与 ssh 的 -p 不同）',
      'scp -i KEY: 指定私钥',
      'scp -C: 传输时压缩',
      'scp -p: 保留修改时间与权限',
      'scp -l KBPS: 限速',
      'rsync -a: 归档模式（递归 + 保留权限/时间/链接等，最常用）',
      'rsync -v: 显示过程；-q 安静',
      'rsync -z: 传输压缩（带宽紧张时有用）',
      'rsync -P: 等价 --partial --progress，显示进度并支持断点续传',
      'rsync -n / --dry-run: 演练，只显示将要做什么而不实际执行（配合 --delete 必做）',
      'rsync --delete: 删除目标端源中不存在的文件（镜像同步，极谨慎）',
      'rsync --exclude=PATTERN: 排除匹配项；--include 反向包含',
      'rsync -e "ssh -p 2222": 指定远程 shell 与端口',
      'rsync --bwlimit=5000: 限速（KB/s）',
      '关键: src/ 表示复制目录内容，src 表示复制整个目录（会多一层）'
    ].join('\n'),
    'tar': [
      '-c: 创建归档（打包）',
      '-x: 解开归档',
      '-t: 只列出归档内容，不解包',
      '-f FILE: 指定归档文件名，必须紧跟文件名，通常放在选项组最后',
      '-v: 显示处理的文件列表',
      '-z: 用 gzip 压缩/解压（.tar.gz / .tgz）',
      '-j: 用 bzip2（.tar.bz2）',
      '-J: 用 xz（.tar.xz）',
      '-C DIR: 切换到 DIR 再执行，用于控制打包/解包的路径基准',
      '-p: 解包时保留权限（普通用户可能被限制）',
      '--exclude=PATTERN: 打包时排除匹配的路径',
      '-P: 保留绝对路径（默认会去掉开头的 /）',
      '--strip-components=N: 解包时去掉 N 层目录（常用于跳过压缩包里的顶层目录）',
      '-h: 打包时跟随符号链接，存实际文件内容',
      '-X FILE: 从文件读取要排除的模式列表',
      '常用组合: tar -czvf out.tar.gz dir/ 与 tar -xzvf out.tar.gz -C /dst'
    ].join('\n'),
    'zip / unzip': [
      'zip -r out.zip dir/: 递归压缩目录',
      'zip -q: 安静模式；-v 详细',
      'zip -9 / -1: 最高 / 最低压缩级别（1-9）',
      'zip -e: 设置密码加密（老式 ZipCrypto，弱，不建议用于敏感数据）',
      'zip -x PATTERN: 排除匹配的文件',
      'zip -j: 不保留目录结构，只存文件名',
      'zip -u: 只更新 archive 中已变化或新增的文件',
      'zip -d archive.zip NAME: 从归档中删除指定条目',
      'unzip -l: 列出内容',
      'unzip -d DIR: 解压到指定目录',
      'unzip -o: 覆盖已存在文件且不询问；-n 从不覆盖',
      'unzip -q: 安静模式',
      'unzip -O CP936: 指定文件名编码（Windows 打包的中文 zip 常需要）',
      'unzip -j: 解压时不还原目录结构',
      'unzip -p: 把内容输出到标准输出，不落盘',
      '注意: zip/unzip 可能未预装，Debian 系需 apt install zip unzip'
    ].join('\n'),
    'gzip / gunzip': [
      '-d: 解压（等价于 gunzip）',
      '-k: 压缩/解压后保留原文件',
      '-c: 结果写到标准输出，不动原文件（配合 > 常用）',
      '-r: 递归处理目录内文件（GNU）',
      '-9 / -1: 最高 / 最低压缩级别',
      '-f: 强制：目标已存在也覆盖，或对符号链接/非普通文件强制处理',
      '-l: 列出压缩包原始大小与压缩比（不压缩信息）',
      '-t: 测试压缩包完整性',
      '-N: 保存/恢复原始文件名与时间戳',
      '-v: 显示压缩比等详细信息',
      '注意: 默认会删除原文件；gzip 只处理单文件，多文件打包请先 tar'
    ].join('\n'),
    'bzip2 / bunzip2': [
      '-d: 解压（等价于 bunzip2）',
      '-k: 保留原文件',
      '-c: 输出到标准输出',
      '-f: 强制覆盖',
      '-z: 强制压缩（默认行为）',
      '-9 / -1: 块大小与压缩级别（100k-900k 块，级别越高越慢越好）',
      '-t: 测试完整性',
      '-v: 显示压缩比',
      '注意: 压缩率通常优于 gzip 但速度更慢；同样只处理单文件'
    ].join('\n'),
    'xz / unxz': [
      '-d: 解压（等价于 unxz）',
      '-k: 保留原文件',
      '-c: 输出到标准输出',
      '-f: 强制覆盖',
      '-0 到 -9: 压缩预设，数字越大压缩率越高、速度越慢（默认 -6）',
      '-e: 极限压缩（更慢）',
      '-T NUM: 多线程压缩（-T 0 用满所有核心）',
      '-l: 列出压缩包信息',
      '-t: 测试完整性',
      '--threads: 同 -T（长选项）',
      '注意: 压缩率最高但最耗 CPU 和内存；解压大包时注意内存占用'
    ].join('\n'),
    'tee': [
      '-a: 追加而不是覆盖',
      '-i: 忽略中断信号 SIGINT（不因 Ctrl+C 退出）',
      '-p: 检查写入错误（GNU）',
      '--output-error=MODE: 指定写失败时的行为（warn/warn-nopipe/exit/exit-nopipe）',
      '常见用法: CMD 2>&1 | tee -a build.log 保存并同时看输出',
      '特权写文件: echo x | sudo tee /etc/file（> 重定向不会走 sudo）'
    ].join('\n'),
    'clear': [
      '只清空当前可见屏幕，不清除滚动缓冲区历史（能否回滚取决于终端）',
      '等价命令: printf "\\033c" 或 tput reset',
      'reset: 若终端输出乱码（如误 cat 了二进制文件），用 reset 恢复正常',
      '注意: cls 在部分 Windows 终端可用，Linux 下为 clear'
    ].join('\n'),
    'echo': [
      '-n: 输出后不换行',
      '-e: 解释反斜杠转义（\\n 换行、\\t 制表、\\\\ 反斜杠、\\033 颜色等）',
      '-E: 关闭转义解释（默认，视实现）',
      '注意: bash 内建 echo 默认不解释转义；/bin/echo 行为可能不同',
      '可移植性: 脚本里需要稳定行为时用 printf',
      '写文件: echo "text" > file（覆盖）、>> file（追加）'
    ].join('\n'),
    'printf': [
      'printf FORMAT ARGS: 按格式输出，不自动换行（需自己写 \\n）',
      '%s: 字符串；%d 整数；%f 浮点；%x 十六进制；%c 单个字符',
      '%-10s: 左对齐占 10 宽；%05d 补零到 5 位；%.2f 保留两位小数',
      '\\\\n: 换行；\\\\t 制表；\\\\033[31m 红色（配合终端颜色）',
      '%q: shell 转义后的形式，便于安全拼接命令（bash）',
      'printf "%s\\n" a b c: 格式复用，输出三行（比 echo 更可预测）',
      '常用于: 生成定宽表格、写二进制头、构造带转义的字符串'
    ].join('\n'),
    'nl': [
      '-b a: 给所有行编号（含空行）',
      '-b t: 只给非空行编号（默认）',
      '-b n: 不编号',
      '-n ln|rn|rz: 行号位置，左对齐 / 右对齐不补零 / 右对齐补零',
      '-w NUM: 行号列宽度',
      '-s STRING: 行号与内容的间隔字符串（默认制表符）',
      '-v NUM: 起始行号',
      '-i NUM: 行号步长',
      '-p: 不在逻辑页开始处重新编号',
      '对比: cat -n 与 nl 都能编号，但 nl 对空行与格式控制更细'
    ].join('\n'),
    'file': [
      '-b: 不输出文件名，只输出类型描述',
      '-i: 输出 MIME 类型（如 text/plain; charset=utf-8）',
      '-I: 同 -i 的简写（视版本）',
      '-L: 跟随符号链接，检测目标文件',
      '-h: 不跟随符号链接（与 -L 相反）',
      '-z: 深入查看压缩文件内部内容',
      '-s: 对块设备/字符设备也读取内容检测',
      '-f FILE: 从文件读取待检测的路径列表',
      '--mime-encoding: 只输出检测到的字符编码'
    ].join('\n'),
    'stat': [
      '默认输出: 文件大小、块数、inode、硬链接数、权限、UID/GID、三个时间戳',
      '-c FORMAT: 自定义输出，如 -c "%n %s %A %U %G %y"',
      '  常用占位: %n 文件名、%s 字节大小、%F 类型、%A 权限、%U/%G 属主/属组、%y 修改时间、%i inode、%h 硬链接数',
      '-f: 显示所属文件系统信息而不是文件信息',
      '-L: 跟随符号链接，显示目标文件信息',
      '-t: 精简的单行输出（便于脚本解析）',
      '--printf=FORMAT: 类似 -c，但会解释反斜杠转义',
      '时间戳: Access(访问)、Modify(内容修改)、Change(元数据/权限变更)'
    ].join('\n'),
    'wc': [
      '-l: 只统计行数',
      '-w: 只统计单词数（以空白分隔）',
      '-c: 统计字节数',
      '-m: 统计字符数（多字节编码下与 -c 不同）',
      '-L: 输出最长一行的长度',
      '--files0-from=FILE: 从 NUL 分隔的文件读取待统计路径',
      '常见: cat f | wc -l 统计行数；ls | wc -l 统计条目数'
    ].join('\n'),
    'diff': [
      '-u: 统一格式（unified diff），补丁与代码评审最常用',
      '-c: 上下文格式（context diff，较老）',
      '-i: 忽略大小写',
      '-w: 忽略所有空白差异',
      '-b: 忽略空白数量的变化',
      '-B: 忽略纯空行的增删',
      '-r: 递归比较两个目录',
      '-q: 只报告是否不同，不输出具体差异（脚本判断常用）',
      '-y: 并排显示两边内容（side by side）',
      '--color=auto: 彩色高亮差异',
      '-N: 把不存在的文件当作空文件（配合目录比较时能显示新增文件）',
      '-x PATTERN: 比较目录时排除匹配的文件',
      '退出码: 0 相同、1 有差异、2 出错（脚本判断依据）'
    ].join('\n'),
    'tac': [
      '按行逆序输出（最后一行先出），与 cat 相反',
      '-b: 把分隔符放在记录前面而不是后面（GNU，影响首尾行的拼接方式）',
      '-r: 把分隔符当作正则（GNU）',
      '-s STRING: 使用指定分隔符代替换行（GNU）',
      '常见: tac app.log | head 快速看最新日志行（大文件仍建议 tail）'
    ].join('\n'),
    'tr': [
      'tr SET1 SET2: 把 SET1 中的字符逐一替换为 SET2 对应位置字符',
      '-d: 删除 SET1 中的字符',
      '-s: 把 SET1 中连续重复的字符压缩成一个',
      '-c: 取 SET1 的补集（配合 -d 可删除“非指定字符”）',
      '-t: 先把 SET1 截断到与 SET2 等长再替换',
      '范围: a-z、A-Z、0-9；还可用 POSIX 字符类 [:alpha:]、[:digit:]、[:space:]、[:punct:]',
      '转义: \\n 换行、\\t 制表、\\r 回车、\\0 NUL',
      '常见: tr a-z A-Z 转大写、tr -d "\\r" 去掉 Windows 回车、tr -s " " 压缩空格',
      '注意: tr 只处理字符级映射，不能替换整串（那用 sed）'
    ].join('\n'),
    'column': [
      '-t: 自动推断列数并按内容对齐成表格',
      '-s SEP: 指定输入分隔符（如 -s :）',
      '-c NUM: 指定输出总宽度（视实现）',
      '-x: 先按行填充再换列（默认按列填充）',
      '-o SEP: 输出列之间使用指定分隔符',
      '-n: 不合并连续分隔符',
      '常见: mount | column -t 把输出对齐；cat /etc/passwd | column -t -s:',
      '注意: 部分发行版默认不含 column（util-linux 包内）'
    ].join('\n'),
    'sort': [
      '-n: 按数值大小排序（否则 "10" 会排在 "9" 前面）',
      '-h: 按人类可读单位排序（1K < 1M < 1G）',
      '-r: 反序',
      '-k N[,M]: 按第 N 到 M 个字段排序（如 -k2,2 表示只按第 2 列）',
      '-t SEP: 指定字段分隔符，常用冒号或逗号',
      '-u: 排序并去重（保留唯一行）',
      '-f: 忽略大小写',
      '-b: 忽略行首空白',
      '-V: 按版本号排序（1.9 < 1.10）',
      '-R: 随机排序（打乱）',
      '-o FILE: 输出到文件（可比 > 安全地覆盖输入文件）',
      '-c: 只检查是否已排序，不输出（脚本用退出码判断）',
      '-m: 合并多个已排序文件',
      '稳定性: -s 禁用最后兜底比较，保持等价行的原始顺序（GNU）'
    ].join('\n'),
    'uniq': [
      '只处理相邻重复行，通常先 sort 再用',
      '-c: 在每行前显示重复次数',
      '-d: 只显示有重复的行',
      '-D: 显示所有重复行（不只是每组一行）',
      '-u: 只显示不重复（唯一）的行',
      '-i: 忽略大小写',
      '-f N: 跳过前 N 个字段再比较',
      '-s N: 跳过前 N 个字符再比较',
      '-w N: 只比较前 N 个字符',
      '常见: sort f | uniq -c | sort -rn 统计出现次数并排序',
      '注意: 不先排序就 uniq，只会去掉相邻的重复行'
    ].join('\n'),
    'cut': [
      '-d SEP: 指定字段分隔符（默认制表符）',
      '-f LIST: 按字段取，如 -f1、-f1,3、-f2-4',
      '-c LIST: 按字符位置取，如 -c1-10',
      '-b LIST: 按字节位置取',
      '--complement: 取补集（排除指定字段/字符）',
      '--output-delimiter=STR: 自定义输出分隔符',
      '-s: 不含分隔符的行直接跳过（默认会原样输出）',
      '注意: cut 不支持“多个空格当一个分隔符”，处理空格对齐文本请用 awk'
    ].join('\n'),
    'sed': [
      '-n: 关闭默认输出，只有显式 p 才打印（常配 -n "1,10p"）',
      '-e SCRIPT: 指定脚本，可多次使用以串联多条命令',
      '-f FILE: 从文件读取脚本',
      '-i[SUFFIX]: 直接修改文件；-i.bak 先备份为 .bak（GNU 风格，BSD/macOS 写法不同）',
      '-E / -r: 使用扩展正则，少写反斜杠',
      '-s: 把多个文件当作独立流处理（行号各自从 1 开始）',
      '-z: 以 NUL 作为行分隔符（处理含换行的文件名）',
      '--debug: 输出脚本执行过程（GNU 4.2+）',
      '命令: s/旧/新/g 全局替换、d 删除、p 打印、a 追加、i 插入、y 字符映射',
      '地址: N 第 N 行、N,M 范围、$ 最后一行、/regex/ 匹配行、! 取反',
      '常用: sed -i "s/old/new/g" file、sed "/pattern/d"'
    ].join('\n'),
    'awk': [
      '-F SEP: 指定字段分隔符，常用冒号、逗号或制表符',
      '-v VAR=VAL: 在执行前定义变量（如 -v n=10）',
      '-f FILE: 从文件读取程序',
      '字段: $1,$2…第 N 列，$0 整行，NF 字段数，NR 当前行号，FNR 当前文件内行号',
      '模式: /regex/ 匹配行；NR==1 第一行；$3>100 条件；BEGIN{} 预处理、END{} 收尾',
      '常用函数: length()、substr()、split()、gsub()、toupper()、sprintf()',
      '输出: print $1,$3；printf "%-10s %s\\n", $1, $2',
      '常用示例: 按冒号切分取第一列、按条件筛选行、用 END{print NR} 统计行数',
      '注意: 程序部分建议用单引号包裹，避免 shell 展开 $1'
    ].join('\n'),
    'xargs': [
      '-n NUM: 每次命令最多传 NUM 个参数',
      '-I {}: 用 {} 作为占位符，每次替换为一个输入项（保证一一对应）',
      '-0 / --null: 以 NUL 作为输入分隔符，配合 find -print0 处理含空格文件名',
      '-d DELIM: 自定义输入分隔符',
      '-p: 执行前打印命令并等待确认',
      '-t: 执行前打印实际执行的命令',
      '-r: 输入为空时不执行命令（GNU，避免空跑一次）',
      '-L NUM: 每次处理 NUM 行',
      '-P NUM: 并行执行 NUM 个进程（-P 0 为不限）',
      '-a FILE: 从文件而不是标准输入读取参数',
      '-E STR: 设置结束标记字符串',
      '注意: 参数含空格时务必用 -0 或 -I；默认行为会做引号与反斜杠处理'
    ].join('\n'),
    'realpath': [
      'realpath PATH: 输出解析符号链接后的绝对路径（路径必须存在）',
      '-e: 要求路径的所有组成部分都存在，否则报错',
      '-m: 允许路径不存在，仍做逻辑上的规范化（GNU）',
      '-L: 逻辑解析，保留 .. 的语义（默认按物理路径解析）',
      '-P: 物理解析，先解析符号链接再处理 ..（默认）',
      '--relative-to=DIR: 输出相对于 DIR 的路径（GNU）',
      '--no-symlinks: 完全不解析符号链接（GNU，较新版本）',
      '-q: 出错时不输出错误信息，只用退出码'
    ].join('\n'),
    'basename / dirname': [
      'basename /a/b/c.txt: 输出 c.txt',
      'basename PATH SUFFIX: 顺带去掉后缀，如 basename /a/x.conf .conf 输出 x',
      '-a: 支持多个路径参数，逐个处理',
      '-s SUFFIX: 对每个参数都去掉该后缀（与 -a 搭配）',
      '-z: 输出以 NUL 结尾（GNU）',
      'dirname /a/b/c.txt: 输出 /a/b',
      'dirname -z PATH: NUL 结尾输出（GNU）',
      '注意: 参数以 - 开头时加 -- 以免被当成选项'
    ].join('\n'),
    'readlink': [
      'readlink LINK: 输出符号链接指向的原始目标（不解析多级）',
      '-f: 递归解析到最终存在的绝对路径（GNU，最常用）',
      '-e: 类似 -f，但要求目标必须存在',
      '-m: 类似 -f，但允许目标不存在',
      '-n: 输出不换行',
      '-q: 静默，失败不报错',
      '-s: 不输出错误信息（与 -q 类似，实现差异）',
      '注意: 只看一级指向可用 readlink LINK；要绝对真实路径用 readlink -f'
    ].join('\n'),
    'md5sum / sha256sum': [
      'md5sum FILE: 输出 MD5 校验和与文件名',
      'sha256sum FILE: 输出 SHA-256 校验和（推荐用于完整性校验）',
      '-c FILE: 按校验文件逐项校验（校验文件中需含“哈希 文件名”）',
      '--quiet: 与 -c 搭配，只输出失败项',
      '--status: 与 -c 搭配，不输出内容，只用退出码（脚本判断）',
      '-b / -t: 以二进制 / 文本模式读取（Windows 上有区别）',
      '-z: 输出以 NUL 结尾，便于配合 -c 处理特殊文件名',
      '--tag: BSD 风格的输出格式',
      '生成与校验: sha256sum f1 f2 > SHA256SUMS 然后 sha256sum -c SHA256SUMS',
      '注意: md5/sha1 已不适合安全用途，仅用于兼容或非对抗性校验'
    ].join('\n'),
    'tree': [
      '-L NUM: 限制显示的目录深度',
      '-a: 显示隐藏文件（以 . 开头）',
      '-d: 只显示目录',
      '-f: 显示完整路径而不是相对缩进名',
      '-I PATTERN: 排除匹配的目录/文件（如 -I "node_modules|.git"）',
      '-P PATTERN: 只显示匹配的文件',
      '--prune: 配合 -P 时，修剪掉不含匹配文件的空目录',
      '-C: 彩色输出',
      '-h: 显示文件大小（-h 与 --du 搭配按目录累计）',
      '--du: 显示每个目录的累计大小',
      '-s: 显示大小',
      '-u: 显示属主',
      '-o FILE: 输出到文件（含颜色转义）',
      '-J: 输出 JSON 格式（便于程序解析）',
      '-X: 输出 XML 格式'
    ].join('\n'),
    'cal': [
      'cal: 显示当月日历',
      'cal YEAR: 显示整年',
      'cal MONTH YEAR: 显示指定年月',
      '-3: 显示上月、本月、下月三个月（ncal/部分实现）',
      '-y: 显示整年（同 cal YEAR）',
      '-1: 只显示当月',
      '-m: 以周一为一周起始（GNU）',
      '-j: 显示儒略日（一年中的第几天）',
      '-A NUM / -B NUM: 额外显示之后 / 之前 NUM 个月（GNU）',
      'ncal: 另一种日历视图（把星期放在左侧）'
    ].join('\n'),
    'pgrep / pkill': [
      'pgrep PATTERN: 按进程名（模式）查找 PID',
      '-f: 匹配完整命令行，而不只是进程名（脚本名/参数也能匹配）',
      '-l: 同时输出进程名',
      '-a: 输出完整命令行（pgrep）',
      '-u USER: 只看指定用户的进程',
      '-x: 进程名必须完全匹配，而不是子串',
      '-n: 只返回最新的一个匹配',
      '-o: 只返回最老的一个匹配',
      '-c: 只输出匹配数量',
      '-G GID / -s SID: 按组 / 会话筛选',
      '-P PPID: 按父进程筛选',
      'pkill: 与 pgrep 条件相同但直接发信号，默认 SIGTERM',
      'pkill -9 -f "python worker.py": 按完整命令行强制杀死',
      '注意: 先用 pgrep 同名条件确认匹配范围，再换成 pkill，避免误杀'
    ].join('\n'),
    'lsof': [
      'lsof FILE: 查看谁打开了该文件',
      'lsof +D DIR: 递归查看目录下所有被打开的文件（较慢）',
      '-i: 查看网络连接，可加 -i :80 或 -i tcp:443',
      '-i -sTCP:LISTEN: 只看监听状态的 TCP',
      '-p PID: 查看指定进程打开的文件',
      '-u USER: 查看指定用户打开的文件',
      '-c NAME: 按进程名筛选',
      '-n: 不解析主机名（快）；-P 不解析端口名',
      '-t: 只输出 PID（便于 kill $(lsof -t ...)）',
      '-r SEC: 重复刷新（监控模式）',
      '-d 1-2: 只看文件描述符范围，如 -d 0-2 看标准输入输出',
      '注意: 查其他用户的进程通常需要 root；目标被占用/端口被监听时最先查它'
    ].join('\n'),
    'dmesg': [
      'dmesg: 输出内核环形缓冲区消息（硬件、驱动、OOM、磁盘错误）',
      '-T: 把时间戳转为可读日期（GNU）',
      '-H: 人类可读并分页显示',
      '-w / --follow: 实时跟踪新消息',
      '-l LEVEL: 按级别过滤（emerg/alert/crit/err/warn/notice/info/debug）',
      '-f FACILITY: 按设施过滤（kern/user/daemon 等）',
      '-k: 只看内核消息（较老实现）',
      '-c: 输出后清空缓冲区（需权限，慎用）',
      '-n LEVEL: 设置控制台显示级别',
      '--clear / --read-clear: 清空缓冲区（较新实现）',
      '注意: 许多系统的 dmesg 受 kernel.dmesg_restrict 限制，需 sudo；持久化日志请查 journalctl -k'
    ].join('\n'),
    'timedatectl': [
      'timedatectl: 显示时间、时区、NTP 同步状态与 RTC 设置',
      'timedatectl set-time "YYYY-MM-DD HH:MM:SS": 设置系统时间（需关闭自动同步）',
      'timedatectl set-timezone Asia/Shanghai: 设置时区',
      'timedatectl list-timezones: 列出所有可用时区',
      'timedatectl set-ntp true|false: 开启/关闭网络时间同步',
      'timedatectl set-local-rtc 0|1: 设置硬件时钟是否使用 UTC（推荐 0）',
      'timedatectl timesync-status: 查看同步源与偏差（较新 systemd）',
      '注意: 启用 NTP 时手动 set-time 会被拒绝，需先 set-ntp false'
    ].join('\n'),
    'lsblk': [
      'lsblk: 树状列出所有块设备（磁盘、分区、LVM、加密卷）',
      '-f: 显示文件系统类型、UUID、挂载点',
      '-o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT: 自定义列',
      '-p: 显示完整设备路径（/dev/sda1）',
      '-l: 线性输出而不是树状',
      '-a: 包含空设备在内的所有设备',
      '-d: 只显示磁盘本身，不显示分区',
      '-J / -P: 以 JSON / key=value 格式输出（便于脚本解析）',
      '-b: 以字节为单位显示大小',
      '-m: 显示权限与属主',
      '-e MAJ:MIN: 排除指定设备'
    ].join('\n'),
    'lscpu': [
      'lscpu: 显示 CPU 架构、型号、核心数、线程数、缓存、虚拟化支持等',
      '-e: 以表格列出每个逻辑 CPU 的详细信息',
      '-p: 解析友好格式（可指定 -p cpu,node,socket 等列）',
      '-J: JSON 输出',
      '-c: 只显示离线的 CPU',
      '-x: 额外显示十六进制掩码',
      '-s DIR: 从指定 sysfs 目录读取（调试用）',
      '补充: 更细的型号/频率可用 cat /proc/cpuinfo、lscpu -e、turbostat'
    ].join('\n'),
    'history': [
      'history: 列出当前 shell 的命令历史',
      'history NUM: 只显示最近 NUM 条',
      '-c: 清空当前会话的历史列表（不删历史文件）',
      '-d OFFSET: 删除指定编号的条目',
      '-w: 把当前会话历史写入历史文件',
      '-a: 追加当前会话新增条目到历史文件',
      '-r: 从历史文件读入当前会话',
      '-n: 读入历史文件中尚未读过的行',
      '复用: !! 上一条、!N 第 N 条、!STRING 最近以 STRING 开头、!$ 上一条的最后一个参数',
      '搜索: Ctrl+R 反向增量搜索，再按 Ctrl+R 继续往前找',
      '注意: 历史默认写入 ~/.bash_history，敏感命令前加空格可避免记录（需 HISTCONTROL=ignorespace）'
    ].join('\n'),
    'time': [
      'time CMD: 统计命令耗时，输出 real（墙钟）、user（用户态 CPU）、sys（内核态 CPU）',
      'real 明显大于 user+sys 时，通常是在等待 IO 或网络',
      'user 高说明计算密集，sys 高说明系统调用或 IO 密集',
      '/usr/bin/time -v CMD: 输出最大内存、缺页、上下文切换等详细资源统计（GNU time）',
      '/usr/bin/time -o FILE CMD: 把统计写入文件',
      '/usr/bin/time -f "elapsed %e s" CMD: 自定义输出格式',
      'shell 内建 time 与 /usr/bin/time 选项不同，脚本中建议写全路径',
      'bash 可用 TIMEFORMAT 控制内建 time 的输出格式'
    ].join('\n'),
    'timeout': [
      'timeout DURATION CMD: 超时后终止命令，时长支持 5、5s、2m、1h',
      '-s SIG: 指定超时发送的信号（默认 TERM）',
      '-k DURATION: 发出初始信号后再等待这么久，仍未退出则发送 KILL',
      '--preserve-status: 让命令自身的退出码透出，而不是超时码 124',
      '--foreground: 在前台运行，便于命令读取终端输入',
      '-v: 显示被执行命令的信息（实现差异）',
      '退出码: 124 表示发生超时，125 表示 timeout 本身出错，126/127 无法执行命令',
      '常见: timeout 10 curl -s URL || echo "超时或失败"'
    ].join('\n'),
    'nice / renice': [
      'nice -n N CMD: 以指定 nice 值启动命令（-20 最高优先级，19 最低，默认 0）',
      'nice CMD: 不带 -n 时默认加 10，即降低优先级',
      'nice -n -5 CMD: 提高优先级，需要 root',
      'renice N -p PID: 调整已运行进程的优先级',
      'renice N -u USER: 调整某用户所有进程的优先级',
      'renice N -g PGID: 调整进程组',
      '查看: ps -o pid,ni,cmd -p PID 或 top 中的 NI 列',
      '注意: 普通用户只能把 nice 值调大（降低优先级），不能调小'
    ].join('\n'),
    'shutdown / reboot / poweroff': [
      'shutdown -h now: 立即关机（-h 为 halt 模式）',
      'shutdown -h +10: 10 分钟后关机（+N 表示分钟后）',
      'shutdown -r now: 立即重启；shutdown -r 23:00 指定时刻重启',
      'shutdown -c: 取消已计划的关机',
      'shutdown -k: 只发警告不真的关机（演练）',
      'reboot: 立即重启',
      'poweroff: 立即关机并断电',
      'halt: 停机但可能不断电',
      'systemctl reboot / poweroff / suspend: systemd 下的等价命令',
      '注意: 需要 root；生产环境建议先 wall 广播并用 shutdown +N 留出缓冲'
    ].join('\n'),
    'traceroute / tracepath': [
      'traceroute HOST: 逐跳显示到目标的路径与延迟',
      '-n: 不解析主机名（快，输出更整齐）',
      '-m NUM: 最大跳数（默认 30）',
      '-q NUM: 每跳探测次数（默认 3）',
      '-w SEC: 等待响应超时',
      '-I: 使用 ICMP Echo（更容易穿过某些防火墙，需 root）',
      '-T: 使用 TCP SYN（常用于被测端只放行 TCP 的场景）',
      '-p PORT: 与 -T 搭配指定端口',
      '-U: 使用 UDP（默认方式，端口从 33434 起）',
      '-4 / -6: 强制 IPv4 / IPv6',
      'tracepath HOST: 通常无需 root，同时显示 MTU 与路径 MTU 变化',
      '读结果: 出现 * 多为中间设备不回应探测包，不一定是断链'
    ].join('\n'),
    'alias / unalias': [
      'alias: 不带参数时列出当前所有别名',
      'alias NAME=VALUE: 定义别名，如 alias ll="ls -alF"',
      'alias NAME: 查看某个别名的定义',
      'unalias NAME: 删除指定别名',
      'unalias -a: 删除全部别名',
      '持久化: 写入 ~/.bashrc（交互式 bash）或 ~/.bash_aliases 并在 .bashrc 中加载',
      '查看真实命令: alias 不会出现在 which 结果里，用 type NAME 判断是否被别名覆盖',
      '注意: 别名只在交互式 shell 默认展开；脚本中通常不启用，需要显式 shopt -s expand_aliases'
    ].join('\n'),
    'export': [
      'export VAR=value: 定义并导出变量给子进程',
      'export VAR: 把已存在的变量标记为导出（值不变）',
      'export -n VAR: 取消导出（保留变量值但不再传给子进程）',
      'export -p: 列出当前所有已导出的变量（可直接执行的格式）',
      'export -f FUNC: 导出函数给子 shell（bash）',
      '查看: env 或 printenv 只显示已导出的变量；set 显示所有变量与函数',
      '持久化: 写入 ~/.bashrc 或 ~/.profile',
      '常见: export PATH="$PATH:/opt/bin" 追加路径',
      '注意: 普通变量赋值不会自动传给子进程，必须 export'
    ].join('\n'),
    'env / printenv': [
      'env: 列出所有已导出的环境变量',
      'env VAR=value CMD: 用临时环境变量执行命令，不污染当前 shell',
      'env -i CMD: 清空环境后执行（排查“环境相关”的问题很有用）',
      'env -u VAR CMD: 执行时移除某个变量',
      'env -0: 以 NUL 分隔输出（GNU）',
      'printenv: 列出全部环境变量；printenv VAR 只输出该变量的值',
      'printenv -0: NUL 分隔输出（GNU）',
      '区别: printenv 不能修改变量或执行命令，只做查询'
    ].join('\n'),
    'who / w': [
      'who: 列出当前登录的用户、终端、登录时间与来源',
      'who -b: 显示系统上次启动时间',
      'who -r: 显示当前运行级别',
      'who -q: 只输出用户名与登录人数',
      'who -u: 显示空闲时间与进程 PID',
      'who am i: 只显示自己这条会话',
      'whoami: 只输出当前用户名（与 who 无关）',
      'w: 在 who 基础上增加每个用户正在执行的命令与系统负载',
      'w -h: 不显示表头',
      'w -s: 精简格式',
      'w USER: 只看指定用户',
      '注意: 这些命令读 utmp/wtmp，容器或某些登录方式下可能不完整'
    ].join('\n'),
    'last': [
      'last: 显示最近的登录、登出与重启记录（读 /var/log/wtmp）',
      'last -n NUM: 只显示最近 NUM 条',
      'last USER: 只看指定用户',
      'last tty1: 只看指定终端',
      'last -x: 同时显示关机与运行级别变更记录',
      'last -i: 以 IP 而不是主机名显示来源',
      'last -F: 显示完整时间（含秒与年份）',
      'lastb: 查看失败的登录尝试（读 /var/log/btmp，需 root）',
      'lastlog: 查看每个用户最近一次登录时间',
      '注意: 日志轮转后历史范围有限；systemd 系统也可用 journalctl 查登录记录'
    ].join('\n'),
    'type / command': [
      'type NAME: 说明该名称是别名、函数、内建命令还是外部文件，并显示其位置',
      'type -a NAME: 列出所有同名项（别名、函数、内建、各 PATH 下的文件）',
      'type -t NAME: 只输出类型关键字（alias/function/builtin/file/keyword）',
      'type -p NAME: 只输出文件路径（没找到则无输出）',
      'type -P NAME: 强制只在 PATH 中查找，忽略别名与函数',
      'command -v NAME: 输出可执行位置或名称，脚本中判断命令是否存在最常用',
      'command -V NAME: 输出更详细的说明（类似 type）',
      'command NAME ARGS: 跳过别名与函数，直接执行外部命令或内建命令',
      '常见: command -v node >/dev/null || echo "未安装 node"',
      '区别: which 只看 PATH，看不到别名/函数/内建；type 更全面'
    ].join('\n'),
    'crontab': [
      'crontab -l: 列出当前用户的定时任务',
      'crontab -e: 编辑定时任务（用 $EDITOR 指定的编辑器）',
      'crontab -r: 删除当前用户的全部定时任务（无确认，慎用）',
      'crontab -i: 与 -r 搭配时先询问确认',
      'crontab FILE: 用文件内容整体替换当前用户的任务',
      'crontab -u USER: 操作指定用户的任务（需 root）',
      '格式: 分 时 日 月 周 命令，如 30 2 * * * /path/backup.sh',
      '特殊: @reboot、@daily、@hourly、@weekly、@monthly 等简写',
      '注意: cron 环境变量精简，脚本里用绝对路径；输出会发邮件或需自行重定向到日志',
      '系统级任务: /etc/crontab 与 /etc/cron.d/ 支持多一个“用户”字段'
    ].join('\n'),
    'man / --help / info': [
      'man NAME: 查看手册页；man N NAME 指定章节（1 命令、5 配置文件格式、8 管理命令）',
      'man -k KEYWORD: 按关键字搜索手册（等价 apropos）',
      'man -f NAME: 显示该名称对应的手册条目（等价 whatis）',
      'man -a NAME: 依次显示所有章节中的同名手册',
      'man -P PAGER NAME: 指定分页器',
      '阅读中: / 向下搜索、? 向上搜索、n/N 跳转、q 退出、h 帮助',
      'CMD --help: 大多数 GNU 工具支持的简要用法（比 man 快）',
      'info NAME: GNU 的另一种文档系统，节点式导航（适合 coreutils/bash）',
      'help NAME: bash 内建命令的帮助（如 help cd）',
      'apropos / whatis: 分别按描述搜索、按名称查一句话说明'
    ].join('\n'),
    'nano': [
      'nano FILE: 打开或新建文件',
      '-l / --linenumbers: 显示行号',
      '-w / --nowrap: 不自动折行（编辑长配置行更安全）',
      '-m / --mouse: 启用鼠标',
      '-v / --view: 只读模式查看',
      '-B / --backup: 保存时生成备份文件',
      '-c / --constantshow: 持续显示光标位置',
      'Ctrl+O: 保存（Write Out），回车确认文件名',
      'Ctrl+X: 退出；有未保存修改会询问是否保存',
      'Ctrl+W: 搜索；Ctrl+\\ 搜索并替换',
      'Ctrl+K: 剪切当前行；Ctrl+U 粘贴',
      'Ctrl+G: 帮助；Ctrl+C 显示当前光标位置',
      'Alt+U: 撤销；Alt+E 重做（较新版本）'
    ].join('\n'),
    'watch': [
      'watch CMD: 每 2 秒重复执行命令并全屏刷新结果',
      '-n SEC: 指定刷新间隔（最小约 0.1 秒）',
      '-d: 高亮显示两次输出之间的差异',
      '-t: 不显示顶部标题栏（时间与命令）',
      '-g: 输出变化时退出（适合等待状态改变，GNU）',
      '-e: 命令出错时停止刷新（GNU）',
      '-c: 解释输出中的 ANSI 颜色序列',
      '-x: 把后续参数整体交给 exec 执行，便于传复杂参数',
      '注意: 命令经 sh -c 执行，含管道或重定向时用引号包起来'
    ].join('\n'),
    'tmux': [
      'tmux: 新建一个会话并进入',
      'tmux new -s NAME: 新建命名会话（推荐，便于以后找回）',
      'tmux ls: 列出所有会话',
      'tmux attach -t NAME: 重新接入会话；tmux a 接入最近的会话',
      'tmux kill-session -t NAME: 结束指定会话；tmux kill-server 结束全部',
      'tmux detach: 或会话内按 C-b d 分离，进程继续在后台运行',
      'C-b c: 新建窗口；C-b n / p 下/上一个窗口；C-b , 重命名窗口',
      'C-b %: 垂直分屏；C-b " 水平分屏；C-b 方向键 切换窗格',
      'C-b z: 当前窗格最大化/还原；C-b x 关闭当前窗格',
      'C-b [ : 进入复制模式，可滚动查看历史输出（q 退出）',
      'C-b ?: 查看全部快捷键',
      '配置: 写入 ~/.tmux.conf，如 set -g mouse on 开启鼠标'
    ].join('\n'),
    'screen': [
      'screen: 新建会话并进入',
      'screen -S NAME: 新建命名会话',
      'screen -ls: 列出会话及其状态（Attached / Detached）',
      'screen -r NAME: 恢复会话；screen -d -r NAME 踢掉其他终端后接管',
      'screen -x NAME: 多人同时接入同一会话',
      'screen -S NAME -X quit: 结束指定会话',
      'C-a c: 新建窗口；C-a n / p 下/上一个窗口；C-a N 切到第 N 个窗口',
      'C-a d: 分离（detach），程序继续运行',
      'C-a A: 重命名当前窗口；C-a k 关闭当前窗口',
      'C-a [: 进入回滚模式，用方向键/PgUp 查看历史输出',
      'C-a ?: 查看帮助；C-a \\ 强行退出所有窗口',
      '配置: 写入 ~/.screenrc'
    ].join('\n'),
    'getent': [
      'getent passwd: 列出所有用户账号记录',
      'getent passwd USER: 查询指定用户（返回一行，含 UID/GID/家目录/shell）',
      'getent group [GROUP]: 查询组及其成员',
      'getent hosts NAME: 按系统解析顺序解析主机名',
      'getent ahosts NAME: 返回解析到的全部地址',
      'getent services PORT: 按端口查服务名',
      'getent networks / protocols: 查询网络与服务协议表',
      'getent shadow: 查询密码影子文件条目（需 root）',
      '优势: 走 NSS，能反映 LDAP/SSSD/NIS 等外部目录的用户，而不是只看本地 /etc/passwd'
    ].join('\n'),
    // __OPTS_END__
  };

  /* 完整示例库：键为 COMMANDS 里的 cmd 字段，覆盖常用场景（含组合用法与注意点）。
   * 行内 "#" 开头为中文说明注释，\n 分隔。 */
  var EX = {
    'ls': [
      'ls',
      '# 列出当前目录（通常不含隐藏文件）',
      'ls -l',
      '# 长格式：权限、链接数、属主/属组、大小、时间、名称',
      'ls -lah',
      '# 长格式 + 隐藏文件 + 人类可读大小（日常最常用）',
      'ls -lt',
      '# 按修改时间倒序，最新文件在最上面',
      'ls -ltr',
      '# 按修改时间正序，最旧在最上面（看日志轮转时好用）',
      'ls -lS | head -n 6',
      '# 按大小排序，找出最大的 5 个（含总计行）',
      'ls -1 | wc -l',
      '# 统计当前目录条目数量',
      'ls -d */',
      '# 只列出子目录，不展开内容',
      'ls -lh --color=always | head',
      '# 强制彩色输出（管道给别的程序时保持颜色）',
      'ls -i',
      '# 查看 inode 号，排查硬链接、文件系统问题'
    ].join('\n'),
    'cd': [
      'cd /var/log',
      '# 用绝对路径切换到 /var/log',
      'cd ..',
      '# 返回上一级目录',
      'cd -',
      '# 回到上一次所在目录，并打印该路径',
      'cd ~',
      '# 回到当前用户家目录（等价于直接 cd）',
      'cd ~/work/project',
      '# 进入家目录下的子目录',
      'cd /',
      '# 回到根目录',
      'cd ./src/../config',
      '# 相对路径中可用 .. 回退，逻辑路径会保留写法',
      'cd -P /usr/bin',
      '# 按物理路径进入，先把符号链接解析掉',
      '(cd /tmp && ls)',
      '# 在子 shell 中切换目录，不影响当前 shell 的位置'
    ].join('\n'),
    'pwd': [
      'pwd',
      '# 显示当前工作目录的绝对路径',
      'pwd -P',
      '# 显示物理路径，把符号链接解析为真实目录',
      'pwd -L',
      '# 显示逻辑路径，保留符号链接形式（多数 shell 默认）',
      'cd /usr/bin && pwd -P',
      '# 对比：/usr/bin 可能是指向 /usr/local/bin 或 /bin 的链接',
      'echo "$PWD"',
      '# 通过 shell 变量取当前目录，效果类似 pwd（更快）'
    ].join('\n'),
    'mkdir': [
      'mkdir logs',
      '# 创建一个目录',
      'mkdir -p a/b/c',
      '# 递归创建多级目录，已存在也不报错（脚本中必用 -p）',
      'mkdir -m 755 public',
      '# 创建时直接指定权限为 755',
      'mkdir -v dir1 dir2',
      '# 一次创建多个目录并打印每一步',
      'mkdir -p /data/app/{conf,logs,cache}',
      '# 花括号展开一次建多个同级目录',
      'mkdir "my docs"',
      '# 名称含空格时一定要加引号'
    ].join('\n'),
    'rmdir': [
      'rmdir emptydir',
      '# 删除一个空目录',
      'rmdir -p a/b/c',
      '# 先删 c，再删空的 b，最后删空的 a',
      'rmdir -v old',
      '# 删除并打印过程',
      'rmdir dir 2>/dev/null || echo "非空，改用 rm -r"',
      '# 判断目录是否为空，为空才删除',
      'find . -type d -empty -print',
      '# 只列出空目录（比直接 rmdir 更安全）',
      'rm -r build/',
      '# 要删非空目录请用 rm -r（rmdir 做不到）'
    ].join('\n'),
    'cp': [
      'cp a.txt b.txt',
      '# 复制并改名',
      'cp a.txt /tmp/',
      '# 复制到目录，保留原文件名',
      'cp -r src/ backup/',
      '# 递归复制目录（backup 不存在时等于复制并改名）',
      'cp -a src/ backup/',
      '# 归档复制：保留权限、时间、链接等（备份首选）',
      'cp -av src/ /mnt/usb/',
      '# 归档复制并打印每个文件',
      'cp -i a.conf b.conf',
      '# 覆盖前询问一次',
      'cp -n *.log /var/tmp/',
      '# 目标存在时跳过，不覆盖（避免误伤）',
      'cp -u a.txt b.txt',
      '# 只有 a.txt 更新时才覆盖 b.txt',
      'cp -r src/. dst/',
      '# 把 src 的内容（而不是 src 目录本身）复制进 dst',
      'cp --preserve=mode,timestamps a.sh /opt/bin/',
      '# 精确指定要保留的属性',
      'cp file.txt{,.bak}',
      '# 花括号技巧：等价于 cp file.txt file.txt.bak（快速备份）'
    ].join('\n'),
    'mv': [
      'mv old.txt new.txt',
      '# 同目录下重命名',
      'mv file.txt /tmp/',
      '# 移动到目录',
      'mv -i a.txt b.txt',
      '# 覆盖前询问',
      'mv -n a.txt b.txt',
      '# 目标已存在则不覆盖',
      'mv -v *.png images/',
      '# 批量移动并打印过程',
      'mv dir1 dir2',
      '# dir2 不存在则改名；dir2 已存在则变成 dir2/dir1',
      'mv -b a.conf a.conf.new',
      '# 覆盖前把目标备份成 a.conf.new~',
      'mv /mnt/disk2/big.iso /data/',
      '# 跨文件系统移动＝复制后删除，大文件会比较慢',
      'find . -name "*.tmp" -exec mv -v {} /tmp/trash/ \\;',
      '# 批量挑出临时文件移走'
    ].join('\n'),
    'rm': [
      'rm file.txt',
      '# 删除单个文件',
      'rm -i important.txt',
      '# 删除前询问一次（防手滑）',
      'rm -r build/',
      '# 递归删除目录及其内容',
      'rm -rf temp/',
      '# 强制递归删除，不提示（务必确认路径正确）',
      'rm -I *.log',
      '# 匹配超过 3 个文件时只问一次，比 -i 温和',
      'ls *.tmp',
      'rm *.tmp',
      '# 先用 ls 看清会被删的文件，再执行 rm（推荐习惯）',
      'find . -name "*.tmp" -print',
      'find . -name "*.tmp" -delete',
      '# 先打印确认，再改成 -delete 真正删除',
      'find . -name "*.log" -print0 | xargs -0 rm -f',
      '# 文件名含空格时安全删除',
      'rm -rf /tmp/junk/*',
      '# 清空目录内容但保留目录本身',
      'alias rm=\'rm -i\'',
      '# 临时给 rm 加保险（写入 ~/.bashrc 可持久）',
      'rm -rf /',
      '# 极度危险，别执行：会尝试清空整个系统'
    ].join('\n'),
    'touch': [
      'touch notes.txt',
      '# 文件不存在就建空文件，存在就更新修改时间',
      'touch a.txt b.txt c.txt',
      '# 一次创建多个',
      'touch -c maybe.txt',
      '# 文件不存在时不创建（只更新时间）',
      'touch -a file.txt',
      '# 只更新访问时间 atime',
      'touch -m file.txt',
      '# 只更新修改时间 mtime',
      'touch -t 202401011200 file.txt',
      '# 把时间设为 2024-01-01 12:00',
      'touch -d "yesterday" file.txt',
      '# 用可读字符串设置时间',
      'touch -r ref.txt target.txt',
      '# 让 target 的时间与 ref 一致（构建/缓存场景）',
      'touch /tmp/app.lock',
      '# 用空文件做简单的锁标记（配合 test -f 判断）'
    ].join('\n'),
    'cat': [
      'cat file.txt',
      '# 输出文件内容',
      'cat -n file.txt',
      '# 所有行都带行号',
      'cat -b file.txt',
      '# 只给非空行编号',
      'cat -s notes.txt',
      '# 把连续空行压成一行',
      'cat a.txt b.txt > all.txt',
      '# 合并两个文件（会覆盖 all.txt）',
      'cat >> all.txt',
      '# 从键盘继续输入并追加，Ctrl+D 结束',
      'cat -A script.sh',
      '# 显示隐藏字符（^I 制表、$ 行尾、^M 回车），排查缩进/换行问题',
      'cat /etc/os-release',
      '# 查看发行版信息',
      'cat file.bin | hexdump -C | head',
      '# 二进制文件不要直接 cat，换成十六进制查看',
      'cat /dev/null > app.log',
      '# 清空日志文件内容但保留文件与 inode（比 rm 更安全）'
    ].join('\n'),
    'more': [
      'more long.txt',
      '# 逐屏查看文件',
      'dir_output.txt',
      'more dir_output.txt',
      '# 查看导出的命令输出',
      'ls -lR /etc | more',
      '# 分页浏览命令输出（管道场景最常见）',
      'more -n 30 big.log',
      '# 每屏 30 行',
      'more +100 big.log',
      '# 从第 100 行开始看',
      'more +/ERROR big.log',
      '# 从第一次出现 ERROR 的位置开始显示',
      '# 交互：空格翻页、Enter 下一行、q 退出',
      'less big.log',
      '# 大文件与需要回翻时，less 更好用'
    ].join('\n'),
    'vi / vim': [
      'vim file.txt',
      '# 打开/新建文件，进入后默认是正常模式',
      'vim +120 file.txt',
      '# 打开并直接跳到第 120 行',
      'vim +/ERROR app.log',
      '# 打开并定位到第一个 ERROR',
      'vim -R config.yml',
      '# 只读模式打开，防止误改',
      'vim -p a.txt b.txt',
      '# 以标签页方式打开多个文件（gt/gT 切换）',
      'vimdiff a.conf b.conf',
      '# 并排对比两个文件差异（改配置利器）',
      '# 正常模式下：i 进入插入、Esc 回到正常',
      '# 正常模式下：:w 保存、:q 退出、:wq 保存退出、:q! 放弃退出',
      '# 正常模式下：dd 剪切整行、yy 复制整行、p 粘贴',
      '# 正常模式下：u 撤销、Ctrl+r 重做',
      '# 正常模式下：/关键字 搜索、n 下一个、N 上一个',
      '# 命令行：:%s/old/new/g 全文替换；再加 c 逐个确认',
      'vim -c "set nu" -c "%s/old/new/g" -c "wq" file.txt',
      '# 非交互式执行编辑命令后保存退出（脚本化）'
    ].join('\n'),
    'less': [
      'less /var/log/syslog',
      '# 分页查看日志',
      'less -N app.log',
      '# 显示行号',
      'less -S wide.csv',
      '# 长行不折行，改为左右滚动（看表格最舒服）',
      'less -R colored.log',
      '# 保留 ANSI 颜色',
      'less +F app.log',
      '# 像 tail -f 一样跟踪，Ctrl+C 退回浏览模式',
      'less +/timeout app.log',
      '# 打开并直接搜到第一个 timeout',
      'dmesg | less -S',
      '# 管道分页查看内核日志',
      '# 交互：空格/b 翻页、g/G 首尾、/ ? 搜索、n/N 跳转、q 退出',
      'less -i -S huge.log',
      '# 忽略大小写搜索 + 不折行，读大日志更快',
      'PAGER=less man ls',
      '# 把 less 指定为 man 的分页器'
    ].join('\n'),
    'head': [
      'head file.txt',
      '# 前 10 行',
      'head -n 50 app.log',
      '# 前 50 行',
      'head -n -20 app.log',
      '# 除最后 20 行外全部输出',
      'head -c 200 file.bin | xxd',
      '# 查看文件头 200 字节（识别真实格式）',
      'head -q *.log',
      '# 多文件时不打印文件名标题',
      'head -v -n 5 a.log b.log',
      '# 多文件各取 5 行并打印文件名',
      'ps aux | head -n 1',
      '# 只取表头，便于对齐列名'
    ].join('\n'),
    'tail': [
      'tail app.log',
      '# 最后 10 行',
      'tail -n 100 app.log',
      '# 最后 100 行',
      'tail -n +100 app.log',
      '# 从第 100 行输出到末尾（跳过前面）',
      'tail -f app.log',
      '# 实时跟踪新增内容（Ctrl+C 退出）',
      'tail -F app.log',
      '# 日志轮转后自动跟踪新文件（生产环境推荐）',
      'tail -f app.log | grep -i error',
      '# 只看新增的错误行',
      'tail -c 1M app.log',
      '# 只看末尾 1MB（大文件快速取证）',
      'tail -n 20 app.log | less',
      '# 取出尾部再分页细看'
    ].join('\n'),
    'grep': [
      'grep "error" app.log',
      '# 输出含 error 的行',
      'grep -i "error" app.log',
      '# 忽略大小写',
      'grep -n "TODO" src/*.js',
      '# 显示行号定位',
      'grep -rn "TODO" ./src',
      '# 递归搜索整个目录并带行号',
      'grep -rni "timeout" ./config',
      '# 递归 + 行号 + 忽略大小写',
      'grep -v "^#" nginx.conf',
      '# 排除注释行，只看有效配置',
      'grep -c "GET" access.log',
      '# 统计匹配行数',
      'grep -l "error" *.log',
      '# 只列出哪些文件里有匹配',
      'grep -w "cat" memo.txt',
      '# 整词匹配，避免匹配到 category',
      'grep -E "ERROR|FATAL" app.log',
      '# 扩展正则，一次匹配多种级别',
      'grep -F "a.b[c]" file.txt',
      '# 固定字符串，点号方括号不当正则',
      'grep -C 3 "OutOfMemory" app.log',
      '# 显示匹配行前后各 3 行上下文',
      'grep -A 10 -B 2 "Exception" app.log',
      '# 后 10 行、前 2 行',
      'grep -o "id=[0-9]\\+" log.txt | sort -u',
      '# 只提取匹配片段并去重',
      'grep -q "ready" status.txt && echo up',
      '# 静默判断，用退出码做条件',
      'ps aux | grep "[n]ginx"',
      '# 方括号技巧：避免 grep 匹配到自己这条命令',
      'grep -rn --include="*.py" "import os" .',
      '# 只在指定后缀的文件里递归搜索'
    ].join('\n'),
    'find': [
      'find . -name "*.log"',
      '# 当前目录树下按名称找',
      'find . -iname "*.LOG"',
      '# 忽略大小写匹配',
      'find /var/log -type f -name "*.log"',
      '# 只要普通文件（排除目录和链接）',
      'find . -maxdepth 2 -type d',
      '# 只看两层以内的目录',
      'find / -type f -size +500M 2>/dev/null',
      '# 找大于 500MB 的文件并屏蔽权限报错',
      'find . -type f -mtime -1',
      '# 最近 24 小时内改过的文件',
      'find . -type f -mmin -30',
      '# 最近 30 分钟内改过的文件（排查“刚刚谁改了”）',
      'find . -type f -newer package.json',
      '# 比 package.json 更新的文件',
      'find . -name "*.tmp" -print',
      'find . -name "*.tmp" -delete',
      '# 先 print 预览，确认后再 delete（顺序别反）',
      'find . -name "*.sh" -exec chmod +x {} \\;',
      '# 对每个脚本单独执行 chmod',
      'find . -name "*.log" -exec gzip {} +',
      '# 尽量合并成一次调用，速度快很多',
      'find . -name "*.log" -print0 | xargs -0 rm -f',
      '# 文件名含空格时安全删除',
      'find . -type d -name node_modules -prune -o -name "*.js" -print',
      '# 跳过 node_modules 再找 js',
      'find . -perm -644 -type f',
      '# 至少具备 644 位的文件（权限审计）',
      'find . -user alice -group dev',
      '# 按属主与属组筛选',
      'find . -type f -empty',
      '# 找出空文件'
    ].join('\n'),
    'locate': [
      'locate nginx.conf',
      '# 从数据库快速查找路径（比 find 快得多）',
      'locate -i readme',
      '# 忽略大小写',
      'locate -l 20 "*.conf"',
      '# 只输出前 20 条',
      'locate -b "\\nginx.conf$"',
      '# 只匹配文件名部分，避免匹配到目录名',
      'locate -c "*.log"',
      '# 只统计数量',
      'locate -r "nginx.*\\.conf$"',
      '# 用正则匹配',
      'locate -e "*.conf"',
      '# 只输出当前真实存在的路径（过滤已删除）',
      'sudo updatedb',
      '# 手动更新数据库，让新文件立刻可被查到'
    ].join('\n'),
    'which / whereis': [
      'which python3',
      '# 找出 PATH 中第一个 python3 的位置',
      'which -a python3',
      '# 列出所有同名可执行文件（排查版本冲突）',
      'which git curl wget',
      '# 一次检查多个命令是否可用',
      'whereis ls',
      '# 同时给出可执行文件与手册页位置',
      'whereis -b nginx',
      '# 只查可执行文件',
      'whereis -m nginx',
      '# 只查手册页',
      'type -a ls',
      '# 更可靠：连别名、函数、内建一起列出',
      'command -v node',
      '# 脚本里判断命令是否存在的标准写法',
      'command -v npm >/dev/null || echo "未安装 npm"',
      '# 条件检查，缺失时提示'
    ].join('\n'),
    'chmod': [
      'chmod 644 file.txt',
      '# rw-r--r--，普通文件最常见的权限',
      'chmod 755 script.sh',
      '# rwxr-xr-x，可执行脚本',
      'chmod 600 id_rsa',
      '# 只有属主可读写（私钥必须这样）',
      'chmod 700 ~/.ssh',
      '# 只有属主可进入的目录',
      'chmod +x deploy.sh',
      '# 给所有身份加执行位',
      'chmod u+x,g-w file.sh',
      '# 精确操作：属主加 x、属组去掉 w',
      'chmod -R u+rwX,go=rX static/',
      '# 递归：目录可进入、文件可读（大写 X 只作用于目录）',
      'chmod -v 640 secret.txt',
      '# 修改并打印结果',
      'chmod --reference=template.sh new.sh',
      '# 直接沿用另一个文件的权限',
      'find . -type d -exec chmod 755 {} +',
      'find . -type f -exec chmod 644 {} +',
      '# 目录与文件分别设权限（比 chmod -R 644 安全）',
      'chmod 1777 /shared/tmp',
      '# 粘滞位目录：谁建的文件只有谁能删（类似 /tmp）',
      'chmod 4755 /usr/local/bin/su-wrapper',
      '# setuid：执行时以文件属主身份运行（谨慎）',
      'ls -l script.sh',
      '# 改完用 ls -l 复核权限位'
    ].join('\n'),
    'chown': [
      'sudo chown alice file.txt',
      '# 只改属主',
      'sudo chown alice:developers project/',
      '# 同时改属主与属组',
      'sudo chown :developers file.txt',
      '# 只改属组（等价 chgrp）',
      'sudo chown -R www-data:www-data /var/www/html',
      '# 递归移交网站目录（部署常用）',
      'sudo chown -Rv www-data:www-data /var/www',
      '# 递归并打印过程，便于核对',
      'sudo chown -h alice mylink',
      '# 只改符号链接本身，不动目标文件',
      'sudo chown --reference=ref.txt target.txt',
      '# 沿用参考文件的属主属组',
      'sudo chown --from=root:root -R app/',
      '# 只改原本属于 root 的那些（避免误改他人文件）',
      'ls -ln /var/www',
      '# 用数字 UID/GID 复核归属是否正确'
    ].join('\n'),
    'chgrp': [
      'sudo chgrp developers project/',
      '# 把目录所属组改为 developers',
      'sudo chgrp -R developers project/',
      '# 递归修改整个项目',
      'sudo chgrp -v devs a.txt b.txt',
      '# 多个文件并打印过程',
      'sudo chgrp --reference=ref.txt target.txt',
      '# 沿用参考文件的属组',
      'chgrp devs report.md && ls -l report.md',
      '# 改完立即复核',
      'groups alice',
      '# 先确认目标用户确实在这个组里，否则授权无效'
    ].join('\n'),
    'umask': [
      'umask',
      '# 查看当前掩码（常见 0022 或 0002）',
      'umask -S',
      '# 以 u=rwx,g=rx,o=rx 形式查看',
      'umask 022',
      '# 新建文件 644、目录 755',
      'umask 077',
      '# 新建文件 600、目录 700（私有数据）',
      'umask 002',
      '# 同组可写（团队共享目录常用）',
      '(umask 077 && touch secret.txt)',
      '# 只在子 shell 生效，不影响当前会话',
      'umask -p',
      '# 输出可写进脚本的 umask 语句',
      'umask 022 >> ~/.bashrc',
      '# 持久化设置（对所有新会话生效）',
      'touch newfile && ls -l newfile',
      '# 验证实际生效的权限'
    ].join('\n'),
    'ln': [
      'ln -s /opt/app/current/config.yml config.yml',
      '# 创建符号链接（最常用）',
      'ln -s /var/log/nginx/access.log ~/access.log',
      '# 把常用日志链到家目录',
      'ln -sfn /opt/app/v2 /opt/app/current',
      '# 原子式切换“当前版本”指针（部署常用）',
      'ln file.txt hard.txt',
      '# 创建硬链接：两个名字指向同一份数据',
      'ls -li file.txt hard.txt',
      '# inode 号相同即为硬链接',
      'ln -sr ../lib/util.sh util.sh',
      '# 创建相对路径的符号链接（搬目录后仍有效）',
      'ln -sv /data /mnt/data',
      '# 创建并打印过程',
      'ln -sf /new/target existing-link',
      '# 覆盖已有链接指向新目标',
      'readlink -f config.yml',
      '# 查看链接最终指向的真实路径',
      'rm linkname',
      '# 删除链接本身，不会删到源文件'
    ].join('\n'),
    'df': [
      'df -h',
      '# 各分区容量与使用率（最常用）',
      'df -hT',
      '# 同时显示文件系统类型',
      'df -i',
      '# 查看 inode 使用率（inode 满同样写不进文件）',
      'df -h /var/log',
      '# 只看某个路径所在的分区',
      'df -h -x tmpfs -x devtmpfs',
      '# 排除内存文件系统，只看真实磁盘',
      'df --total -h',
      '# 末尾给出总计行',
      'du -sh /* 2>/dev/null | sort -h | tail',
      '# df 说满了？用它找出到底是哪个目录占的'
    ].join('\n'),
    'du': [
      'du -sh .',
      '# 当前目录总占用',
      'du -sh /* 2>/dev/null | sort -h',
      '# 各顶层目录占用并排序（找空间大户）',
      'du -h --max-depth=1 /var | sort -h',
      '# 只看 /var 下一层各目录大小',
      'du -ah logs/ | sort -h | tail -n 20',
      '# 找出日志目录里最大的 20 个文件',
      'du -sh --exclude="*.log" project/',
      '# 统计时排除日志文件',
      'du -x -sh /',
      '# 不跨越文件系统边界（避免统计到挂载的网络盘）',
      'du -shL linkdir',
      '# 跟随符号链接统计目标内容',
      'du -sh --apparent-size file.img',
      '# 按表观大小而不是实际占块统计'
    ].join('\n'),
    'mount / umount': [
      'mount',
      '# 列出当前所有挂载',
      'mount | column -t',
      '# 对齐查看挂载点、类型、选项',
      'sudo mount /dev/sdb1 /mnt/usb',
      '# 挂载 U 盘分区到 /mnt/usb',
      'sudo mount -t ext4 /dev/sdb1 /mnt/data',
      '# 显式指定文件系统类型',
      'sudo mount -o ro /dev/sdb1 /mnt/recover',
      '# 只读挂载（数据恢复/取证时的标准做法）',
      'sudo mount -o remount,rw /',
      '# 把根分区重新挂成可写',
      'sudo mount --bind /data/www /var/www/html',
      '# 目录绑定挂载，让两处看到同一内容',
      'sudo mount -a',
      '# 按 /etc/fstab 挂载全部条目（改完 fstab 先验证）',
      'findmnt -T /var/log',
      '# 查看某个路径属于哪个挂载点',
      'sudo umount /mnt/usb',
      '# 正常卸载',
      'sudo umount -l /mnt/nfs',
      '# 惰性卸载（仍被占用时先解绑再清理）',
      'lsof +D /mnt/data',
      '# 卸载报 busy 时，查出是谁占着'
    ].join('\n'),
    'free': [
      'free -h',
      '# 内存与 swap 使用情况（最常用）',
      'free -m',
      '# 以 MB 为单位',
      'free -h -s 2',
      '# 每 2 秒刷新一次',
      'free -h -t',
      '# 末尾附带总计行',
      'free -h && cat /proc/meminfo | head',
      '# 结合 meminfo 看更细的指标',
      'watch -n 1 free -h',
      '# 持续观察内存变化',
      '# 重点看 available 列：它才反映还能分配多少内存'
    ].join('\n'),
    'top / htop': [
      'top',
      '# 进入实时监控（q 退出）',
      'top -d 1',
      '# 每秒刷新',
      'top -b -n 1 | head -n 20',
      '# 批处理采样一次，便于写进脚本或日志',
      'top -p 1234',
      '# 只盯某个 PID',
      'top -u www-data',
      '# 只看某用户的进程',
      'top -H -p 1234',
      '# 看该进程内部的线程占用',
      '# top 交互：P 按 CPU 排序、M 按内存排序、1 展开每核、k 杀进程',
      'htop',
      '# 更友好的交互式版本（F3 搜索、F6 排序、F9 结束进程）',
      'ps -eo pid,pcpu,pmem,cmd --sort=-pcpu | head',
      '# 脚本里取 CPU 前几名更稳'
    ].join('\n'),
    'ps': [
      'ps aux',
      '# 所有进程的常用快照（含 CPU/内存占比）',
      'ps -ef',
      '# System V 风格，便于看 PPID',
      'ps aux | grep "[n]ginx"',
      '# 查找指定进程',
      'ps -p 1234 -o pid,ppid,etime,cmd',
      '# 查看单个进程的父进程与运行时长',
      'ps -eo pid,ppid,pcpu,pmem,cmd --sort=-pmem | head',
      '# 内存占用最高的几个进程',
      'ps --forest -ef',
      '# 树状显示父子关系（排查谁拉起的子进程）',
      'ps -u www-data -o pid,cmd',
      '# 只看某用户的进程',
      'ps -T -p 1234',
      '# 查看某进程的线程',
      'ps -ww -p 1234 -o cmd',
      '# 不截断完整命令行（参数很长时有用）',
      'ps -C nginx -o pid,nlwp,cmd',
      '# 按进程名精确筛选并看线程数'
    ].join('\n'),
    'kill / killall': [
      'kill -l',
      '# 列出全部信号名与编号',
      'kill 1234',
      '# 默认发送 TERM，请求进程优雅退出',
      'kill -TERM 1234',
      '# 显式指定信号名（推荐写法）',
      'kill -9 1234',
      '# 强制杀死（进程无法清理，最后手段）',
      'kill -HUP 1234',
      '# 让守护进程重载配置（nginx 常用）',
      'kill -0 1234 && echo alive',
      '# 只探测进程是否存在，不发信号',
      'killall nginx',
      '# 按名称结束所有同名进程',
      'killall -i nginx',
      '# 按名称结束但逐个确认',
      'killall -u alice node',
      '# 只结束某用户的进程',
      'pkill -f "python worker.py"',
      '# 按完整命令行匹配（能区分同名不同参数）',
      'kill $(pgrep -f "python worker.py")',
      '# 先确认匹配范围再杀，更安全',
      'kill %1',
      '# 按作业编号结束当前 shell 的后台作业'
    ].join('\n'),
    'nohup / &': [
      'nohup ./server.sh > server.log 2>&1 &',
      '# 后台运行且退出终端不中断，输出写入日志（最常用）',
      'nohup ./job.sh &',
      '# 输出默认写入 nohup.out',
      './task.sh &',
      '# 简单后台运行，但关终端可能被挂断',
      'disown -h %1',
      '# 把已在跑的后台作业从当前 shell 摘掉',
      'setsid ./daemon.sh > /dev/null 2>&1 &',
      '# 新会话中运行，彻底脱离终端',
      'jobs -l',
      '# 查看后台作业与其 PID',
      'fg %1',
      '# 把后台作业切回前台',
      'tmux new -s work',
      '# 长期任务更推荐用 tmux，随时可重新接管',
      'ps -o pid,ppid,cmd -p $(pgrep -f server.sh)',
      '# 复核进程确实活着且父进程已是 1'
    ].join('\n'),
    'jobs / fg / bg': [
      'sleep 300 &',
      'jobs',
      '# 后台启动并查看作业编号',
      'jobs -l',
      '# 同时显示 PID',
      'Ctrl+Z',
      '# 把当前前台任务挂起（暂停）',
      'bg %1',
      '# 让挂起的作业转到后台继续跑',
      'fg %1',
      '# 把作业调回前台（比如需要输密码时）',
      'kill %1',
      '# 按作业编号结束',
      'disown %1',
      '# 退出 shell 时不再向该作业发送 SIGHUP',
      'wait',
      '# 等待所有后台作业结束（脚本收尾常用）'
    ].join('\n'),
    'systemctl': [
      'systemctl status nginx',
      '# 查看服务状态与最近日志',
      'sudo systemctl start nginx',
      '# 启动服务',
      'sudo systemctl stop nginx',
      '# 停止服务',
      'sudo systemctl restart nginx',
      '# 重启（配置或二进制变更后用）',
      'sudo systemctl reload nginx',
      '# 重载配置，不中断正在处理的请求',
      'sudo systemctl enable --now nginx',
      '# 设置开机自启并立即启动',
      'systemctl is-active nginx',
      '# 判断是否运行中（脚本友好）',
      'systemctl list-units --type=service --state=running',
      '# 列出正在运行的服务',
      'systemctl --failed',
      '# 列出失败的单元（排障第一步）',
      'sudo systemctl daemon-reload',
      '# 改完 unit 文件后重新加载配置',
      'systemctl cat nginx',
      '# 查看 unit 文件内容与来源路径',
      'journalctl -u nginx -n 50 --no-pager',
      '# 结合日志定位启动失败原因'
    ].join('\n'),
    'journalctl': [
      'journalctl -u nginx',
      '# 查看某服务日志',
      'journalctl -u nginx -f',
      '# 实时跟踪',
      'journalctl -u nginx -n 100 --no-pager',
      '# 最近 100 条且不分页（便于复制）',
      'journalctl -p err -b',
      '# 本次启动以来的错误级别日志',
      'journalctl --since "1 hour ago"',
      '# 最近一小时',
      'journalctl --since "2024-01-01" --until "2024-01-02 12:00"',
      '# 指定时间段',
      'journalctl -k',
      '# 只看内核消息（等价 dmesg）',
      'journalctl -b -1',
      '# 上一次启动的日志（排查意外重启）',
      'journalctl -u nginx -o json-pretty | head -n 40',
      '# 结构化输出，便于分析字段',
      'journalctl -g "OutOfMemory" --no-pager',
      '# 按内容关键字过滤',
      'journalctl --disk-usage',
      'sudo journalctl --vacuum-time=7d',
      '# 查看并清理日志占用'
    ].join('\n'),
    'uname': [
      'uname',
      '# 只显示内核名（Linux）',
      'uname -a',
      '# 显示全部信息',
      'uname -m',
      '# 硬件架构（x86_64 / aarch64），下载软件包时必看',
      'uname -r',
      '# 内核版本号',
      'uname -srm',
      '# 一次拿到内核名、版本、架构（脚本常用）',
      'uname -n',
      '# 主机名',
      'uname -o',
      '# 操作系统名（GNU/Linux）',
      'cat /etc/os-release',
      '# 发行版信息要看这个，uname 只能给内核信息'
    ].join('\n'),
    'hostname / hostnamectl': [
      'hostname',
      '# 显示当前主机名',
      'hostname -f',
      '# 显示完整域名 FQDN',
      'hostname -I',
      '# 显示所有本机 IP 地址',
      'hostnamectl',
      '# 查看主机名、系统版本、内核、虚拟化等概况',
      'sudo hostnamectl set-hostname web-01',
      '# 永久修改主机名（systemd 系统）',
      'sudo hostname web-01',
      '# 临时修改，重启后失效',
      'hostnamectl status',
      '# 同不带参数的 hostnamectl',
      'cat /etc/hosts',
      '# 改完主机名后同步检查 hosts 解析'
    ].join('\n'),
    'date': [
      'date',
      '# 当前日期时间',
      'date +"%Y-%m-%d %H:%M:%S"',
      '# 常用输出格式（日志/文件名）',
      'date +%F',
      '# 只输出日期 YYYY-MM-DD',
      'date +%s',
      '# Unix 时间戳（秒）',
      'date -d @1700000000',
      '# 把时间戳还原成可读时间',
      'date -d "yesterday"',
      '# 昨天的日期',
      'date -d "+7 days" +%F',
      '# 7 天后的日期（算过期时间）',
      'date -u',
      '# 以 UTC 显示',
      'TZ=Asia/Shanghai date',
      '# 临时指定时区显示',
      'date -Is',
      '# ISO 8601 格式（带时区，适合写日志）',
      'date +%Y%m%d-%H%M%S',
      '# 生成可排序的时间戳后缀，如备份文件名',
      'sudo date -s "2024-01-01 12:00:00"',
      '# 设置系统时间（生产环境请用 NTP）'
    ].join('\n'),
    'uptime': [
      'uptime',
      '# 开机时长、登录人数、1/5/15 分钟负载',
      'uptime -p',
      '# 只输出“已运行多久”',
      'uptime -s',
      '# 输出系统启动时刻',
      'cat /proc/loadavg',
      '# 看更精确的负载与运行队列',
      'nproc',
      '# 查 CPU 核数，和负载对比才知道是否真吃紧'
    ].join('\n'),
    'whoami / id': [
      'whoami',
      '# 当前用户名',
      'id',
      '# UID、GID 与所有附加组',
      'id -u',
      '# 只取 UID',
      '[ "$(id -u)" -eq 0 ] && echo "是 root"',
      '# 脚本判断是否 root 的标准写法',
      'id alice',
      '# 查看指定用户的信息',
      'id -Gn alice',
      '# 只列出该用户的组名',
      'groups',
      '# 当前用户所属组',
      'sudo -l',
      '# 顺带看看自己有哪些 sudo 权限'
    ].join('\n'),
    'sudo': [
      'sudo apt update',
      '# 以 root 执行单条命令',
      'sudo -u postgres psql',
      '# 以指定用户身份执行',
      'sudo -i',
      '# 进入 root 登录 shell',
      'sudo -s',
      '# 进入 root shell 但保留当前环境',
      'sudo -l',
      '# 查看自己被授权了哪些命令',
      'sudo !!',
      '# 重跑上一条命令但加上 sudo（!! 表示上一条命令）',
      'sudo -k',
      '# 立即清除已缓存的免密凭据',
      'sudo -v',
      '# 提前刷新凭据，避免脚本中途要密码',
      'echo "127.0.0.1 test.local" | sudo tee -a /etc/hosts',
      '# 需要 root 写入时用 tee，重定向不会继承 sudo',
      'sudo visudo',
      '# 编辑 sudoers 的唯一正确方式（会做语法检查）'
    ].join('\n'),
    'su': [
      'su -',
      '# 切换到 root 并加载完整登录环境',
      'su',
      '# 切换 root 但不加载登录环境（PATH 可能不完整）',
      'su - alice',
      '# 切换到指定用户',
      'su -c "systemctl restart nginx"',
      '# 以 root 执行一条命令后返回',
      'sudo su -',
      '# 用 sudo 提权后再切 root（不需要 root 密码）',
      'su -s /bin/bash www-data',
      '# 为无登录 shell 的账户临时指定 shell',
      'id',
      '# 切换后确认当前身份'
    ].join('\n'),
    'useradd / usermod / userdel': [
      'sudo useradd -m -s /bin/bash alice',
      '# 创建用户、建家目录、指定 bash',
      'sudo passwd alice',
      '# 紧接着设置初始密码',
      'sudo useradd -m -G sudo,docker devops',
      '# 创建并加入附加组',
      'sudo usermod -aG docker alice',
      '# 追加附加组（-a 不能漏，否则会覆盖原有组）',
      'id alice',
      '# 改完务必复核附加组',
      'sudo usermod -s /bin/zsh alice',
      '# 更换登录 shell',
      'sudo usermod -L alice',
      '# 锁定账户（禁止登录）',
      'sudo usermod -U alice',
      '# 解锁账户',
      'sudo usermod -e 2025-12-31 alice',
      '# 设置账户到期日（临时工/外包常用）',
      'sudo userdel -r tempuser',
      '# 删除用户并清理家目录（不可恢复）',
      'getent passwd alice',
      '# 从系统数据库确认账户是否存在'
    ].join('\n'),
    'passwd': [
      'passwd',
      '# 修改自己的密码',
      'sudo passwd alice',
      '# root 为他人设置密码',
      'sudo passwd -S alice',
      '# 查看密码状态（已设/L 锁定/NP 无密码）',
      'sudo passwd -l alice',
      '# 锁定账户密码',
      'sudo passwd -u alice',
      '# 解锁',
      'sudo passwd -e alice',
      '# 强制其下次登录必须改密码',
      'sudo chage -l alice',
      '# 查看密码有效期策略',
      'sudo chage -M 90 alice',
      '# 设置密码最长 90 天必须更换',
      'echo "alice:新密码" | sudo chpasswd',
      '# 批量/脚本式改密码（注意命令历史泄露风险）'
    ].join('\n'),
    'ip': [
      'ip a',
      '# 查看所有接口与地址',
      'ip -br a',
      '# 一行一个接口的简洁视图（排障最常用）',
      'ip -4 -br a',
      '# 只看 IPv4',
      'ip a show dev eth0',
      '# 只看指定网卡',
      'ip link show',
      '# 查看链路状态与 MAC',
      'ip r',
      '# 查看路由表',
      'ip route get 8.8.8.8',
      '# 查看到目标走哪个出口和网关',
      'ip neigh',
      '# 查看 ARP/邻居表',
      'sudo ip addr add 192.168.1.50/24 dev eth0',
      '# 临时添加地址（重启失效）',
      'sudo ip link set eth0 up',
      '# 启用网卡',
      'sudo ip route add default via 192.168.1.1',
      '# 临时添加默认网关',
      'ip -s link show eth0',
      '# 查看收发字节、错误与丢包统计'
    ].join('\n'),
    'dig': [
      'dig example.com',
      '# 查询 A 记录（含完整响应结构）',
      'dig +short example.com',
      '# 只输出 IP，脚本里最方便',
      'dig example.com MX',
      '# 查询邮件路由记录',
      'dig example.com TXT',
      '# 查询 TXT（SPF、验证记录等）',
      'dig @8.8.8.8 example.com',
      '# 指定 DNS 服务器查询（对比解析差异）',
      'dig +noall +answer example.com',
      '# 只保留答案段，输出干净',
      'dig -x 8.8.8.8',
      '# 反查 IP 对应的域名',
      'dig +trace example.com',
      '# 从根开始逐级跟踪，定位是哪一级解析出错',
      'dig example.com +tcp',
      '# 强制 TCP（排查 UDP 被拦或响应被截断）',
      'dig ANY example.com +noall +answer',
      '# 查询多种记录类型',
      'watch -n 5 "dig +short example.com"',
      '# 观察 DNS 是否在做轮询或切换'
    ].join('\n'),
    'nslookup': [
      'nslookup example.com',
      '# 基本解析查询',
      'nslookup example.com 8.8.8.8',
      '# 指定 DNS 服务器',
      'nslookup -type=mx example.com',
      '# 查询 MX 记录',
      'nslookup -type=txt example.com',
      '# 查询 TXT 记录',
      'nslookup -type=ns example.com',
      '# 查询权威服务器',
      'nslookup -debug example.com',
      '# 输出请求与响应细节',
      'nslookup',
      '# 进入交互模式，再用 server 8.8.8.8 切换服务器',
      'dig +short example.com',
      '# 需要脚本处理时更推荐 dig'
    ].join('\n'),
    'mtr': [
      'mtr example.com',
      '# 交互式实时查看每一跳的丢包与延迟',
      'mtr -rw example.com',
      '# 报告模式输出一次，适合贴到工单里',
      'mtr -c 20 -r example.com',
      '# 采样 20 轮后出报告',
      'mtr -n example.com',
      '# 不解析域名，输出更快更整齐',
      'mtr -T -P 443 example.com',
      '# 用 TCP 443 探测，绕过 ICMP 限速',
      'mtr -4 example.com',
      '# 强制 IPv4',
      'mtr --report-wide --json example.com',
      '# JSON 输出，便于程序分析',
      '# 判读：中间跳丢包但后续恢复，通常是 ICMP 限速而非真丢包'
    ].join('\n'),
    'ping': [
      'ping example.com',
      '# 持续探测，Ctrl+C 停止并给统计',
      'ping -c 4 example.com',
      '# 只发 4 个包',
      'ping -c 4 -W 1 10.0.0.1',
      '# 每个包最多等 1 秒，快速判断通不通',
      'ping -i 0.2 -c 20 10.0.0.1',
      '# 加快频率做短时抖动观测',
      'ping -s 1400 -M do example.com',
      '# 探测 MTU 是否够大（禁止分片）',
      'ping -I eth0 8.8.8.8',
      '# 指定出口网卡',
      'ping -6 ipv6.google.com',
      '# 测试 IPv6 连通性',
      'ping -q -c 10 host | tail -n 2',
      '# 只看汇总的丢包率与延迟',
      'fping -a -g 192.168.1.0/24 2>/dev/null',
      '# 批量探测整个网段（需安装 fping）'
    ].join('\n'),
    'ss / netstat': [
      'ss -tuln',
      '# 列出所有 TCP/UDP 监听端口（数字显示）',
      'ss -tulnp',
      '# 同时显示占用端口的进程（需权限）',
      'sudo ss -tulnp | grep :80',
      '# 查 80 端口被谁监听',
      'ss -tn state established',
      '# 只看已建立的 TCP 连接',
      'ss -tnp dst 10.0.0.5',
      '# 只看连向某台机器的连接',
      'ss -s',
      '# 协议级统计摘要（连接数总览）',
      'ss -tlnp "sport = :8080"',
      '# 按本地端口精确过滤',
      'ss -o state time-wait | wc -l',
      '# 统计 TIME-WAIT 数量（连接数暴涨时排查）',
      'netstat -ano | findstr :443',
      '# Windows 侧的等价排查（顺带对照）',
      'netstat -rn',
      '# 查看路由表（老工具）'
    ].join('\n'),
    'curl': [
      'curl https://example.com',
      '# 直接输出响应体',
      'curl -I https://example.com',
      '# 只看响应头（调试接口最先用）',
      'curl -s -o /dev/null -w "%{http_code}\\n" https://example.com',
      '# 只输出状态码，适合脚本判断',
      'curl -sS https://api.example.com/v1/users | jq .',
      '# 静默但保留错误、管道给 jq 美化 JSON',
      'curl -L https://example.com/download -o file.zip',
      '# 跟随重定向并保存文件',
      'curl -X POST -H "Content-Type: application/json" -d @body.json https://api.example.com',
      '# 从文件读 JSON 发 POST',
      'curl -F "file=@photo.jpg" -F "name=test" https://api.example.com/upload',
      '# 上传文件（multipart）',
      'curl -u user:pass https://api.example.com/private',
      '# Basic 认证',
      'curl -b cookies.txt -c cookies.txt https://example.com/login',
      '# 读取并回写 cookie（维持会话）',
      'curl --retry 3 --retry-delay 2 -m 10 https://example.com',
      '# 失败重试 + 总超时 10 秒',
      'curl -k https://self-signed.local',
      '# 跳过证书校验（仅调试自签证书）',
      'curl -x http://127.0.0.1:7890 https://example.com',
      '# 通过代理访问',
      'curl -v https://example.com 2>&1 | grep -i "HTTP/"',
      '# 查看实际协议版本与状态行'
    ].join('\n'),
    'wget': [
      'wget https://example.com/file.tar.gz',
      '# 下载到当前目录，保留远端文件名',
      'wget -O app.tar.gz https://example.com/latest',
      '# 指定保存文件名',
      'wget -c https://example.com/big.iso',
      '# 断点续传（大文件必备）',
      'wget -b https://example.com/big.iso',
      '# 后台下载，日志写入 wget-log',
      'wget -q --show-progress https://example.com/f.zip',
      '# 安静但显示进度条',
      'wget -P /data/downloads https://example.com/f.zip',
      '# 指定保存目录',
      'wget --limit-rate=500k https://example.com/big.iso',
      '# 限速 500KB/s，避免占满带宽',
      'wget -r -np -k https://example.com/docs/',
      '# 递归抓取文档站并本地化链接',
      'wget --spider https://example.com/file',
      '# 只检查链接是否有效，不下载',
      'wget -i urls.txt',
      '# 从文件批量下载 URL 列表',
      'wget --user=u --password=p https://example.com/private.zip',
      '# 带认证下载'
    ].join('\n'),
    'ssh': [
      'ssh user@192.168.1.10',
      '# 登录远程主机',
      'ssh -p 2222 user@host',
      '# 指定端口',
      'ssh -i ~/.ssh/id_ed25519 user@host',
      '# 使用指定私钥',
      'ssh -o ConnectTimeout=5 user@host',
      '# 连接超时 5 秒，避免脚本卡住',
      'ssh user@host "df -h"',
      '# 远程执行单条命令并返回结果',
      'ssh user@host "tar -czf - /var/log" > logs.tgz',
      '# 把远端打包结果直接拉到本地',
      'ssh -L 8080:127.0.0.1:80 user@host',
      '# 本地端口转发：访问本机 8080 即访问远端 80',
      'ssh -D 1080 user@host',
      '# 建立 SOCKS 代理',
      'ssh -N -f -L 5432:db.internal:5432 user@host',
      '# 后台只做端口转发（连数据库常用）',
      'ssh -J bastion user@internal',
      '# 通过跳板机连接内网主机',
      'ssh-keygen -t ed25519 -C "me@example.com"',
      'ssh-copy-id user@host',
      '# 生成密钥并部署公钥，实现免密登录',
      'ssh -v user@host',
      '# 连接失败时看握手细节'
    ].join('\n'),
    'scp / rsync': [
      'scp file.txt user@host:/tmp/',
      '# 上传单个文件',
      'scp user@host:/var/log/app.log .',
      '# 下载到当前目录',
      'scp -r dist/ user@host:/var/www/',
      '# 递归上传目录',
      'scp -P 2222 -i ~/.ssh/id_ed25519 file.txt user@host:/tmp/',
      '# 指定端口与私钥（注意是大写 -P）',
      'scp -C big.sql user@host:/data/',
      '# 传输时压缩（文本类收益明显）',
      'rsync -av src/ user@host:/app/src/',
      '# 增量同步目录内容（推荐方式）',
      'rsync -avz --delete src/ user@host:/app/src/',
      '# 镜像同步：目标多余文件会被删除（先用 -n 演练）',
      'rsync -avn --delete src/ user@host:/app/src/',
      '# 只演练不执行，确认删除清单无误后再去掉 -n',
      'rsync -av --exclude="node_modules" --exclude=".git" ./ user@host:/app/',
      '# 排除不需要同步的目录（速度快很多）',
      'rsync -avP big.iso user@host:/data/',
      '# 显示进度并支持断点续传',
      'rsync -av -e "ssh -p 2222" src/ user@host:/app/',
      '# 指定 SSH 端口',
      'rsync -av --bwlimit=2000 backup/ user@host:/backup/',
      '# 限速 2MB/s，避免影响业务',
      'while true; do rsync -av --delete src/ dst/; sleep 60; done',
      '# 简易定时同步（生产建议用 cron 或 systemd timer）'
    ].join('\n'),
    'tar': [
      'tar -czvf backup.tar.gz /var/www/html',
      '# 打包并 gzip 压缩（归档里会带完整路径）',
      'tar -czvf www.tar.gz -C /var/www html',
      '# 指定基准目录，归档内路径更干净（推荐）',
      'tar -tzf backup.tar.gz',
      '# 只查看内容，先确认再解压',
      'tar -xzf backup.tar.gz',
      '# 解压到当前目录',
      'tar -xzf www.tar.gz -C /tmp/restore',
      '# 解压到指定目录（目录需已存在）',
      'tar -xzf src.tar.gz --strip-components=1 -C /opt/app',
      '# 跳过压缩包里的顶层目录，直接铺到目标目录',
      'tar -cjf logs.tar.bz2 /var/log',
      '# 用 bzip2 压缩',
      'tar -cJf logs.tar.xz /var/log',
      '# 用 xz 压缩（更小但更慢）',
      'tar -czf cfg.tar.gz --exclude="*.log" --exclude="cache" ./app',
      '# 打包时排除日志与缓存',
      'tar -czf - /data | ssh user@host "tar -xzf - -C /backup"',
      '# 边打包边传输，不落地中间文件',
      'tar -rvf backup.tar newfile.txt',
      '# 向未压缩的 tar 追加文件（不支持压缩包）',
      'tar -xzf backup.tar.gz --wildcards "*.conf"',
      '# 只解出匹配的文件'
    ].join('\n'),
    'zip / unzip': [
      'zip -r project.zip project/',
      '# 递归压缩目录',
      'zip -r -q site.zip site/ -x "*.log"',
      '# 静默压缩并排除日志',
      'zip -9 -r data.zip data/',
      '# 最高压缩级别',
      'zip -e secure.zip secret.txt',
      '# 加密压缩（会提示设密码，弱算法仅防误看）',
      'unzip -l project.zip',
      '# 列出内容（解压前先看）',
      'unzip project.zip -d /tmp/out',
      '# 解压到指定目录',
      'unzip -o project.zip',
      '# 覆盖已有文件，不再询问',
      'unzip -n project.zip',
      '# 已存在文件一律跳过',
      'unzip -O CP936 chinese.zip',
      '# Windows 打的中文包出现乱码时指定编码',
      'unzip -p app.zip config/app.yml',
      '# 不解压，直接把某个文件内容输出到终端',
      'zip -r update.zip . -x ".git/*" -x "node_modules/*"',
      '# 打包当前目录但排除版本库与依赖（常用）'
    ].join('\n'),
    'gzip / gunzip': [
      'gzip big.log',
      '# 压缩成 big.log.gz，原文件被删除',
      'gzip -k big.log',
      '# 压缩并保留原文件',
      'gzip -9 big.log',
      '# 最高压缩级别',
      'gzip -l big.log.gz',
      '# 查看原始大小与压缩比',
      'gzip -t big.log.gz',
      '# 测试压缩包是否完整',
      'gunzip big.log.gz',
      '# 解压并删除压缩包',
      'gzip -dc backup.log.gz | tail -n 50',
      '# 不解压，直接查看压缩日志的末尾',
      'zcat app.log.gz | grep -i error',
      '# 在压缩日志里搜索（等价 gzip -dc）',
      'gzip -r logs/',
      '# 递归压缩目录内所有文件',
      'tar -czf logs.tar.gz logs/',
      '# 需要把多个文件打成一个包时，用 tar 而不是 gzip'
    ].join('\n'),
    'bzip2 / bunzip2': [
      'bzip2 big.txt',
      '# 压缩为 big.txt.bz2',
      'bzip2 -k big.txt',
      '# 保留原文件',
      'bzip2 -9 big.txt',
      '# 最高压缩级别（100k-900k 块）',
      'bzip2 -t big.txt.bz2',
      '# 测试完整性',
      'bunzip2 big.txt.bz2',
      '# 解压',
      'bzcat app.log.bz2 | grep -i error',
      '# 不解压直接搜索内容',
      'bzip2 -d big.txt.bz2 -k',
      '# 解压并保留压缩包',
      'tar -cjf logs.tar.bz2 logs/',
      '# 多文件打包压缩请配合 tar'
    ].join('\n'),
    'xz / unxz': [
      'xz big.iso',
      '# 压缩为 big.iso.xz',
      'xz -k big.iso',
      '# 保留原文件',
      'xz -9e big.iso',
      '# 极限压缩（最慢但最小）',
      'xz -T0 big.iso',
      '# 用满所有核心并行压缩（大文件必备）',
      'xz -l big.iso.xz',
      '# 查看压缩包信息',
      'xz -t big.iso.xz',
      '# 测试完整性',
      'unxz big.iso.xz',
      '# 解压',
      'xzcat app.log.xz | grep -i error',
      '# 不解压直接搜索',
      'tar -cJf src.tar.xz src/',
      '# 多文件打包压缩（.tar.xz）',
      'xz -d -T0 -c big.iso.xz > big.iso',
      '# 多线程解压并输出到指定文件'
    ].join('\n'),
    'tee': [
      'make 2>&1 | tee build.log',
      '# 一边看输出一边保存日志',
      'make 2>&1 | tee -a build.log',
      '# 追加到已有日志',
      'ls -l | tee list.txt | wc -l',
      '# 同时保存并继续在管道里处理',
      'echo "127.0.0.1 test.local" | sudo tee -a /etc/hosts',
      '# 需要 root 写文件时用 tee（重定向不继承 sudo）',
      'kubectl logs pod | tee -i pods.log',
      '# 忽略 Ctrl+C，避免中断时丢最后一段输出',
      'curl -s url | tee raw.json | jq .',
      '# 保存原始响应同时美化查看',
      'command | tee >(gzip > out.gz)',
      '# 进程替换：同时写普通文件与压缩流（bash）'
    ].join('\n'),
    'clear': [
      'clear',
      '# 清空当前终端可见区域',
      'reset',
      '# 终端被二进制输出弄乱后恢复（字体/换行错乱时用）',
      'printf "\\033c"',
      '# 直接发送终端复位序列',
      'tput reset',
      '# 通过 terminfo 复位终端',
      'clear && ls',
      '# 清屏后立刻重新显示目录（习惯性组合）',
      'Ctrl+L',
      '# 大多数 shell 的快捷键，效果等同 clear'
    ].join('\n'),
    'echo': [
      'echo "Hello"',
      '# 输出文本',
      'echo $PATH',
      '# 输出环境变量',
      'echo -n "no newline"',
      '# 结尾不加换行',
      'echo -e "a\\tb\\nc"',
      '# 解释制表符与换行（bash 内建）',
      'echo "text" > note.txt',
      '# 覆盖写入文件',
      'echo "text" >> note.txt',
      '# 追加写入文件',
      'echo -e "\\033[31m红色\\033[0m"',
      '# 输出彩色文本',
      'printf "%s\\n" a b c',
      '# 需要严格可移植时用 printf 代替 echo',
      'echo "$(date +%F) done" >> run.log',
      '# 把时间戳与内容一起追加到日志'
    ].join('\n'),
    'printf': [
      'printf "hello\\n"',
      '# 输出并换行（printf 不会自动换行）',
      'printf "%s %s\\n" a b',
      '# 按格式拼接',
      'printf "%05d\\n" 42',
      '# 补零到 5 位：00042',
      'printf "%.2f\\n" 3.14159',
      '# 保留两位小数：3.14',
      'printf "%-10s|\\n" name',
      '# 左对齐占 10 宽（做表格）',
      'printf "%s\\n" a b c',
      '# 格式复用，输出三行',
      'printf "%x\\n" 255',
      '# 十六进制输出 ff',
      'printf "\\033[32m%s\\033[0m\\n" ok',
      '# 绿色输出 ok',
      'printf "%q\\n" "a b"',
      '# shell 转义形式，便于安全拼命令',
      'printf "%s\\t%s\\n" k v > table.tsv',
      '# 生成制表符分隔的数据文件'
    ].join('\n'),
    'nl': [
      'nl file.txt',
      '# 给非空行加行号',
      'nl -ba file.txt',
      '# 所有行都编号（含空行）',
      'nl -n rz -w 4 file.txt',
      '# 行号右对齐补零到 4 位',
      'nl -s ": " file.txt',
      '# 行号后用冒号加空格分隔',
      'nl -v 100 file.txt',
      '# 从 100 开始编号',
      'nl -i 10 file.txt',
      '# 每行步长 10（100,110,120…）',
      'grep -n error app.log',
      '# 只要行号定位，用 grep -n 更直接',
      'cat -n file.txt',
      '# 简单编号也可以用 cat -n'
    ].join('\n'),
    'file': [
      'file image.png',
      '# 判断真实文件类型',
      'file /bin/ls',
      '# 查看可执行文件架构信息',
      'file *',
      '# 批量识别当前目录所有文件',
      'file -i notes.txt',
      '# 输出 MIME 类型与字符集',
      'file -b file.bin',
      '# 只输出类型描述，不带文件名',
      'file -L symlink',
      '# 跟随符号链接检测目标',
      'file -z archive.gz',
      '# 深入查看压缩包内部文件类型',
      'file suspicious.exe',
      '# 安全排查：先看它到底是什么，再决定是否运行',
      'file -s /dev/sdb1',
      '# 查看块设备上的文件系统类型'
    ].join('\n'),
    'stat': [
      'stat file.txt',
      '# 查看大小、inode、权限、三个时间戳',
      'stat -c "%n %s %A %U %y" file.txt',
      '# 自定义输出：名称 大小 权限 属主 修改时间',
      'stat -f /',
      '# 查看文件系统信息（块大小、可用 inode 等）',
      'stat -t file.txt',
      '# 精简单行输出，便于脚本切割',
      'stat -L symlink',
      '# 查看符号链接目标的信息',
      'stat -c %i file.txt',
      '# 只取 inode 号',
      'stat --printf="%s\\n" file.bin',
      '# 只取字节大小（解释转义）',
      'stat -c %y file.txt',
      '# 只取最后修改时间',
      'find . -type f -newer ref.txt -exec stat -c "%y %n" {} +',
      '# 批量查看比参考文件新的文件及其时间'
    ].join('\n'),
    'wc': [
      'wc file.txt',
      '# 行数、单词数、字节数一次给出',
      'wc -l app.log',
      '# 只统计行数（日志规模最常用）',
      'wc -l *.log',
      '# 分别统计多个文件并给总计',
      'ps aux | wc -l',
      '# 统计进程数量（记得减掉表头 1 行）',
      'wc -c file.bin',
      '# 统计字节数',
      'wc -m notes.txt',
      '# 统计字符数（中文场景与字节数差别很大）',
      'wc -L file.txt',
      '# 最长一行的长度',
      'git ls-files | wc -l',
      '# 统计仓库文件数',
      'find . -name "*.py" -print0 | xargs -0 wc -l | tail -n 1',
      '# 统计一批源码文件的总行数'
    ].join('\n'),
    'diff': [
      'diff a.txt b.txt',
      '# 显示两个文件的差异',
      'diff -u a.conf b.conf',
      '# 统一格式输出（补丁/评审最常用）',
      'diff -u old.py new.py > fix.patch',
      'patch -p0 < fix.patch',
      '# 生成补丁并应用',
      'diff -y a.txt b.txt',
      '# 并排对比，肉眼找差异更直观',
      'diff -r dir1/ dir2/',
      '# 递归比较两个目录',
      'diff -q a.txt b.txt',
      '# 只报告是否不同（脚本判断）',
      'diff -w a.txt b.txt',
      '# 忽略所有空白差异',
      'diff -i a.txt b.txt',
      '# 忽略大小写',
      'diff -r -x ".git" proj1 proj2',
      '# 比较两个项目目录并排除 .git',
      'git diff HEAD~1',
      '# 版本库内的差异对比用 git diff'
    ].join('\n'),
    'tac': [
      'tac file.txt',
      '# 从最后一行往前输出',
      'tac app.log | head -n 20',
      '# 快速看最新 20 行（等同 tail -n 20）',
      'tac access.log | less',
      '# 从最新开始往回翻查日志',
      'tac file.txt | nl',
      '# 逆序后再编号，便于引用',
      'tac -s "," list.csv | head',
      '# 以逗号为记录分隔符逆序（GNU）',
      'tail -r file.txt',
      '# BSD/macOS 上的等价写法'
    ].join('\n'),
    'tr': [
      'tr "a-z" "A-Z" < file.txt',
      '# 全部转大写',
      'cat file.txt | tr "A-Z" "a-z"',
      '# 全部转小写',
      'tr -d "\\r" < win.txt > unix.txt',
      '# 去掉 Windows 换行里的回车符',
      'tr -s " " < messy.txt',
      '# 把连续空格压成一个',
      'tr -s "\\n" < file.txt',
      '# 删除多余空行',
      'tr -cd "0-9" < data.txt',
      '# 只保留数字（删除其余所有字符）',
      'tr "," "\\n" < data.csv',
      '# 把逗号换成换行，一行一字段',
      'echo "abc" | tr "abc" "xyz"',
      '# 逐字符映射：x y z',
      'tr -d "[:punct:]" < text.txt',
      '# 删除所有标点',
      'sed "s/foo/bar/g" file',
      '# 要替换整串（而不是单字符）请用 sed'
    ].join('\n'),
    'column': [
      'mount | column -t',
      '# 自动对齐成表格（最常用）',
      'cat /etc/passwd | column -t -s:',
      '# 以冒号分隔并按列对齐',
      'ls -l | column -t',
      '# 让 ls 输出更整齐',
      'cut -d: -f1,3 /etc/passwd | column -t -s:',
      '# 取两列后对齐展示',
      'column -t -o "|" data.txt',
      '# 列之间用 | 分隔',
      'column -t -s, data.csv',
      '# 简单的 CSV 对齐查看',
      'ps aux | column -t | head -n 20',
      '# 进程列表对齐，便于扫读'
    ].join('\n'),
    'sort': [
      'sort names.txt',
      '# 按字典序升序',
      'sort -n sizes.txt',
      '# 按数值排序（避免 10 排在 9 前面）',
      'sort -h file_sizes.txt',
      '# 按 1K/1M/1G 这类人类可读单位排序',
      'sort -r file.txt',
      '# 反序',
      'sort -u file.txt',
      '# 排序并去重',
      'sort -t: -k3 -n /etc/passwd',
      '# 以冒号分隔、按第 3 列（UID）数值排序',
      'sort -k2,2 -k1,1 file.txt',
      '# 先按第 2 列，再按第 1 列',
      'sort -V versions.txt',
      '# 按版本号排序（1.9 < 1.10）',
      'sort file.txt -o file.txt',
      '# 原地排序（比 > 重定向安全）',
      'du -sh /* 2>/dev/null | sort -h | tail -n 5',
      '# 找出占用最大的 5 个目录',
      'sort -c file.txt && echo "已有序"',
      '# 检查是否已排序（脚本用退出码）',
      'sort -R file.txt | head',
      '# 随机抽取几行'
    ].join('\n'),
    'uniq': [
      'sort file.txt | uniq',
      '# 去掉重复行（必须先排序）',
      'sort file.txt | uniq -c',
      '# 统计每行出现次数',
      'sort file.txt | uniq -c | sort -rn | head',
      '# 出现频率最高的前几行（日志分析必备）',
      'sort file.txt | uniq -d',
      '# 只显示重复出现的行',
      'sort file.txt | uniq -u',
      '# 只显示仅出现一次的行',
      'uniq -i names.txt',
      '# 忽略大小写去重（相邻行）',
      'uniq -f 1 access.log',
      '# 跳过第 1 个字段再比较',
      'awk "{print $1}" access.log | sort | uniq -c | sort -rn | head',
      '# 统计访问量最高的 IP',
      'uniq file.txt',
      '# 不排序直接用，只能去掉相邻重复（容易误判）'
    ].join('\n'),
    'cut': [
      'cut -d: -f1 /etc/passwd',
      '# 取冒号分隔的第 1 列（用户名）',
      'cut -d: -f1,3 /etc/passwd',
      '# 取第 1 与第 3 列',
      'cut -d: -f3- /etc/passwd',
      '# 从第 3 列到最后一列',
      'cut -c1-10 file.txt',
      '# 取每行前 10 个字符',
      'cut -c5- file.txt',
      '# 从第 5 个字符到行尾',
      'cut -d, -f2 --output-delimiter=" " data.csv',
      '# 取第 2 列并把分隔符换成空格',
      'cut -d, -f2 --complement data.csv',
      '# 取补集：除第 2 列以外的所有列',
      'ps aux | cut -c1-100',
      '# 截断过长的命令行输出',
      'awk "{print $1, $9}" access.log',
      '# 多空格分隔（非固定分隔符）请用 awk'
    ].join('\n'),
    'awk': [
      'awk "{print $1}" file.txt',
      '# 打印第 1 列',
      'awk -F: "{print $1, $3}" /etc/passwd',
      '# 指定冒号分隔，输出第 1、3 列',
      'awk "/error/ {print}" app.log',
      '# 只打印含 error 的行',
      'awk "/error/ {n++} END {print n}" app.log',
      '# 统计含 error 的行数',
      'awk "END {print NR}" file.txt',
      '# 统计总行数',
      'awk "$3 > 100 {print $1, $3}" data.txt',
      '# 按条件筛选（第 3 列大于 100）',
      'awk -F: "$3 >= 1000 {print $1}" /etc/passwd',
      '# 列出所有普通用户（UID>=1000）',
      'awk "{sum += $2} END {print sum}" nums.txt',
      '# 对第 2 列求和',
      'awk "{printf \\"%-10s %s\\n\\", $1, $2}" file.txt',
      '# 格式化输出成表格',
      'awk "NR>1 {print $1}" data.csv',
      '# 跳过表头行',
      'awk -v n=5 "NR<=n" file.txt',
      '# 用 -v 传变量：只打印前 5 行',
      'awk "{print length($0)}" file.txt | sort -n | tail -n 1',
      '# 找最长行的长度',
      'awk -F, "{a[$1]+=$2} END {for (k in a) print k, a[k]}" data.csv',
      '# 按第 1 列分组汇总第 2 列（简易聚合）'
    ].join('\n'),
    'sed': [
      'sed "s/foo/bar/g" file.txt',
      '# 全局替换并输出到终端（不改文件）',
      'sed -i "s/foo/bar/g" file.txt',
      '# 原地修改文件（建议先备份）',
      'sed -i.bak "s/old/new/g" app.conf',
      '# 原地修改并保留 .bak 备份（推荐）',
      'sed -n "1,10p" file.txt',
      '# 只打印第 1-10 行',
      'sed -n "10,20p" app.log',
      '# 查看指定行区间',
      'sed -n "/ERROR/p" app.log',
      '# 只打印匹配行',
      'sed "/^#/d" nginx.conf',
      '# 删除注释行',
      'sed "/^$/d" file.txt',
      '# 删除空行',
      'sed "s/^/  /" file.txt',
      '# 每行前面加两个空格',
      'sed "s/[[:space:]]*$//" file.txt',
      '# 删除行尾空白（清理配置文件）',
      'sed -e "s/a/b/" -e "s/c/d/" file.txt',
      '# 串联多条替换',
      'sed "2d" file.txt',
      '# 删除第 2 行',
      'sed "s/old/new/2" file.txt',
      '# 只替换每行的第 2 处匹配'
    ].join('\n'),
    'xargs': [
      'find . -name "*.log" | xargs grep -l "error"',
      '# 在找到的文件里搜索 error',
      'find . -name "*.tmp" -print0 | xargs -0 rm -f',
      '# 安全删除（文件名含空格时必需 -0）',
      'cat urls.txt | xargs -n 1 curl -O',
      '# 每次传 1 个参数，逐个下载',
      'echo "a b c" | xargs -n 1 echo',
      '# 按空白拆分后逐个处理',
      'ls *.png | xargs -I {} cp {} /backup/',
      '# 用 {} 占位，一一对应复制',
      'find . -name "*.jpg" -print0 | xargs -0 -P 4 -n 1 convert',
      '# 4 个并行任务批量转换',
      'printf "%s\\n" a b c | xargs -I{} echo "item: {}"',
      '# 每次替换占位符',
      'find . -type f | xargs -t wc -l',
      '# -t 先打印实际执行的命令，便于确认',
      'echo rm -rf /tmp/junk | xargs -p sh -c',
      '# -p 执行前询问（危险操作加保险）',
      'find . -name "*.log" -print0 | xargs -0 -r grep -l timeout',
      '# -r 输入为空时不执行，避免空跑'
    ].join('\n'),
    'realpath': [
      'realpath ./src/../config',
      '# 输出规范化的绝对路径',
      'realpath symlink',
      '# 解析符号链接指向的真实路径',
      'realpath -e missing/path',
      '# 路径不存在时报错（脚本校验用）',
      'realpath -m not/exist/yet',
      '# 允许不存在，仅做逻辑规范化',
      'realpath --relative-to=/var/www /var/www/html/a.txt',
      '# 输出相对于某目录的路径',
      'readlink -f symlink',
      '# 老系统上常用 readlink -f 替代'
    ].join('\n'),
    'basename / dirname': [
      'basename /etc/nginx/nginx.conf',
      '# 输出 nginx.conf',
      'basename /var/log/app.log .log',
      '# 去掉后缀，输出 app',
      'basename -a /a/b.txt /c/d.txt',
      '# 一次处理多个路径',
      'dirname /etc/nginx/nginx.conf',
      '# 输出 /etc/nginx',
      'dirname relative/path/file.txt',
      '# 输出 relative/path',
      'cd "$(dirname "$0")"',
      '# 脚本里切到自身所在目录（经典写法）',
      'f=/data/2024/report.csv; echo "$(basename "$f")"',
      '# 从变量中取文件名'
    ].join('\n'),
    'readlink': [
      'readlink /usr/bin/python3',
      '# 查看链接指向的一级目标',
      'readlink -f /usr/bin/python3',
      '# 递归解析到最终真实路径（最常用）',
      'readlink -e config.yml',
      '# 解析并校验目标存在',
      'readlink -m ./new/link',
      '# 允许目标不存在',
      'ls -l /usr/bin/python3',
      '# 需要看链接与其目标时，ls -l 更直观',
      'find / -xtype l 2>/dev/null',
      '# 找出所有失效（断链）的符号链接'
    ].join('\n'),
    'md5sum / sha256sum': [
      'sha256sum file.iso',
      '# 计算 SHA-256 校验和',
      'md5sum file.iso',
      '# 计算 MD5（仅用于兼容或非安全场景）',
      'sha256sum f1 f2 > SHA256SUMS',
      '# 生成校验清单',
      'sha256sum -c SHA256SUMS',
      '# 按清单逐个校验',
      'sha256sum -c --quiet SHA256SUMS',
      '# 只输出校验失败项',
      'sha256sum -c --status SHA256SUMS && echo OK',
      '# 只用退出码判断（脚本友好）',
      'curl -sL url | sha256sum',
      '# 校验下载内容的完整性，不落盘',
      'find . -type f -exec sha256sum {} + > all.sha256',
      '# 批量生成目录内所有文件的校验和'
    ].join('\n'),
    'tree': [
      'tree',
      '# 树状显示当前目录',
      'tree -L 2',
      '# 只显示两层（项目结构速览）',
      'tree -d',
      '# 只看目录，不显示文件',
      'tree -a',
      '# 包含隐藏文件',
      'tree -I "node_modules|.git|dist"',
      '# 排除常见大目录（输出清爽）',
      'tree -P "*.md" --prune',
      '# 只显示匹配文件，并修剪空目录',
      'tree -h --du',
      '# 显示大小并对目录累计占用',
      'tree -J > tree.json',
      '# 输出 JSON，便于程序处理',
      'tree -L 1 -C',
      '# 一层彩色概览'
    ].join('\n'),
    'cal': [
      'cal',
      '# 显示当月日历',
      'cal 2025',
      '# 显示整年',
      'cal 12 2025',
      '# 显示 2025 年 12 月',
      'cal -3',
      '# 上月、本月、下月三个月同屏',
      'cal -j',
      '# 显示儒略日（一年中的第几天）',
      'cal -m',
      '# 以周一为一周起始',
      'ncal -M',
      '# 另一种排版（星期在左侧）',
      'date -d "+1 month" +%B',
      '# 需要程序化处理日期时用 date'
    ].join('\n'),
    'alias / unalias': [
      'alias ll="ls -alF"',
      '# 定义常用别名',
      'alias',
      '# 列出所有已定义别名',
      'alias grep',
      '# 查看某个别名的定义',
      'unalias ll',
      '# 删除指定别名',
      'unalias -a',
      '# 删除全部别名',
      'alias ll="ls -alF" >> ~/.bashrc',
      '# 持久化（新开终端也生效）',
      'type ll',
      '# 确认该命令现在指向别名而非真实程序',
      '\\ls',
      '# 加反斜杠临时绕过别名，执行真实命令',
      'command ls',
      '# 同样可绕过别名与函数'
    ].join('\n'),
    'export': [
      'export JAVA_HOME=/usr/lib/jvm/java-17',
      '# 设置并导出变量',
      'export PATH="$PATH:/opt/bin"',
      '# 追加 PATH（注意用 $PATH 保留原值）',
      'export -p',
      '# 列出所有已导出的变量',
      'export -n SECRET',
      '# 取消导出（变量仍在，但不传给子进程）',
      'export EDITOR=vim',
      '# 让 git、crontab 等工具用指定编辑器',
      'export LANG=C.UTF-8',
      '# 临时统一字符集，排查中文乱码',
      'env | grep JAVA_HOME',
      '# 验证是否成功导出',
      'echo "export PATH=$PATH:/opt/bin" >> ~/.bashrc',
      '# 持久化（注意：$PATH 在写入时已展开）'
    ].join('\n'),
    'env / printenv': [
      'env',
      '# 列出所有环境变量',
      'printenv',
      '# 同上（更简洁，只读）',
      'printenv HOME',
      '# 只取某个变量的值',
      'env | sort',
      '# 排序后浏览，便于查找',
      'env LANG=C sort file.txt',
      '# 临时改变量执行命令，不影响当前 shell',
      'env -i /bin/bash --noprofile --norc',
      '# 干净环境启动 shell（排查环境变量干扰）',
      'env -u http_proxy curl https://example.com',
      '# 临时去掉代理变量',
      'sudo env PATH="$PATH" command',
      '# 让 sudo 使用当前 PATH'
    ].join('\n'),
    'pgrep / pkill': [
      'pgrep nginx',
      '# 按进程名查找 PID',
      'pgrep -fl nginx',
      '# 同时显示 PID 与进程名',
      'pgrep -af "python worker"',
      '# 匹配完整命令行，避免同名误判',
      'pgrep -u www-data',
      '# 只看某用户的进程',
      'pgrep -c nginx',
      '# 只输出匹配数量',
      'pkill -TERM nginx',
      '# 按名称优雅结束进程',
      'pkill -9 -f "python slow_task.py"',
      '# 按完整命令行强制结束',
      'pgrep -f worker && pkill -f worker',
      '# 先确认再杀（推荐的保险写法）',
      'pkill -u alice -x node',
      '# 只结束 alice 的、名称完全等于 node 的进程',
      'pkill -HUP nginx',
      '# 发送 HUP 让服务重载配置'
    ].join('\n'),
    'lsof': [
      'lsof /var/log/app.log',
      '# 谁打开了这个文件',
      'sudo lsof -i :8080',
      '# 谁占用了 8080 端口',
      'sudo lsof -i -sTCP:LISTEN',
      '# 列出所有正在监听的 TCP 端口',
      'sudo lsof -p 1234',
      '# 查看某进程打开的所有文件与套接字',
      'sudo lsof -u alice',
      '# 查看某用户打开的文件',
      'lsof +D /mnt/data',
      '# 递归查目录下被打开的文件（卸载报 busy 时用）',
      'lsof -t /var/log/app.log | xargs -r kill',
      '# 取出占用进程并结束',
      'lsof -c nginx',
      '# 按进程名筛选',
      'find /proc/*/fd -lname "/var/log/app.log" 2>/dev/null',
      '# 没有 lsof 时的替代办法',
      'sudo lsof | wc -l',
      '# 统计当前打开的文件句柄总数（判断是否触顶）'
    ].join('\n'),
    'dmesg': [
      'dmesg | tail -n 50',
      '# 查看最近的内核消息',
      'dmesg -T | tail -n 50',
      '# 时间戳转为可读日期',
      'dmesg -T | grep -i -E "error|fail|oom"',
      '# 过滤硬件/驱动/OOM 相关报错',
      'dmesg -w',
      '# 实时跟踪新的内核消息（插拔设备时观察）',
      'dmesg -l err',
      '# 只看错误级别',
      'dmesg | grep -i usb',
      '# 排查 U 盘/设备识别问题',
      'dmesg -T --since "10 min ago"',
      '# 看最近 10 分钟（较新实现）',
      'journalctl -k -n 100 --no-pager',
      '# systemd 系统上更持久的等价方式'
    ].join('\n'),
    'timedatectl': [
      'timedatectl',
      '# 查看时间、时区与 NTP 同步状态',
      'timedatectl list-timezones | grep Asia',
      '# 查找可用时区',
      'sudo timedatectl set-timezone Asia/Shanghai',
      '# 设置时区（最常用）',
      'sudo timedatectl set-ntp true',
      '# 开启网络时间同步',
      'sudo timedatectl set-ntp false',
      '# 关闭同步（之后才能手动改时间）',
      'sudo timedatectl set-time "2024-01-01 12:00:00"',
      '# 手动设置系统时间',
      'sudo timedatectl set-local-rtc 0',
      '# 硬件时钟使用 UTC（推荐，避免双系统时间错乱）',
      'timedatectl timesync-status',
      '# 查看同步源、偏差与轮询间隔',
      'date -Is',
      '# 快速确认当前时间与时区'
    ].join('\n'),
    'lsblk': [
      'lsblk',
      '# 树状列出所有块设备',
      'lsblk -f',
      '# 显示文件系统、UUID 与挂载点（挂载前必看）',
      'lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT',
      '# 自定义列，信息更聚焦',
      'lsblk -p',
      '# 显示完整的 /dev 路径',
      'lsblk -d',
      '# 只看整块磁盘，不含分区',
      'lsblk -J | jq .',
      '# JSON 输出给程序解析',
      'lsblk -b',
      '# 以字节显示大小（精确计算）',
      'sudo blkid',
      '# 需要 UUID/LABEL 写 fstab 时用 blkid'
    ].join('\n'),
    'lscpu': [
      'lscpu',
      '# CPU 型号、核心数、线程、缓存等概览',
      'lscpu | grep -E "Model name|^CPU\\(s\\)|Thread|Socket"',
      '# 只取关键几行',
      'lscpu -e',
      '# 每个逻辑 CPU 一行，看拓扑与频率',
      'lscpu -J | jq .',
      '# JSON 输出便于程序处理',
      'nproc',
      '# 快速获取可并行核心数（脚本常用）',
      'cat /proc/cpuinfo | grep "model name" | head -n 1',
      '# 取型号字符串',
      'lscpu | grep -i virtualization',
      '# 判断是否为虚拟机以及虚拟化类型'
    ].join('\n'),
    'history': [
      'history',
      '# 列出本次会话的命令历史',
      'history 20',
      '# 只看最近 20 条',
      'history | grep ssh',
      '# 在历史中搜索',
      'Ctrl+R',
      '# 反向增量搜索（输入关键字即可命中历史）',
      '!!',
      '# 再执行上一条命令',
      'sudo !!',
      '# 给上一条命令补上 sudo',
      '!123',
      '# 执行历史中编号 123 的命令',
      '!ssh',
      '# 执行最近一条以 ssh 开头的命令',
      '!$',
      '# 复用上一条命令的最后一个参数',
      'history -c',
      '# 清空当前会话历史列表',
      'history -w',
      '# 立即把历史写入文件',
      'echo " 敏感命令"',
      '# 命令前加空格可避免记录（需 HISTCONTROL=ignorespace）'
    ].join('\n'),
    'time': [
      'time ls -R /usr',
      '# 统计命令耗时（real/user/sys）',
      'time sleep 2',
      '# 验证等待型命令的 real 远大于 CPU 时间',
      '{ time make -j4; } 2>&1 | tee build.log',
      '# 把耗时统计一并写进日志',
      '/usr/bin/time -v ./app',
      '# 输出最大内存、缺页、上下文切换等详细统计',
      '/usr/bin/time -f "耗时 %e 秒，峰值内存 %M KB" ./app',
      '# 自定义输出格式',
      '/usr/bin/time -o timing.txt ./batch.sh',
      '# 统计写入文件，不干扰标准输出',
      'TIMEFORMAT="%R 秒"; time ./script.sh',
      '# 自定义 bash 内建 time 的格式'
    ].join('\n'),
    'timeout': [
      'timeout 10 sleep 30',
      '# 10 秒后终止，退出码 124',
      'timeout 5s curl -s https://example.com',
      '# 给网络请求加超时上限',
      'timeout 30 ./long_task.sh || echo "超时或失败"',
      '# 用退出码做失败分支',
      'timeout -s KILL 5 stubborn_proc',
      '# 直接发 SIGKILL（进程忽略 TERM 时）',
      'timeout -k 5 10 slow.sh',
      '# 先 TERM，10 秒后若仍在则再等 5 秒发 KILL',
      'timeout --preserve-status 10 cmd',
      '# 透出命令自身的退出码，而不是超时码',
      'timeout 600 rsync -av src/ dst/',
      '# 给可能卡住的同步加护栏（定时任务里很实用）',
      'curl -m 10 https://example.com',
      '# 只针对网络请求限时，用 curl 自带的 -m 更精确'
    ].join('\n'),
    'nice / renice': [
      'nice -n 10 tar -czf backup.tar.gz /data',
      '# 以较低优先级跑备份，少抢业务 CPU',
      'nice -n 19 ffmpeg -i in.mp4 out.mp4',
      '# 最低优先级跑转码',
      'sudo nice -n -5 ./critical.sh',
      '# 提高优先级（需 root）',
      'renice 10 -p 1234',
      '# 调低运行中进程的优先级',
      'sudo renice -5 -p 1234',
      '# 提高优先级',
      'renice 15 -u alice',
      '# 调整某用户所有进程',
      'ps -o pid,ni,cmd -p 1234',
      '# 确认调整结果（NI 列）',
      'ionice -c3 -p 1234',
      '# 磁盘 IO 也抢得厉害时，配合 ionice 降级'
    ].join('\n'),
    'shutdown / reboot / poweroff': [
      'sudo shutdown -h now',
      '# 立即关机',
      'sudo shutdown -h +10',
      '# 10 分钟后关机（给用户缓冲时间）',
      'sudo shutdown -r now',
      '# 立即重启',
      'sudo shutdown -r 02:00',
      '# 凌晨 2 点重启（指定时刻）',
      'sudo shutdown -c',
      '# 取消已计划的关机/重启',
      'sudo shutdown -k +5 "系统将维护"',
      '# 只广播警告不关机（演练/通知）',
      'sudo reboot',
      '# 立即重启',
      'sudo poweroff',
      '# 立即关机并断电',
      'sudo systemctl reboot',
      '# systemd 系统上的等价命令',
      'who',
      '# 关机前确认还有谁在线（避免误伤他人）'
    ].join('\n'),
    'traceroute / tracepath': [
      'traceroute example.com',
      '# 逐跳查看路径与延迟',
      'traceroute -n 8.8.8.8',
      '# 不解析域名，输出更快',
      'traceroute -m 15 -q 1 example.com',
      '# 最多 15 跳、每跳只探测 1 次',
      'sudo traceroute -I example.com',
      '# 用 ICMP 探测（穿过某些防火墙）',
      'sudo traceroute -T -p 443 example.com',
      '# 用 TCP 443 探测（被测端只放行 HTTPS 时）',
      'tracepath example.com',
      '# 无需 root，同时显示路径 MTU',
      'mtr -rw example.com',
      '# 需要连续观测质量时用 mtr 更合适',
      '# 判读：某跳出现 * 不一定是断链，可能只是不回应探测'
    ].join('\n'),
    'crontab': [
      'crontab -l',
      '# 查看当前用户的定时任务',
      'crontab -e',
      '# 编辑定时任务（首次会选编辑器）',
      'crontab -l > crontab.bak',
      '# 改动前先备份（强烈建议）',
      '0 2 * * * /opt/backup.sh >> /var/log/backup.log 2>&1',
      '# 每天 2:00 执行并记录日志（重定向不能少）',
      '*/5 * * * * /usr/bin/check.sh',
      '# 每 5 分钟执行一次',
      '30 3 * * 0 /opt/weekly.sh',
      '# 每周日 3:30 执行',
      '@reboot /opt/start.sh',
      '# 开机后执行一次',
      '0 1 * * * cd /data && /opt/job.sh',
      '# 需要特定工作目录时先 cd（cron 不继承你的环境）',
      'crontab crontab.bak',
      '# 从备份整体恢复任务',
      'sudo crontab -u www-data -l',
      '# 查看其他用户的任务',
      'grep CRON /var/log/syslog | tail',
      '# 确认任务是否真的被触发'
    ].join('\n'),
    'man / --help / info': [
      'man ls',
      '# 查看 ls 手册（q 退出，/ 搜索）',
      'man 5 crontab',
      '# 看配置文件格式（第 5 章）',
      'man -k "copy files"',
      '# 按关键字搜索该用哪个命令',
      'man -f ls',
      '# 一句话说明（whatis）',
      'ls --help',
      '# 大多数 GNU 命令的简要用法，比 man 快',
      'help cd',
      '# bash 内建命令的帮助（man 里查不到）',
      'info coreutils',
      '# GNU 软件的长文档，节点式导航',
      'man bash | grep -A 5 "HISTCONTROL"',
      '# 在手册里精确找某段说明',
      'apropos password',
      '# 不知道命令名时，用描述反查'
    ].join('\n'),
    'nano': [
      'nano notes.txt',
      '# 打开或新建文件',
      'nano -l app.conf',
      '# 显示行号（改配置看行号方便）',
      'nano -w long.conf',
      '# 不自动折行（避免改坏长配置行）',
      'nano -v /etc/nginx/nginx.conf',
      '# 只读查看，防止误改',
      'nano -B backup.txt',
      '# 保存时自动生成备份',
      'sudo nano /etc/hosts',
      '# 改系统文件（需要 root）',
      '# 编辑中：Ctrl+O 保存、Ctrl+X 退出',
      '# 编辑中：Ctrl+W 搜索、Ctrl+\\ 替换',
      '# 编辑中：Ctrl+K 剪切行、Ctrl+U 粘贴',
      'nano +25 app.log',
      '# 打开并定位到第 25 行'
    ].join('\n'),
    'watch': [
      'watch -n 1 date',
      '# 每秒刷新时间',
      'watch -n 2 "df -h"',
      '# 每 2 秒看一次磁盘占用',
      'watch -d "ss -tuln"',
      '# 高亮变化，观察端口变动',
      'watch -n 5 "free -h"',
      '# 观察内存变化',
      'watch -n 1 "ps aux --sort=-%cpu | head"',
      '# 实时看 CPU 占用最高的进程',
      'watch -t -n 1 "date +%T"',
      '# 不显示标题栏，只留内容',
      'watch -g "ls /tmp/done.flag"',
      '# 一旦出现该文件就退出（等待任务完成）',
      'watch -n 3 "kubectl get pods"',
      '# 滚动观察 Pod 状态'
    ].join('\n'),
    'tmux': [
      'tmux new -s work',
      '# 新建命名会话（推荐）',
      'tmux ls',
      '# 列出所有会话',
      'tmux attach -t work',
      '# 重新接入会话',
      'tmux new -s work -d',
      '# 后台创建会话（脚本里常用）',
      'tmux kill-session -t work',
      '# 结束指定会话',
      'tmux new-session -d -s job "bash run.sh"',
      '# 后台跑长任务，之后 attach 查看输出',
      'tmux send-keys -t work "ls -l" Enter',
      '# 向会话发送命令（自动化）',
      '# C-b d 分离会话；C-b c 新建窗口；C-b % 垂直分屏',
      '# C-b " 水平分屏；C-b 方向键 切窗格；C-b [ 回看历史',
      'echo "set -g mouse on" >> ~/.tmux.conf',
      '# 开启鼠标滚动与点击切换'
    ].join('\n'),
    'screen': [
      'screen -S work',
      '# 新建命名会话',
      'screen -ls',
      '# 列出会话（看 Attached/Detached）',
      'screen -r work',
      '# 恢复会话',
      'screen -d -r work',
      '# 从其他终端抢回会话',
      'screen -x work',
      '# 多人同时接入同一会话（协作排查）',
      'screen -S work -X quit',
      '# 结束指定会话',
      'screen -dmS job bash run.sh',
      '# 后台启动会话跑任务',
      '# C-a d 分离；C-a c 新建窗口；C-a n/p 切换窗口',
      '# C-a [ 进入回滚模式查看历史输出',
      'screen -L -S work',
      '# 开启屏幕日志（记录全部输出到 screenlog.0）'
    ].join('\n'),
    'getent': [
      'getent passwd alice',
      '# 查询用户记录（含 UID、家目录、shell）',
      'getent passwd | wc -l',
      '# 统计系统可见的用户数量',
      'getent group sudo',
      '# 查看组及其成员',
      'getent hosts example.com',
      '# 按系统解析顺序解析主机名',
      'getent ahosts example.com',
      '# 拿到全部解析地址（含 IPv4/IPv6）',
      'getent services 443',
      '# 按端口查服务名',
      'getent shadow alice',
      '# 查询影子密码条目（需 root）',
      'getent passwd "$USER"',
      '# 脚本里安全地取当前用户信息（兼容 LDAP）'
    ].join('\n'),
    'who / w': [
      'who',
      '# 列出当前登录的用户与终端',
      'who -b',
      '# 系统上次启动时间',
      'who -q',
      '# 只输出用户列表与人数',
      'who -u',
      '# 显示空闲时间与相关进程 PID',
      'who am i',
      '# 只显示自己这条登录会话',
      'w',
      '# 登录用户 + 正在执行的命令 + 系统负载',
      'w -h',
      '# 不显示表头',
      'w -s',
      '# 精简输出',
      'w alice',
      '# 只看指定用户',
      'whoami',
      '# 只取当前用户名（脚本里更常用）'
    ].join('\n'),
    'last': [
      'last',
      '# 最近的登录、登出与重启记录',
      'last -n 10',
      '# 只看最近 10 条',
      'last alice',
      '# 某用户的登录历史',
      'last -x',
      '# 同时显示关机与运行级别变更',
      'last -i',
      '# 以 IP 而不是主机名显示来源',
      'last reboot',
      '# 查看系统重启历史（排查意外重启）',
      'sudo lastb',
      '# 查看失败登录尝试（安全检查）',
      'lastlog',
      '# 每个用户最近一次登录时间',
      'last -F | head',
      '# 带完整时间戳输出'
    ].join('\n'),
    'type / command': [
      'type ls',
      '# 判断 ls 是别名、函数、内建还是外部程序',
      'type -a python3',
      '# 列出所有同名项（排查版本冲突）',
      'type -t ll',
      '# 只输出类型关键字',
      'type -p node',
      '# 只输出 PATH 中的文件路径',
      'type -P ls',
      '# 强制只在 PATH 中找，忽略别名',
      'command -v docker',
      '# 脚本里判断命令是否存在（最常用）',
      'command -v jq >/dev/null || sudo apt install -y jq',
      '# 缺失则自动安装',
      'command ls',
      '# 跳过别名/函数，直接执行真实命令',
      'command -V ll',
      '# 输出更详细的说明'
    ].join('\n'),
    // __EX_END__
  };

  /* 把扩展文件的选项与示例并入 OPTS / EX */
  Object.keys(EXT.opts || {}).forEach(function (k) {
    OPTS[k] = EXT.opts[k];
  });
  Object.keys(EXT.ex || {}).forEach(function (k) {
    EX[k] = EXT.ex[k];
  });

  /* 分类去重后再生成筛选栏 */
  (function () {
    var added = [];
    (EXT.items || []).forEach(function (it) {
      if (it && it.cat && CATS.indexOf(it.cat) < 0 && added.indexOf(it.cat) < 0) added.push(it.cat);
    });
    added.forEach(function (c) { CATS.push(c); });
  })();

  function normalize(text) {
    return String(text || '').toLowerCase();
  }

  function matchItem(item, query, cat) {
    if (cat && cat !== '全部' && item.cat !== cat) return false;
    if (!query) return true;

    var q = normalize(query);
    var hay = normalize(
      item.cmd + ' ' + item.title + ' ' + item.cat + ' ' + item.desc + ' ' +
      (item.usage || '') + ' ' + (item.example || '') + ' ' +
      (OPTS[item.cmd] || '') + ' ' + (EX[item.cmd] || '') + ' ' + (item.tags || []).join(' ')
    );
    return hay.indexOf(q) >= 0;
  }

  function build() {
    var state = {
      query: '',
      cat: '全部',
      open: Object.create(null)
    };

    var root = ui.el('section', 't-page');
    root.appendChild(ui.head({
      icon: 'i-terminal',
      title: 'Linux 命令速查',
      desc: '常用 Linux Shell 命令参考：支持按关键词搜索，查看命令含义、用法与示例。',
      search: true
    }));

    var toolbar = ui.el('div', 't-toolbar');
    var options = ui.el('div', 't-options');

    var searchWrap = ui.el('div', 'cmdref-search');
    var searchIcon = ui.icon('i-search', 'cmdref-search-icon');
    var searchInput = ui.el('input', 't-input cmdref-search-input');
    searchInput.type = 'search';
    searchInput.placeholder = '搜索命令、用途或关键词，如 ls / 权限 / 端口…';
    searchInput.setAttribute('aria-label', '搜索 Linux 命令');
    searchInput.autocomplete = 'off';
    searchInput.spellcheck = false;
    var searchKbd = ui.el('kbd', 'cmdref-search-kbd', 'Ctrl F');
    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(searchKbd);
    options.appendChild(searchWrap);
    options.classList.add('cmdref-options');
    toolbar.appendChild(options);

    var actions = ui.el('div', 't-actions');
    var countBadge = ui.el('span', 'badge', COMMANDS.length + ' 条');
    var clearBtn = ui.miniButton('清空', {
      icon: 'i-trash',
      danger: true,
      title: '清空搜索与筛选',
      onClick: function () {
        state.query = '';
        state.cat = '全部';
        searchInput.value = '';
        syncCats();
        resetCmdBodyScroll();
        render();
        searchInput.focus();
      }
    });
    actions.appendChild(countBadge);
    actions.appendChild(clearBtn);
    toolbar.appendChild(actions);
    var linuxNote=ui.el('div','t-note'); linuxNote.appendChild(ui.icon('i-lock')); linuxNote.appendChild(ui.el('span','','命令速查内容在本地展示，仅供参考；执行前请确认系统环境。')); root.appendChild(linuxNote);
    root.appendChild(toolbar);

    var catBar = ui.el('div', 'cmdref-cats');
    catBar.setAttribute('role', 'group');
    catBar.setAttribute('aria-label', '命令分类');
    var catButtons = [];

    CATS.forEach(function (cat) {
      var btn = ui.el('button', 'cmdref-cat' + (cat === '全部' ? ' is-active' : ''), cat);
      btn.type = 'button';
      btn.setAttribute('data-cat', cat);
      btn.setAttribute('aria-pressed', cat === '全部' ? 'true' : 'false');
      btn.addEventListener('click', function () {
        state.cat = cat;
        syncCats();
        resetCmdBodyScroll();
        render();
      });
      catButtons.push(btn);
      catBar.appendChild(btn);
    });
    root.appendChild(catBar);

    function syncCats() {
      catButtons.forEach(function (btn) {
        var on = btn.getAttribute('data-cat') === state.cat;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function resetCmdBodyScroll() {
      if (body) { body.scrollTop = 0; }
    }

    var body = ui.el('div', 't-scroll cmdref-body');
    var list = ui.el('div', 'cmdref-list');
    body.appendChild(list);
    root.appendChild(body);

    function render() {
      var items = [];
      COMMANDS.forEach(function (item) {
        if (matchItem(item, state.query, state.cat)) items.push(item);
      });

      list.textContent = '';
      countBadge.textContent = items.length + ' / ' + COMMANDS.length + ' 条';

      if (!items.length) {
        var empty = ui.el('div', 't-empty cmdref-empty');
        empty.appendChild(ui.icon('i-search'));
        empty.appendChild(ui.el('span', '', '没有匹配的命令，试试其他关键词'));
        list.appendChild(empty);
        return;
      }

      items.forEach(function (item, index) {
        list.appendChild(buildCard(item, index));
      });
    }

    function buildCard(item, index) {
      var card = ui.el('article', 'cmdref-card');
      card.setAttribute('data-cmd', item.cmd);

      var isOpen = !!state.open[item.cmd];
      if (isOpen) card.classList.add('is-open');

      var headBtn = ui.el('button', 'cmdref-card-head');
      headBtn.type = 'button';
      headBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      var left = ui.el('div', 'cmdref-card-main');
      var cmd = ui.el('code', 'cmdref-cmd', item.cmd);
      cmd.title = '点击复制命令';
      cmd.setAttribute('role', 'button');
      cmd.tabIndex = 0;
      var copyCmd = function (e) {
        if (e) e.stopPropagation();
        ui.copyText(item.cmd).then(function (ok) {
          ui.toast(ok ? '命令已复制' : '复制失败');
          if (ok) {
            cmd.classList.add('is-copied');
            setTimeout(function(){ cmd.classList.remove('is-copied'); }, 1200);
          }
        });
      };
      cmd.addEventListener('click', copyCmd);
      cmd.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyCmd(e); }
      });
      var meta = ui.el('span', 'cmdref-meta');
      meta.appendChild(ui.el('span', 'cmdref-cat-tag', item.cat));
      meta.appendChild(ui.el('span', 'cmdref-title', item.title));
      left.appendChild(cmd);
      left.appendChild(meta);
      headBtn.appendChild(left);

      var actions = ui.el('span', 'cmdref-card-actions');
      var expandBtn = ui.el('button', 'cmdref-expand-btn');
      expandBtn.type = 'button';
      expandBtn.title = '全屏查看该命令';
      expandBtn.setAttribute('aria-label', '全屏查看该命令');
      expandBtn.appendChild(ui.icon('i-maximize'));
      var fsPlaceholder = null;
      function setFsRect(rect) {
        card.style.setProperty('--cmdref-fs-top', rect.top + 'px');
        card.style.setProperty('--cmdref-fs-left', rect.left + 'px');
        card.style.setProperty('--cmdref-fs-width', rect.width + 'px');
        card.style.setProperty('--cmdref-fs-height', rect.height + 'px');
        card.style.setProperty('--cmdref-fs-right', (rect.left + rect.width) + 'px');
        card.style.setProperty('--cmdref-fs-bottom', (rect.top + rect.height) + 'px');
      }
      function restoreFromFullscreen() {
        if (fsPlaceholder && fsPlaceholder.parentNode) {
          fsPlaceholder.parentNode.insertBefore(card, fsPlaceholder);
          fsPlaceholder.parentNode.removeChild(fsPlaceholder);
        }
        fsPlaceholder = null;
        card._cmdrefFsPlaceholder = null;
        card.classList.remove('is-fullscreen', 'is-closing');
        card.style.removeProperty('--cmdref-fs-top');
        card.style.removeProperty('--cmdref-fs-left');
        card.style.removeProperty('--cmdref-fs-width');
        card.style.removeProperty('--cmdref-fs-height');
        card.style.removeProperty('--cmdref-fs-right');
        card.style.removeProperty('--cmdref-fs-bottom');
        if (!document.querySelector('.cmdref-card.is-fullscreen')) document.body.classList.remove('cmdref-fs-active');
      }
      function closeFullscreen() {
        if (!card.classList.contains('is-fullscreen')) return;
        if (fsPlaceholder) setFsRect(fsPlaceholder.getBoundingClientRect());
        card.classList.add('is-closing');
        expandBtn.title = '全屏查看该命令';
        expandBtn.setAttribute('aria-label', '全屏查看该命令');
        expandBtn.textContent = '';
        expandBtn.appendChild(ui.icon('i-maximize'));
        setTimeout(function () {
          restoreFromFullscreen();
        }, 380);
      }
      expandBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !card.classList.contains('is-fullscreen');
        var others = document.querySelectorAll('.cmdref-card.is-fullscreen');
        others.forEach(function (c) {
          if (c === card) return;
          var ph = c._cmdrefFsPlaceholder;
          if (ph && ph.parentNode) { ph.parentNode.insertBefore(c, ph); ph.parentNode.removeChild(ph); }
          c._cmdrefFsPlaceholder = null;
          c.classList.remove('is-fullscreen', 'is-closing');
          document.body.classList.remove('cmdref-fs-active');
          var btn = c.querySelector('.cmdref-expand-btn');
          if (btn) { btn.textContent=''; btn.appendChild(ui.icon('i-maximize')); btn.title='全屏查看该命令'; btn.setAttribute('aria-label','全屏查看该命令'); }
        });
        if (willOpen) {
          var rect = card.getBoundingClientRect();
          if (!fsPlaceholder) {
            fsPlaceholder = document.createElement('div');
            fsPlaceholder.className = 'cmdref-fs-placeholder';
            fsPlaceholder.style.height = rect.height + 'px';
            fsPlaceholder.style.display = 'block';
            card._cmdrefFsPlaceholder = fsPlaceholder;
            card.parentNode.insertBefore(fsPlaceholder, card);
          }
          setFsRect(rect);
          document.body.appendChild(card);
          card.classList.add('is-open', 'is-fullscreen');
          card.classList.remove('is-closing');
          detail.hidden = false;
          headBtn.setAttribute('aria-expanded', 'true');
          toggle.textContent = '收起';
          expandBtn.title = '退出全屏';
          expandBtn.setAttribute('aria-label', '退出全屏');
          expandBtn.textContent = '';
          expandBtn.appendChild(ui.icon('i-minimize'));
          document.body.classList.add('cmdref-fs-active');
        } else {
          closeFullscreen();
        }
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && card.classList.contains('is-fullscreen')) { e.stopPropagation(); closeFullscreen(); }
      });
      var toggle = ui.el('span', 'cmdref-toggle', isOpen ? '收起' : '详情');
      actions.appendChild(expandBtn);
      actions.appendChild(toggle);
      headBtn.appendChild(actions);

      headBtn.addEventListener('click', function () {
        if (card.classList.contains('is-fullscreen')) return;
        var open = !state.open[item.cmd];
        state.open[item.cmd] = open;
        card.classList.toggle('is-open', open);
        headBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.textContent = open ? '收起' : '详情';
        detail.hidden = !open;
      });

      card.appendChild(headBtn);

      var detail = ui.el('div', 'cmdref-detail');
      detail.hidden = !isOpen;

      var desc = ui.el('p', 'cmdref-desc', item.desc);
      detail.appendChild(desc);

      if (item.usage) {
        detail.appendChild(sectionBlock('用法', item.usage, item));
      }
      if (OPTS[item.cmd]) {
        detail.appendChild(optionBlock(OPTS[item.cmd]));
      }
      var samples = EX[item.cmd] || item.example;
      if (samples) {
        detail.appendChild(sectionBlock('示例', samples, item));
      }

      card.appendChild(detail);
      return card;
    }

    function optionBlock(text) {
      var wrap = ui.el('div', 'cmdref-block');
      var head = ui.el('div', 'cmdref-block-head');
      head.appendChild(ui.el('span', 'cmdref-block-label', '常用选项'));
      head.appendChild(ui.miniButton('', {
        icon: 'i-copy',
        title: '复制常用选项',
        onClick: function () {
          ui.copyText(text).then(function (ok) {
            ui.toast(ok ? '已复制' : '复制失败');
          });
        }
      }));
      wrap.appendChild(head);

      var list = ui.el('dl', 'cmdref-opts');
      text.split('\n').forEach(function (line) {
        var sep = line.indexOf(': ');
        if (sep < 0) {
          list.appendChild(ui.el('dd', 'cmdref-opt-note', line));
          return;
        }
        var row = ui.el('div', 'cmdref-opt-row');
        row.appendChild(ui.el('dt', 'cmdref-opt-term', line.slice(0, sep)));
        row.appendChild(ui.el('dd', 'cmdref-opt-def', line.slice(sep + 2)));
        list.appendChild(row);
      });
      wrap.appendChild(list);
      return wrap;
    }

    function detectCmdLang(text, item) {
      var cmd = ((item && item.cmd) || '').toLowerCase();
      var src = String(text || '');
      if (window.Syntax && window.Syntax.detect) {
        var d = window.Syntax.detect(src);
        if (d && d !== 'text') return d;
      }
      if (/^(git|docker|kubectl|helm|npm|pnpm|yarn|node|python|pip|curl|wget|ssh|scp|rsync|tar|grep|find|awk|sed|ls|cd|cat|echo|sudo|chmod|chown|ps|kill|systemctl|journalctl|apt|apt-get|dnf|yum|brew|make|go|cargo|java|mvn|gradle)/.test(cmd)) return 'shell';
      if (/^(dir|copy|move|del|type|findstr|ipconfig|netsh|powershell|pwsh|Get-|Set-|New-|Remove-|Test-|Invoke-|Start-|Stop-)/i.test((item && item.cmd) || '')) return 'shell';
      if (/[#]|\$\w|\b(echo|export|sudo|cd|ls|grep|awk|sed|cat|chmod|chown|mkdir|rm|cp|mv|set|docker|git)\b/.test(src)) return 'shell';
      return 'shell';
    }
    function extractCmdFromLine(line) {
      var trimmed = String(line || '').trim();
      if (!trimmed) return null;
      if (trimmed.charAt(0) === '#') return null;
      var hash = trimmed.indexOf('#');
      var cmdPart = (hash >= 0 ? trimmed.slice(0, hash) : trimmed).replace(/\s+$/, '');
      if (!cmdPart || cmdPart.length < 2) return null;
      // Skip descriptive/prose lines (CJK-heavy, or no command-like token)
      if (/[\u3400-\u9FFF\uF900-\uFAFF]/.test(cmdPart)) return null;
      if (!/^[A-Za-z0-9_./~$"'\-\\(]/.test(cmdPart)) return null;
      return cmdPart;
    }

    function sectionBlock(label, text, item) {
      var wrap = ui.el('div', 'cmdref-block is-terminal');
      var head = ui.el('div', 'cmdref-block-head');
      var title = ui.el('div', 'cmdref-block-title');
      var dots = ui.el('span', 'cmdref-term-dots');
      dots.innerHTML = '<i></i><i></i><i></i>';
      title.appendChild(dots);
      title.appendChild(ui.el('span', 'cmdref-block-label', label));
      head.appendChild(title);

      var actions = ui.el('div', 'cmdref-block-actions');
      var autoLang = detectCmdLang(text, item) || 'text';
      var lang = autoLang;
      var langSel = document.createElement('select');
      langSel.className = 'cmdref-lang-select';
      langSel.title = '切换高亮语言';
      var langOptions = (window.Syntax && window.Syntax.LANGUAGES ? window.Syntax.LANGUAGES : [{id:'text',label:'纯文本'},{id:'shell',label:'Shell / 命令'}]);
      var optAuto = document.createElement('option');
      optAuto.value = autoLang;
      optAuto.textContent = '自动 (' + (window.Syntax && window.Syntax.labelOf ? window.Syntax.labelOf(autoLang) : autoLang) + ')';
      langSel.appendChild(optAuto);
      for (var lo = 0; lo < langOptions.length; lo++) {
        var loid = langOptions[lo].id;
        if (loid === autoLang) continue;
        var opt = document.createElement('option');
        opt.value = loid;
        opt.textContent = langOptions[lo].label;
        langSel.appendChild(opt);
      }
      langSel.value = autoLang;
      actions.appendChild(langSel);
      var copyBtn = ui.miniButton('复制', {
        icon: 'i-copy',
        title: '复制' + label,
        onClick: function () {
          ui.copyText(text).then(function (ok) {
            ui.toast(ok ? '已复制' : '复制失败');
            if (ok) {
              copyBtn.classList.add('cmdref-copy-feedback');
              copyBtn.title = '已复制';
              var labelNode = copyBtn.querySelector('span');
              var old = labelNode ? labelNode.textContent : '';
              if (labelNode) labelNode.textContent = '已复制';
              setTimeout(function(){
                copyBtn.classList.remove('cmdref-copy-feedback');
                copyBtn.title = '复制' + label;
                if (labelNode) labelNode.textContent = old || '复制';
              }, 1200);
            }
          });
        }
      });
      actions.appendChild(copyBtn);
      head.appendChild(actions);
      wrap.appendChild(head);

      var pre = ui.el('pre', 'cmdref-pre');
      var lines = String(text).split(/\r?\n/);
      function renderPre(useLang) {
        pre.setAttribute('data-lang', useLang || 'text');
        pre.innerHTML = '';
        if (window.Syntax && window.Syntax.highlight && useLang && useLang !== 'text') {
          var highlighted = window.Syntax.highlight(useLang, text);
          var hLines = highlighted.split(/\r?\n/);
          for (var i = 0; i < hLines.length; i++) {
            var lineWrap = document.createElement('div');
            lineWrap.className = 'cmdref-line';
            var lineContent = document.createElement('span');
            lineContent.className = 'cmdref-line-text';
            lineContent.innerHTML = hLines[i] === '' ? ' ' : hLines[i];
            lineWrap.appendChild(lineContent);
            var rawCmd = extractCmdFromLine(lines[i] || '');
            if (rawCmd) {
              (function(cmdText){
                var lbtn = document.createElement('button');
                lbtn.type = 'button';
                lbtn.className = 'cmdref-line-copy';
                lbtn.title = '复制此命令';
                lbtn.textContent = '复制';
                lbtn.addEventListener('click', function(ev){
                  ev.preventDefault();
                  ev.stopPropagation();
                  ui.copyText(cmdText).then(function(ok){
                    ui.toast(ok ? '已复制命令' : '复制失败');
                    if (ok) { lbtn.classList.add('is-copied'); lbtn.textContent = '已复制'; setTimeout(function(){ lbtn.classList.remove('is-copied'); lbtn.textContent = '复制'; }, 1100); }
                  });
                });
                lineWrap.appendChild(lbtn);
              })(rawCmd);
            }
            pre.appendChild(lineWrap);
          }
          pre.classList.add('is-highlighted');
        } else {
          for (var j = 0; j < lines.length; j++) {
            var lw = document.createElement('div');
            lw.className = 'cmdref-line';
            var lc = document.createElement('span');
            lc.className = 'cmdref-line-text';
            lc.textContent = lines[j];
            lw.appendChild(lc);
            var rc = extractCmdFromLine(lines[j] || '');
            if (rc) {
              (function(cmdText){
                var lb = document.createElement('button');
                lb.type = 'button';
                lb.className = 'cmdref-line-copy';
                lb.title = '复制此命令';
                lb.textContent = '复制';
                lb.addEventListener('click', function(ev){
                  ev.preventDefault(); ev.stopPropagation();
                  ui.copyText(cmdText).then(function(ok){
                    ui.toast(ok ? '已复制命令' : '复制失败');
                    if (ok) { lb.classList.add('is-copied'); lb.textContent = '已复制'; setTimeout(function(){ lb.classList.remove('is-copied'); lb.textContent = '复制'; }, 1100); }
                  });
                });
                lw.appendChild(lb);
              })(rc);
            }
            pre.appendChild(lw);
          }
          pre.classList.toggle('is-highlighted', !!(useLang && useLang !== 'text' && window.Syntax && window.Syntax.highlight));
        }
      }
      renderPre(lang);
      langSel.addEventListener('change', function () { renderPre(langSel.value); });
      wrap.appendChild(pre);
      return wrap;
    }

    var runSearch = ui.debounce(function () {
      state.query = searchInput.value.trim();
      render();
    }, 120);

    searchInput.addEventListener('input', runSearch);

    render();

    return {
      root: root,
      focus: function () { searchInput.focus(); },
      find: function () {
        searchInput.focus();
        searchInput.select();
        return true;
      }
    };
  }

  var instance = null;

  TB.register({
    id: 'linux',
    group: '命令参考',
    title: 'Linux 命令',
    desc: '常用 Linux Shell 命令速查：支持搜索并查看含义、用法与示例',
    icon: 'i-terminal',
    keywords: ['linux', 'shell', 'bash', '命令', '终端', 'ls', 'grep'],
    shortcuts: [
      { keys: ['Ctrl', 'F'], label: '聚焦搜索' }
    ],
    find: function () {
      if (instance && instance.find) return instance.find();
      return false;
    },
    mount: function (host) {
      instance = build();
      host.appendChild(instance.root);
    }
  });
})();