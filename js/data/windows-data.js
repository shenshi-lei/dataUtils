/* windows.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 windows.js 之前载入，挂到 window.WindowsData。 */
(function () {
  'use strict';

  var CATS = ['全部', '文件', '目录', '查看', '搜索', '文本', '系统', '注册表', '进程', '网络', '磁盘', '用户', '服务', 'PowerShell'];

  var COMMANDS = [
    {
      cmd: 'dir',
      title: '列出目录内容',
      cat: '目录',
      desc: '列出目录中的文件与子目录（CMD）。/a 可按属性筛选（如 /a:h 隐藏、/a:s 系统）；/s 递归；/b 仅文件名/路径（便于脚本）；/o 排序（如 /o:n 名称、/o:-d 日期倒序）。通配符由 CMD 展开。编码与中文显示可能受代码页影响。',
      usage: 'dir [路径] [选项]',
      example: 'dir\n# 当前目录\n\ndir /a\n# 包含隐藏与系统文件\n\ndir /s /b *.log\n# 递归仅输出路径（适合重定向/脚本）\n\ndir /o:-d\n# 按修改时间倒序\n\ndir /ad\n# 仅显示目录',
      tags: ['列表', '目录', '文件', 'CMD', 'list']
    },
    {
      cmd: 'cd / chdir',
      title: '切换当前目录',
      cat: '目录',
      desc: '显示或更改当前目录（CMD）。在不同驱动器间切换时常配合 /d 使用。',
      usage: 'cd [/d] [路径]',
      example: 'cd\n# 显示当前目录\n\ncd C:\\Windows\n# 切换目录（同一驱动器）\n\ncd /d D:\\data\n# 跨驱动器切换目录\n\ncd ..\n# 返回上一级目录',
      tags: ['切换', '目录', '路径', 'change directory']
    },
    {
      cmd: 'pushd / popd',
      title: '保存并切换目录栈',
      cat: '目录',
      desc: 'pushd 保存当前目录并切换到新目录（可切换驱动器）；popd 返回到栈顶保存的目录。适合脚本或临时深入子目录后返回。',
      usage: 'pushd [路径] | popd',
      example: 'pushd D:\\work\\project\n# 保存当前位置并切到 project\n\n# ... 做一些操作 ...\n\npopd\n# 返回之前的目录\n\npushd \\\\server\\share\n# 也可切到网络路径（视情况挂载）',
      tags: ['目录', '栈', '切换', '脚本']
    },
    {
      cmd: 'md / mkdir',
      title: '创建目录',
      cat: '目录',
      desc: '创建新目录（CMD）。在启用命令扩展时可一次创建多级目录。',
      usage: 'md [路径]',
      example: 'md logs\n# 创建目录\n\nmd a\\b\\c\n# 创建多级目录（命令扩展启用时）',
      tags: ['创建', '目录', '文件夹', 'make directory']
    },
    {
      cmd: 'rd / rmdir',
      title: '删除目录',
      cat: '目录',
      desc: '删除目录（CMD）。/s 可递归删除目录及其内容，/q 安静模式不提示确认；删除前务必确认路径。',
      usage: 'rd [/s] [/q] 路径',
      example: 'rd emptydir\n# 删除空目录\n\nrd /s /q build\n# 递归强制删除目录及内容（谨慎）',
      tags: ['删除', '目录', '移除', 'remove directory']
    },
    {
      cmd: 'copy',
      title: '复制文件',
      cat: '文件',
      desc: '在 CMD 中复制一个或多个文件到目标位置。/y 覆盖时不提示，/-y 强制提示（视默认行为而定）。合并用 + 连接源文件写入目标。copy 不适合复制目录树（目录请用 xcopy/robocopy）。复制大量文件或需要保留属性/镜像时优先考虑 robocopy。',
      usage: 'copy [选项] 源 目标',
      example: 'copy a.txt b.txt\n# 复制并改名\n\ncopy a.txt D:\\backup\\\n# 复制到目录（保留原文件名）\n\ncopy /y a.txt b.txt\n# 覆盖已有 b.txt 时不提示\n\ncopy a.txt + b.txt all.txt\n# 按顺序合并内容到 all.txt\n\ncopy *.log D:\\logs\\\n# 复制匹配的多个文件到目录',
      tags: ['复制', '拷贝', '文件', 'copy']
    },
    {
      cmd: 'xcopy',
      title: '复制文件和目录树',
      cat: '文件',
      desc: '复制文件和目录（含子目录）的传统命令（CMD）。功能比 copy 强，复杂同步场景更推荐 robocopy。',
      usage: 'xcopy 源 [目标] [选项]',
      example: 'xcopy src dst /e /i /y\n# 复制目录及子目录（含空目录）\n\nxcopy src dst /d /y\n# 只复制比目标新的文件\n\nxcopy src dst /s /e /h\n# 包含子目录、空目录和隐藏/系统文件',
      tags: ['复制', '目录', '递归', '备份']
    },
    {
      cmd: 'robocopy',
      title: '健壮的文件复制/同步',
      cat: '文件',
      desc: 'Windows 内置的强大复制工具，适合大批量、断点续传、镜像备份。/E 复制子目录含空目录；/MIR 相当于 /E 加上镜像删除（会删除目标中源不存在的内容，极谨慎）。/Z 可重启模式、/MT 多线程（视版本）、/R 与 /W 控制重试次数与等待秒数。注意：robocopy 的退出码为“状态码”而非单纯 0/1 成功失败，0–7 通常表示有文件被复制或无需复制等“成功/部分成功”范围，>=8 往往表示错误（脚本中需按规则判断）。',
      usage: 'robocopy 源 目标 [文件] [选项]',
      example: 'robocopy C:\\src D:\\dst /E\n# 复制目录树（含空目录）\n\nrobocopy C:\\src D:\\dst /MIR\n# 镜像同步：会删除目标端多余文件（务必先确认路径）\n\nrobocopy C:\\src D:\\dst /E /Z /R:3 /W:5\n# 可重启模式，失败重试 3 次、每次间隔 5 秒\n\nrobocopy C:\\src D:\\dst *.txt /S\n# 仅复制 .txt，/S 含子目录但不含空目录\n\nrobocopy C:\\src D:\\dst /E /MT:8 /LOG:C:\\log.txt\n# 多线程与日志（/MT 可用性与数值范围视系统版本）',
      tags: ['复制', '同步', '镜像', '备份', 'robust']
    },
    {
      cmd: 'move',
      title: '移动或重命名文件',
      cat: '文件',
      desc: '在 CMD 中移动或重命名文件/目录。/y 覆盖不提示，/-y 提示确认（取决于系统默认）。不能跨不同卷以“纯重命名”方式移动目录的某些情形会失败，需改用复制后删除（robocopy/xcopy 等思路）；跨卷移动文件通常会复制再删除。目标为已存在目录时会移入其中。',
      usage: 'move [选项] 源 目标',
      example: 'move old.txt new.txt\n# 同目录重命名\n\nmove file.txt D:\\backup\\\n# 移动到目录（注意末尾反斜杠习惯）\n\nmove /y a.txt b.txt\n# 覆盖 b.txt 不提示\n\nmove "C:\\path with spaces\\a.txt" D:\\tmp\\',
      tags: ['移动', '重命名', 'rename', 'move']
    },
    {
      cmd: 'del / erase',
      title: '删除文件',
      cat: '文件',
      desc: '删除文件（CMD）。/f 强制删除只读文件；/s 在子目录中删除匹配文件；/q 安静模式不逐个确认。del 不会删除目录本身（删除目录用 rd/rmdir）。删除不可轻易恢复，使用通配符（如 *）前先用 dir 确认范围。erase 与 del 等价。',
      usage: 'del [选项] 文件...',
      example: 'del file.txt\n# 删除单个文件\n\ndel /f /q temp\\*.tmp\n# 强制、静默删除匹配文件\n\ndel /s /q build\\*\n# 递归删除 build 下所有文件（不删目录结构，视具体行为谨慎使用）\n\n# 先预览：dir /s build\\*.tmp',
      tags: ['删除', '移除', '文件', 'erase', '危险']
    },
    {
      cmd: 'ren / rename',
      title: '重命名文件或目录',
      cat: '文件',
      desc: '重命名文件或目录（CMD）。目标名称不能包含路径分隔符，跨目录移动请用 move。',
      usage: 'ren 旧名称 新名称',
      example: 'ren old.txt new.txt\n# 重命名文件\n\nren logs logs_old\n# 重命名目录',
      tags: ['重命名', '名称', 'rename']
    },
    {
      cmd: 'type',
      title: '显示文本文件内容',
      cat: '查看',
      desc: '在控制台输出文本文件内容（CMD），类似 Linux 的 cat。查看大文件时可配合 more 分页。',
      usage: 'type 文件',
      example: 'type readme.txt\n# 显示文件内容\n\ntype a.txt b.txt\n# 依次显示多个文件\n\ntype app.log | more\n# 分页查看',
      tags: ['查看', '内容', '输出', '文本']
    },
    {
      cmd: 'more',
      title: '分页显示输出',
      cat: '查看',
      desc: '逐屏显示文本内容或命令输出（CMD），适合查看较长文件。按空格翻页可翻页、回车下一行；输入 q 通常可退出（取决于具体实现）。也可用在管道中：命令 | more。',
      usage: 'more [文件] | 命令 | more',
      example: 'more long.txt\n# 分页查看文件\n\ndir /s | more\n# 分页查看命令输出\n\n# 在 more 中：空格翻页，Enter 下一行，q 退出',
      tags: ['分页', '查看', '输出']
    },
    {
      cmd: 'find / findstr',
      title: '在文本中搜索字符串',
      cat: '搜索',
      desc: 'find 用于在文件中查找包含指定字符串的行（简单匹配）。findstr 功能更强：/s 递归、/n 行号、/i 忽略大小写、/r 正则（其正则语法与 POSIX grep 不完全相同，需查阅文档）、/c: 整串匹配等。注意中文/编码可能影响结果；大量文件搜索时注意性能与通配符展开。',
      usage: 'find "字符串" [文件...] | findstr [选项] 模式 [文件...]',
      example: 'find "ERROR" app.log\n# 查找含 ERROR 的行\n\ntype app.log | find "ERROR"\n# 从管道中过滤\n\nfindstr /s /n /i "error" *.log\n# 递归搜索当前目录树下 *.log\n\nfindstr /r "^ID:[0-9][0-9]*" data.txt\n# 正则示例（写法因需求调整）',
      tags: ['搜索', '查找', '文本', '过滤', 'grep']
    },
    {
      cmd: 'sort',
      title: '对输入排序（CMD）',
      cat: '文本',
      desc: '对文本行进行排序（CMD sort）。可从文件或管道读取，默认按字典序；/r 反序，/+n 从第 n 列开始排序（旧语法，行为因版本略有差异）。大文件排序可能受临时文件影响。',
      usage: 'sort [选项] [文件]',
      example: 'sort names.txt\n# 升序排序文件内容\n\ndir /b | sort\n# 对目录列表排序\n\nsort /r names.txt\n# 反序\n\ntype data.txt | sort > sorted.txt',
      tags: ['排序', '文本', '管道', 'CMD']
    },
    {
      cmd: 'clip',
      title: '将管道内容复制到剪贴板',
      cat: '文本',
      desc: '将标准输入的内容复制到 Windows 剪贴板（clip.exe），常与命令管道组合快速复制输出。',
      usage: '命令 | clip',
      example: 'ipconfig | clip\n# 把 ipconfig 输出复制到剪贴板\n\ndir /s /b *.log | clip\n# 复制文件列表到剪贴板\n\n# PowerShell 中也可用 Set-Clipboard',
      tags: ['剪贴板', '复制', '管道', 'clip']
    },
    {
      cmd: 'where',
      title: '查找文件位置',
      cat: '搜索',
      desc: '在 PATH 或指定目录中查找与模式匹配的文件位置（CMD），常用于定位可执行程序。',
      usage: 'where [选项] 模式',
      example: 'where python\n# 查找 PATH 中的 python\n\nwhere /r C:\\src *.config\n# 在目录树中递归查找匹配文件',
      tags: ['查找', '路径', '定位', '可执行文件']
    },
    {
      cmd: 'tree',
      title: '显示目录树结构',
      cat: '目录',
      desc: '以树形结构显示目录和（可选）文件层次（CMD），便于直观查看项目结构。',
      usage: 'tree [路径] [/f] [/a]',
      example: 'tree\n# 显示当前目录的子目录树\n\ntree /f\n# 同时显示文件\n\ntree C:\\project /f /a\n# 使用 ASCII 字符显示完整树',
      tags: ['目录树', '结构', '层级']
    },
    {
      cmd: 'attrib',
      title: '查看或修改文件属性',
      cat: '文件',
      desc: '显示或更改文件的只读(R)、隐藏(H)、系统(S)、存档(A)等属性（CMD）。',
      usage: 'attrib [属性] [路径] [/s [/d]]',
      example: 'attrib file.txt\n# 查看文件属性\n\nattrib +r file.txt\n# 设置只读\n\nattrib -h -s secret.txt\n# 去除隐藏和系统属性\n\nattrib +h +s /s /d folder\n# 递归设置（谨慎）',
      tags: ['属性', '只读', '隐藏', '系统']
    },
    {
      cmd: 'icacls',
      title: '查看或修改 NTFS 权限（ACL）',
      cat: '文件',
      desc: '管理文件和目录的 NTFS 访问控制列表（ACL），比 attrib 更细粒度（允许/拒绝、继承、具体权限）。操作不当会导致访问异常，建议先 /save 备份或 /grant 前确认对象。',
      usage: 'icacls 路径 [操作]',
      example: 'icacls file.txt\n# 查看权限\n\nicacls folder /grant Users:(OI)(CI)M /t\n# 递归授予 Users 修改权限（示例，按需调整）\n\nicacls folder /reset /t\n# 重置为继承自父级（谨慎）\n\nicacls folder /save acl.txt /t\n# 导出 ACL 备份',
      tags: ['权限', 'ACL', 'NTFS', '安全', 'icacls']
    },
    {
      cmd: 'fc',
      title: '比较文件差异',
      cat: '查看',
      desc: '比较两个文件或文件集并显示差异（CMD）。可用于文本比较或二进制比较。',
      usage: 'fc [选项] 文件1 文件2',
      example: 'fc a.txt b.txt\n# 比较两个文本文件\n\nfc /b a.bin b.bin\n# 按二进制比较',
      tags: ['比较', '差异', 'diff']
    },
    {
      cmd: 'cls',
      title: '清屏',
      cat: '查看',
      desc: '清除命令提示符窗口中的显示内容（CMD）。',
      usage: 'cls',
      example: 'cls\n# 清空当前终端屏幕',
      tags: ['清屏', '清除', '终端']
    },
    {
      cmd: 'exit',
      title: '退出命令行或脚本',
      cat: '系统',
      desc: '退出当前 CMD 会话或批处理脚本。可带退出码：exit /b 可仅退出当前批处理而不关闭窗口（在某些调用场景下有用）。',
      usage: 'exit [/b] [退出码]',
      example: 'exit\n# 关闭当前 CMD 窗口或退出会话\n\nexit /b 0\n# 在批处理中仅退出批处理，返回码 0\n\nexit /b 1\n# 返回非零码表示失败',
      tags: ['退出', '关闭', '批处理', '退出码']
    },
    {
      cmd: 'pause',
      title: '暂停批处理并提示按键',
      cat: '系统',
      desc: '在批处理中暂停执行并显示“请按任意键继续…”，常用于调试或让用户确认后再继续。',
      usage: 'pause',
      example: 'pause\n# 暂停并等待按键',
      tags: ['批处理', '暂停', '调试']
    },
    {
      cmd: 'echo / set',
      title: '输出文本与查看/设置变量',
      cat: '查看',
      desc: 'echo 输出文本或控制回显（CMD）；set 显示、设置或删除环境变量（当前会话）。持久化变量需用 setx 或系统设置。',
      usage: 'echo [文本] | set [变量=[值]]',
      example: 'echo Hello\n# 输出文本\n\necho %PATH%\n# 输出环境变量\n\nset APP_ENV=prod\n# 设置当前会话变量\n\nset\n# 列出当前环境变量',
      tags: ['输出', '变量', '环境', 'echo']
    },
    {
      cmd: 'setx',
      title: '持久化设置环境变量',
      cat: '系统',
      desc: '设置用户或系统环境变量并写入注册表（CMD）。新值对新开的进程生效，当前窗口不会立即更新。',
      usage: 'setx 变量 值 [/m]',
      example: 'setx MY_VAR "hello"\n# 设置当前用户环境变量\n\nsetx PATH "%PATH%;C:\\tools" /m\n# 设置系统变量（需管理员权限；注意 PATH 写法风险）',
      tags: ['环境变量', '持久化', '配置']
    },
    {
      cmd: 'systeminfo',
      title: '查看系统详细信息',
      cat: '系统',
      desc: '显示本地计算机的详细配置信息，包括 OS 版本、主机名、内存、补丁、网卡等（CMD）。',
      usage: 'systeminfo',
      example: 'systeminfo\n# 显示完整系统信息\n\nsysteminfo | findstr /B /C:"OS Name" /C:"OS Version"\n# 过滤查看 OS 信息',
      tags: ['系统', '版本', '硬件', '配置', '信息']
    },
    {
      cmd: 'ver / hostname',
      title: '查看系统版本与主机名',
      cat: '系统',
      desc: 'ver 显示 Windows 版本号；hostname 显示当前计算机的主机名（CMD）。更完整的系统信息可用 systeminfo。',
      usage: 'ver | hostname',
      example: 'ver\n# 显示 Windows 版本\n\nhostname\n# 显示主机名',
      tags: ['版本', '主机名', '系统']
    },
    {
      cmd: 'time / date',
      title: '查看或设置系统时间与日期（CMD）',
      cat: '系统',
      desc: 'CMD 中的 time、date 可查看或设置系统时间/日期（交互式提示或参数）。修改系统时间通常需要管理员权限；脚本中也可用 PowerShell 的 Get-Date/Set-Date 更灵活。',
      usage: 'time [/t] | date [/t]',
      example: 'time /t\n# 仅显示当前时间，不提示修改\n\ndate /t\n# 仅显示当前日期，不提示修改\n\ntime\n# 显示并可交互修改时间（按回车可保持不变）\n\ndate\n# 显示并可交互修改日期',
      tags: ['时间', '日期', 'CMD']
    },
    {
      cmd: 'tasklist',
      title: '列出运行中的进程',
      cat: '进程',
      desc: '显示本地或远程计算机上正在运行的进程列表（CMD），可查看 PID、内存占用和服务信息。',
      usage: 'tasklist [选项]',
      example: 'tasklist\n# 列出所有进程\n\ntasklist /fi "IMAGENAME eq chrome.exe"\n# 过滤指定进程\n\ntasklist /svc\n# 显示进程对应的服务\n\ntasklist /v\n# 显示详细信息',
      tags: ['进程', '列表', 'PID', '任务']
    },
    {
      cmd: 'taskkill',
      title: '结束进程',
      cat: '进程',
      desc: '按 PID 或映像名终止进程（CMD）。/f 强制结束，/t 同时结束子进程；结束前请确认目标。',
      usage: 'taskkill [/pid PID | /im 名称] [选项]',
      example: 'taskkill /pid 1234\n# 按 PID 结束进程\n\ntaskkill /im notepad.exe /f\n# 强制结束指定程序\n\ntaskkill /im node.exe /f /t\n# 强制结束进程及其子进程（谨慎）',
      tags: ['结束', '终止', '进程', 'kill']
    },
    {
      cmd: 'start',
      title: '启动程序或打开窗口',
      cat: '进程',
      desc: '启动单独窗口运行程序或打开文件/URL（CMD）。可指定窗口标题、工作目录和等待方式。',
      usage: 'start ["标题"] [选项] 程序|文件|URL',
      example: 'start notepad\n# 打开记事本\n\nstart "" https://example.com\n# 打开网址\n\nstart /d "C:\\work" cmd\n# 在指定目录打开新命令行窗口\n\nstart /wait setup.exe\n# 启动并等待程序结束',
      tags: ['启动', '运行', '打开', '程序']
    },
    {
      cmd: 'shutdown',
      title: '关机、重启或注销',
      cat: '系统',
      desc: '关闭、重启、注销本地或远程计算机（CMD）。执行前请保存工作，远程或定时操作需谨慎。',
      usage: 'shutdown [选项]',
      example: 'shutdown /s /t 0\n# 立即关机\n\nshutdown /r /t 60\n# 60 秒后重启\n\nshutdown /a\n# 取消计划中的关机/重启\n\nshutdown /l\n# 注销当前用户',
      tags: ['关机', '重启', '注销', '电源']
    },
    {
      cmd: 'schtasks',
      title: '管理计划任务',
      cat: '系统',
      desc: '创建、删除、查询、更改和运行计划任务（CMD），用于定时或按事件执行程序与脚本。',
      usage: 'schtasks /<操作> [选项]',
      example: 'schtasks /query /fo LIST /v\n# 查看计划任务详情\n\nschtasks /run /tn "MyTask"\n# 立即运行指定任务\n\nschtasks /create /sc daily /tn "Backup" /tr "C:\\backup.bat" /st 02:00\n# 创建每日任务',
      tags: ['计划任务', '定时', '调度', '任务计划']
    },
    {
      cmd: 'ipconfig',
      title: '查看网络配置',
      cat: '网络',
      desc: '显示和刷新本机 TCP/IP 网络配置（CMD），包括 IP 地址、子网掩码、网关和 DNS 等。',
      usage: 'ipconfig [选项]',
      example: 'ipconfig\n# 查看基本网络配置\n\nipconfig /all\n# 查看详细配置（含 MAC、DNS、DHCP 等）\n\nipconfig /release\n# 释放 DHCP 地址\n\nipconfig /renew\n# 重新获取 DHCP 地址\n\nipconfig /flushdns\n# 清除 DNS 缓存',
      tags: ['IP', '网络', 'DNS', '网卡', '配置']
    },
    {
      cmd: 'ping',
      title: '测试网络连通性',
      cat: '网络',
      desc: '向目标主机发送 ICMP 回显请求，检测连通性和延迟（CMD）。',
      usage: 'ping [选项] 主机',
      example: 'ping 8.8.8.8\n# 持续探测（Ctrl+C 停止）\n\nping -n 4 example.com\n# 发送 4 个请求\n\nping -t host\n# 持续 ping 直到手动停止',
      tags: ['连通性', '延迟', 'ICMP', '网络测试']
    },
    {
      cmd: 'tracert',
      title: '跟踪路由路径',
      cat: '网络',
      desc: '跟踪数据包到目标主机经过的路由节点（CMD），用于定位网络路径中的延迟或故障点。',
      usage: 'tracert [选项] 主机',
      example: 'tracert example.com\n# 跟踪到目标的路由\n\ntracert -d 8.8.8.8\n# 不解析主机名，加快显示',
      tags: ['路由', '路径', '跳数', '网络诊断']
    },
    {
      cmd: 'pathping',
      title: '结合 ping 与路由统计',
      cat: '网络',
      desc: '在一段时间内统计到目标路径各节点的丢包和延迟情况（CMD），比 tracert 更适合观察间歇性问题。',
      usage: 'pathping [选项] 主机',
      example: 'pathping example.com\n# 统计路由路径质量（耗时较长）',
      tags: ['路由', '丢包', '延迟', '诊断']
    },
    {
      cmd: 'nslookup',
      title: '查询 DNS 记录',
      cat: '网络',
      desc: '查询域名解析信息和 DNS 服务器响应（CMD），用于排查域名解析问题。',
      usage: 'nslookup [域名] [DNS服务器]',
      example: 'nslookup example.com\n# 查询域名解析\n\nnslookup example.com 8.8.8.8\n# 指定 DNS 服务器查询\n\nnslookup -type=mx example.com\n# 查询 MX 记录',
      tags: ['DNS', '域名', '解析', '查询']
    },
    {
      cmd: 'netstat',
      title: '查看网络连接与端口',
      cat: '网络',
      desc: '显示活动的 TCP 连接、监听端口、路由表和网络统计信息（CMD）。排查端口占用时常用 -ano。',
      usage: 'netstat [选项]',
      example: 'netstat -ano\n# 显示所有连接和监听端口及 PID\n\nnetstat -ab\n# 显示关联的可执行程序（需管理员权限）\n\nnetstat -rn\n# 显示路由表',
      tags: ['端口', '连接', '监听', 'PID', 'TCP']
    },
    {
      cmd: 'arp',
      title: '查看或管理 ARP 缓存',
      cat: '网络',
      desc: '显示和修改 IP 地址到物理地址（MAC）的映射表（CMD）。',
      usage: 'arp -a | arp -d | arp -s',
      example: 'arp -a\n# 显示 ARP 缓存表\n\narp -d *\n# 清空 ARP 缓存（需管理员权限，谨慎）',
      tags: ['ARP', 'MAC', '局域网', '地址映射']
    },
    {
      cmd: 'netsh',
      title: '网络配置脚本工具',
      cat: '网络',
      desc: '用于查看和修改本地或远程计算机网络配置的命令行工具（CMD）。功能覆盖接口、防火墙、WLAN 等多个上下文。',
      usage: 'netsh <上下文> <命令>',
      example: 'netsh interface ip show config\n# 查看 IP 配置\n\nnetsh wlan show profiles\n# 查看已保存的 WLAN 配置\n\nnetsh wlan show profile name="WiFi名" key=clear\n# 查看 WLAN 详情（含密码需权限）\n\nnetsh advfirewall show allprofiles\n# 查看防火墙配置',
      tags: ['网络配置', '防火墙', 'WLAN', '接口']
    },
    {
      cmd: 'curl',
      title: '发送 HTTP/网络请求',
      cat: '网络',
      desc: '在较新版本 Windows 中内置的 curl.exe 可用于发送 HTTP 请求、下载文件和接口调试（注意与 PowerShell 的 curl 别名区分）。',
      usage: 'curl.exe [选项] URL',
      example: 'curl.exe -I https://example.com\n# 获取响应头\n\ncurl.exe -o file.zip https://example.com/file.zip\n# 下载文件\n\ncurl.exe -X POST -H "Content-Type: application/json" -d "{\\"a\\":1}" https://api.example.com\n# 发送 JSON 请求',
      tags: ['HTTP', '请求', '下载', 'API']
    },
    {
      cmd: 'chkdsk',
      title: '检查磁盘',
      cat: '磁盘',
      desc: '检查磁盘文件系统和文件系统元数据错误，并可尝试修复（CMD）。修复系统盘通常需重启执行，操作前请备份重要数据。',
      usage: 'chkdsk [卷:] [选项]',
      example: 'chkdsk C:\n# 检查 C 盘（只读检查）\n\nchkdsk D: /f\n# 检查并修复错误（卷被占用时需计划下次启动）\n\nchkdsk D: /r\n# 查找坏扇区并恢复可读信息（耗时较长）',
      tags: ['磁盘', '检查', '修复', '文件系统']
    },
    {
      cmd: 'diskpart',
      title: '磁盘分区管理',
      cat: '磁盘',
      desc: '交互式磁盘分区工具（CMD），可创建、删除、格式化分区等。操作会影响磁盘数据，务必确认目标磁盘。',
      usage: 'diskpart',
      example: 'diskpart\n# 进入交互式分区工具\n# 常用子命令：list disk / select disk N / list vol / exit',
      tags: ['分区', '磁盘', '卷', '管理']
    },
    {
      cmd: 'format',
      title: '格式化磁盘',
      cat: '磁盘',
      desc: '格式化磁盘以供 Windows 使用（CMD）。会清除卷上的数据，执行前必须确认盘符和数据备份。',
      usage: 'format 卷: [选项]',
      example: 'format E: /fs:ntfs /q\n# 快速格式化为 NTFS（谨慎，数据将丢失）\n\nformat E: /fs:exfat\n# 格式化为 exFAT',
      tags: ['格式化', '文件系统', '磁盘', '清除']
    },
    {
      cmd: 'wmic',
      title: 'WMI 命令行工具（旧）',
      cat: '系统',
      desc: '通过 Windows 管理规范（WMI）查询系统信息（CMD）。在新版本 Windows 中已逐步弃用，建议改用 PowerShell 的 CIM/WMI cmdlet。',
      usage: 'wmic [类别] [命令]',
      example: 'wmic os get Caption,Version\n# 查看操作系统信息\n\nwmic cpu get Name,NumberOfCores\n# 查看 CPU 信息\n\nwmic logicaldisk get Name,Size,FreeSpace\n# 查看磁盘信息',
      tags: ['WMI', '系统信息', '硬件', '旧命令']
    },
    {
      cmd: 'driverquery',
      title: '列出已安装驱动程序',
      cat: '系统',
      desc: '显示已安装的设备驱动程序及其属性（CMD），便于排查驱动问题。',
      usage: 'driverquery [选项]',
      example: 'driverquery\n# 列出驱动程序\n\ndriverquery /v /fo table\n# 以表格显示详细信息',
      tags: ['驱动', '设备', '系统']
    },
    {
      cmd: 'sfc /scannow',
      title: '系统文件检查',
      cat: '系统',
      desc: '扫描并修复受保护的系统文件（CMD）。通常需要管理员权限，耗时视系统情况而定。',
      usage: 'sfc /scannow',
      example: 'sfc /scannow\n# 扫描并修复系统文件（需管理员终端）',
      tags: ['系统文件', '修复', '检查', '完整性']
    },
    {
      cmd: 'DISM',
      title: '部署映像服务和管理',
      cat: '系统',
      desc: '用于修复 Windows 映像、启用/禁用功能等（CMD）。常与 sfc 配合修复系统问题，需管理员权限。',
      usage: 'DISM [选项]',
      example: 'DISM /Online /Cleanup-Image /CheckHealth\n# 检查映像是否损坏\n\nDISM /Online /Cleanup-Image /ScanHealth\n# 深度扫描映像\n\nDISM /Online /Cleanup-Image /RestoreHealth\n# 修复映像（可能需要网络）',
      tags: ['映像', '修复', '系统', 'Windows']
    },
    {
      cmd: 'net user / net localgroup',
      title: '管理本地用户和组',
      cat: '用户',
      desc: 'net user 管理本地用户账户，net localgroup 管理本地组及成员（CMD）。通常需要管理员权限。',
      usage: 'net user [用户名 ...] | net localgroup [组名 ...]',
      example: 'net user\n# 列出本地用户\n\nnet user alice\n# 查看用户信息\n\nnet localgroup administrators\n# 查看管理员组成员\n\nnet user alice /active:no\n# 禁用账户（需管理员权限，谨慎）',
      tags: ['用户', '组', '账户', '管理员']
    },
    {
      cmd: 'whoami',
      title: '查看当前用户与权限',
      cat: '用户',
      desc: '显示当前登录用户、所属组和权限信息（CMD/PowerShell 均可用）。',
      usage: 'whoami [选项]',
      example: 'whoami\n# 显示当前用户\n\nwhoami /groups\n# 显示所属组\n\nwhoami /priv\n# 显示权限',
      tags: ['用户', '身份', '权限', '组']
    },
    {
      cmd: 'runas',
      title: '以其他用户身份运行程序',
      cat: '用户',
      desc: '以指定用户账户权限运行程序（CMD）。适合在普通会话中临时使用另一账户执行任务。',
      usage: 'runas /user:用户 程序',
      example: 'runas /user:Administrator cmd\n# 以管理员账户打开命令行（需密码）\n\nrunas /user:DOMAIN\\user "mmc.exe"\n# 以域用户运行程序',
      tags: ['用户', '权限', '运行', '身份']
    },
    {
      cmd: 'sc',
      title: '管理 Windows 服务',
      cat: '服务',
      desc: '与服务控制管理器通信以查询、启动、停止、配置服务（CMD）。修改服务配置需管理员权限。',
      usage: 'sc <命令> [服务名] [选项]',
      example: 'sc query\n# 查看服务状态\n\nsc query state= all\n# 查看所有服务\n\nsc qc Spooler\n# 查看服务配置\n\nsc start Spooler\n# 启动服务（需权限）\n\nsc stop Spooler\n# 停止服务（需权限）',
      tags: ['服务', '启动', '停止', '配置']
    },
    {
      cmd: 'net start / net stop',
      title: '启动或停止服务',
      cat: '服务',
      desc: '启动或停止 Windows 服务的简便命令（CMD）。服务名需与服务控制器中的名称一致。',
      usage: 'net start [服务名] | net stop [服务名]',
      example: 'net start\n# 列出已启动服务\n\nnet start Spooler\n# 启动服务\n\nnet stop Spooler\n# 停止服务（需权限）',
      tags: ['服务', '启动', '停止']
    },
    {
      cmd: 'Get-Help',
      title: '查看 PowerShell 帮助',
      cat: 'PowerShell',
      desc: '显示 PowerShell 命令（cmdlet、函数、脚本）的帮助信息。首次使用某些帮助可能需要更新帮助内容。',
      usage: 'Get-Help <名称> [-Examples|-Detailed|-Full|-Online]',
      example: 'Get-Help Get-Process\n# 查看帮助\n\nGet-Help Get-ChildItem -Examples\n# 查看示例\n\nUpdate-Help\n# 更新帮助（需网络和权限）',
      tags: ['帮助', '文档', 'PowerShell', 'cmdlet']
    },
    {
      cmd: 'Get-Command',
      title: '查找可用命令',
      cat: 'PowerShell',
      desc: '列出当前会话可用的命令（cmdlet、函数、别名、应用程序），可按名称、模块或动词/名词过滤。',
      usage: 'Get-Command [名称] [选项]',
      example: 'Get-Command\n# 列出可用命令\n\nGet-Command -Name *service*\n# 按名称通配符查找\n\nGet-Command -Module Microsoft.PowerShell.Management\n# 查看模块中的命令',
      tags: ['命令', '查找', 'cmdlet', '模块']
    },
    {
      cmd: 'Get-ChildItem',
      title: '列出目录项（PowerShell）',
      cat: 'PowerShell',
      desc: '获取指定位置的文件和目录项（别名 ls、dir、gci）。支持过滤、递归和对象管道处理。',
      usage: 'Get-ChildItem [路径] [选项]',
      example: 'Get-ChildItem\n# 列出当前目录\n\nGet-ChildItem -Force\n# 包含隐藏项\n\nGet-ChildItem -Recurse -Filter *.log\n# 递归查找 .log 文件\n\nGet-ChildItem | Sort-Object Length -Descending | Select-Object -First 5\n# 按大小列出前 5 项',
      tags: ['列表', '目录', '文件', 'ls', 'dir']
    },
    {
      cmd: 'Set-Location / Get-Location',
      title: '切换与查看当前位置（PowerShell）',
      cat: 'PowerShell',
      desc: 'Set-Location 更改当前工作位置（别名 cd、sl）；Get-Location 显示当前位置（别名 pwd、gl）。',
      usage: 'Set-Location 路径 | Get-Location',
      example: 'Get-Location\n# 显示当前路径\n\nSet-Location C:\\Windows\n# 切换目录\n\nSet-Location ..\n# 返回上一级',
      tags: ['目录', '路径', '切换', 'pwd', 'cd']
    },
    {
      cmd: 'Copy-Item / Move-Item / Remove-Item',
      title: '复制、移动、删除项（PowerShell）',
      cat: 'PowerShell',
      desc: 'PowerShell 中用于复制、移动/重命名、删除文件和目录的 cmdlet。删除操作不可轻易恢复，使用前请确认路径。',
      usage: 'Copy-Item/Move-Item/Remove-Item 路径 [选项]',
      example: 'Copy-Item a.txt b.txt\n# 复制文件\n\nCopy-Item src dst -Recurse\n# 递归复制目录\n\nMove-Item old.txt new.txt\n# 重命名或移动\n\nRemove-Item temp\\* -Recurse -Force\n# 强制递归删除（谨慎）',
      tags: ['复制', '移动', '删除', '文件', '目录']
    },
    {
      cmd: 'New-Item',
      title: '创建新项（PowerShell）',
      cat: 'PowerShell',
      desc: '创建新文件、目录或其他项类型。配合 -ItemType 指定创建类型。',
      usage: 'New-Item 路径 -ItemType <File|Directory>',
      example: 'New-Item -ItemType Directory -Path logs\n# 创建目录\n\nNew-Item -ItemType File -Path notes.txt\n# 创建空文件\n\nNew-Item -ItemType File -Path a\\b\\c.txt -Force\n# 必要时创建路径（按需使用）',
      tags: ['创建', '文件', '目录', '新建']
    },
    {
      cmd: 'Get-Content / Set-Content',
      title: '读取与写入文件内容（PowerShell）',
      cat: 'PowerShell',
      desc: 'Get-Content 读取文件内容（可逐行、按尾部跟踪）；Set-Content 写入或覆盖内容。追加内容常用 Add-Content。',
      usage: 'Get-Content 路径 [选项] | Set-Content 路径 -Value 内容',
      example: 'Get-Content app.log\n# 读取文件内容\n\nGet-Content app.log -Tail 20 -Wait\n# 跟踪查看文件末尾新增内容\n\n"hello" | Set-Content notes.txt\n# 写入（覆盖）文件\n\n"line" | Add-Content notes.txt\n# 追加内容',
      tags: ['读取', '写入', '文件', '日志', 'cat']
    },
    {
      cmd: 'Select-String',
      title: '在文本中搜索匹配（PowerShell）',
      cat: 'PowerShell',
      desc: '在字符串或文件中搜索文本和正则匹配，功能类似 grep。可显示文件名、行号和上下文。',
      usage: 'Select-String -Pattern 模式 -Path 路径 [选项]',
      example: 'Select-String -Pattern "error" -Path *.log\n# 在日志文件中搜索\n\nSelect-String -Pattern "TODO" -Path .\\src\\* -Recurse\n# 递归搜索\n\nGet-Content app.log | Select-String "timeout"\n# 从管道输入中搜索',
      tags: ['搜索', '文本', '正则', 'grep', '过滤']
    },
    {
      cmd: 'Get-Process / Stop-Process',
      title: '查看与结束进程（PowerShell）',
      cat: 'PowerShell',
      desc: 'Get-Process 获取进程信息；Stop-Process 结束进程。可按名称或 ID 操作，强制结束需谨慎。',
      usage: 'Get-Process [名称] | Stop-Process -Id PID',
      example: 'Get-Process\n# 列出进程\n\nGet-Process -Name chrome\n# 查看指定进程\n\nStop-Process -Id 1234\n# 结束指定 PID\n\nStop-Process -Name notepad -Force\n# 强制结束同名进程（谨慎）',
      tags: ['进程', '结束', 'PID', '任务']
    },
    {
      cmd: 'Get-Service / Start-Service / Stop-Service',
      title: '管理服务（PowerShell）',
      cat: 'PowerShell',
      desc: '查询、启动、停止和重启 Windows 服务的 PowerShell cmdlet。更改服务状态通常需要管理员权限。',
      usage: 'Get-Service [名称] | Start-Service/Stop-Service/Restart-Service',
      example: 'Get-Service\n# 列出服务\n\nGet-Service -Name Spooler\n# 查看指定服务\n\nStart-Service -Name Spooler\n# 启动服务\n\nRestart-Service -Name Spooler\n# 重启服务（需权限）',
      tags: ['服务', '启动', '停止', '重启']
    },
    {
      cmd: 'Get-NetIPAddress / Get-NetTCPConnection',
      title: '查看网络地址与连接（PowerShell）',
      cat: 'PowerShell',
      desc: 'PowerShell 网络 cmdlet，可查看 IP 配置和 TCP 连接/监听端口，适合脚本化网络诊断。',
      usage: 'Get-NetIPAddress | Get-NetTCPConnection [选项]',
      example: 'Get-NetIPAddress\n# 查看 IP 地址配置\n\nGet-NetTCPConnection -State Listen\n# 查看监听端口\n\nGet-NetTCPConnection -State Established\n# 查看已建立连接',
      tags: ['网络', 'IP', '端口', '连接', 'TCP']
    },
    {
      cmd: 'route',
      title: '查看或修改路由表（CMD）',
      cat: '网络',
      desc: '显示和修改本地 IP 路由表。route print 常用于查看网关与路由；添加/删除静态路由通常需要管理员权限，且错误路由可能影响联网。',
      usage: 'route print | route add|delete ...',
      example: 'route print\n# 查看路由表\n\nroute print -4\n# 仅 IPv4（视实现）\n\n# 示例（谨慎）：route add 10.0.0.0 mask 255.255.255.0 192.168.1.1',
      tags: ['路由', '网关', 'route', '网络']
    },
    {
      cmd: 'Test-NetConnection',
      title: '网络连通性测试（PowerShell）',
      cat: 'PowerShell',
      desc: 'PowerShell 的网络诊断 cmdlet，可测试 ICMP、TCP 端口等，比 ping 更灵活（取决于系统版本）。',
      usage: 'Test-NetConnection [主机] [-Port 端口]',
      example: 'Test-NetConnection 8.8.8.8\n# 基本连通测试\n\nTest-NetConnection example.com -Port 443\n# 测试 TCP 443 是否可达\n\nTest-NetConnection example.com -TraceRoute\n# 尝试路由追踪（若支持）',
      tags: ['网络', '连通性', '端口', '诊断', 'PowerShell']
    },
    {
      cmd: 'Resolve-DnsName',
      title: 'DNS 查询（PowerShell）',
      cat: 'PowerShell',
      desc: 'PowerShell 中查询 DNS 记录的 cmdlet（较新系统常用），可替代/补充 nslookup，输出对象便于脚本处理。',
      usage: 'Resolve-DnsName 名称 [-Type 类型] [-Server 服务器]',
      example: 'Resolve-DnsName example.com\n# 查询 A/常见记录\n\nResolve-DnsName example.com -Type MX\n# 查询 MX 记录\n\nResolve-DnsName example.com -Server 8.8.8.8\n# 指定 DNS 服务器',
      tags: ['DNS', '解析', 'PowerShell', 'nslookup']
    },
    {
      cmd: 'Get-Date',
      title: '获取或格式化日期时间（PowerShell）',
      cat: 'PowerShell',
      desc: '获取当前日期时间对象，可格式化输出（-Format）。也可用于计算时间差（New-TimeSpan）等，比 CMD 的 date/time 更适合脚本。',
      usage: 'Get-Date [-Format 格式] [-UFormat 格式]',
      example: 'Get-Date\n# 显示当前时间\n\nGet-Date -Format "yyyy-MM-dd HH:mm:ss"\n# 自定义格式\n\nGet-Date -UFormat "%s"\n# Unix 时间戳（秒，视实现）',
      tags: ['日期', '时间', 'PowerShell', '格式化']
    },
    {
      cmd: 'Invoke-WebRequest / Invoke-RestMethod',
      title: '发送 Web 请求（PowerShell）',
      cat: 'PowerShell',
      desc: '用于 HTTP(S) 请求和 API 调用。Invoke-RestMethod 更适合直接处理 JSON/XML 响应。',
      usage: 'Invoke-WebRequest/Invoke-RestMethod -Uri URL [选项]',
      example: 'Invoke-WebRequest -Uri https://example.com -OutFile page.html\n# 下载页面/文件\n\nInvoke-RestMethod -Uri https://api.example.com/data\n# 调用 REST API 并解析响应\n\nInvoke-RestMethod -Method Post -Uri https://api.example.com -Body (@{a=1} | ConvertTo-Json) -ContentType "application/json"\n# 发送 JSON POST',
      tags: ['HTTP', 'API', '请求', '下载', 'REST']
    },
    {
      cmd: 'findstr /s /i',
      title: '递归忽略大小写搜索',
      cat: '搜索',
      desc: '在当前目录及子目录的所有匹配文件中搜索字符串，/i 忽略大小写，/n 显示行号。',
      usage: 'findstr /s /i "字符串" *.log',
      example: 'findstr /s /i "error" *.log\nfindstr /s /i /n "timeout" *.txt\nfindstr /s /i /c:"exact phrase" *.*',
      tags: ['findstr', '递归', '忽略大小写', '搜索']
    },
    {
      cmd: 'findstr /r',
      title: '正则搜索',
      cat: '搜索',
      desc: '使用正则表达式匹配文本行，/r 将模式作为正则；语法与常见正则略有差异。',
      usage: 'findstr /r "模式" 文件',
      example: 'findstr /r "^ERROR" app.log\nfindstr /r "[0-9][0-9]*ms" app.log\nfindstr /r /i "warn.*fail" *.log',
      tags: ['findstr', '正则', 'regex', '匹配']
    },
    {
      cmd: 'where /r',
      title: '递归查找文件',
      cat: '搜索',
      desc: '在指定目录树中递归查找匹配的文件路径，适合定位源码或配置。',
      usage: 'where /r <目录> <模式>',
      example: 'where /r C:\\src *.config\nwhere /r . *.log\nwhere /r D:\\data app.exe',
      tags: ['where', '递归', '查找', '路径']
    },
    {
      cmd: 'type | findstr',
      title: '过滤文件内容',
      cat: '文本',
      desc: '用 type 输出文件后通过管道交给 findstr 过滤，快速定位包含关键字的行。',
      usage: 'type <文件> | findstr "关键字"',
      example: 'type app.log | findstr "ERROR"\ntype app.log | findstr /i "timeout"\ntype app.log | findstr /n "WARN"',
      tags: ['type', 'findstr', '管道', '过滤']
    },
    {
      cmd: 'more <文件>',
      title: '分页查看大文件',
      cat: '文本',
      desc: '逐屏显示文件内容，适合快速浏览大日志；按空格翻页、q 退出。',
      usage: 'more <文件>',
      example: 'more app.log\nmore /s config.txt\nmore +100 app.log',
      tags: ['more', '分页', '查看', '大文件']
    },
    {
      cmd: 'Get-Content -Tail',
      title: '读取文件末尾',
      cat: '文本',
      desc: 'PowerShell 读取文件最后 N 行，-Wait 可持续跟踪新增内容，类似 tail -f。',
      usage: 'Get-Content <文件> -Tail N [-Wait]',
      example: 'Get-Content app.log -Tail 50\nGet-Content app.log -Tail 20 -Wait\nGet-Content app.log -Tail 100 | Select-String "ERROR"',
      tags: ['Get-Content', 'Tail', '日志', '跟踪']
    },
    {
      cmd: 'diskpart list disk',
      title: '列出磁盘',
      cat: '磁盘',
      desc: '在 diskpart 中列出物理磁盘及容量，选择磁盘前先用它确认编号。',
      usage: 'diskpart → list disk',
      example: 'diskpart\nlist disk\nselect disk 1\nlist partition\nexit',
      tags: ['diskpart', '磁盘', '列表', '分区']
    },
    {
      cmd: 'chkdsk /f',
      title: '检查并修复磁盘',
      cat: '磁盘',
      desc: '修复文件系统错误；系统盘被占用时会提示计划在下次启动时执行。',
      usage: 'chkdsk <卷:> /f',
      example: 'chkdsk D: /f\nchkdsk C: /f /r\nchkdsk D: /f /x',
      tags: ['chkdsk', '修复', '文件系统', '磁盘']
    },
    {
      cmd: 'format /fs:ntfs',
      title: '格式化卷',
      cat: '磁盘',
      desc: '将卷格式化为指定文件系统，会清除数据；/q 快速格式化，/y 跳过确认。',
      usage: 'format <卷:> /fs:<文件系统> [/q] [/y]',
      example: 'format E: /fs:ntfs /q /y\nformat E: /fs:exfat\nformat E: /fs:fat32 /q',
      tags: ['format', '格式化', '文件系统', '危险']
    },
    {
      cmd: 'wmic logicaldisk',
      title: '查看逻辑磁盘',
      cat: '磁盘',
      desc: '通过 WMI 查询盘符、容量和剩余空间，脚本中常用于磁盘容量统计。',
      usage: 'wmic logicaldisk get <属性>',
      example: 'wmic logicaldisk get Name,Size,FreeSpace\nwmic logicaldisk where "DriveType=3" get Name,FreeSpace\nwmic logicaldisk get Caption,FileSystem',
      tags: ['wmic', '磁盘', '容量', '逻辑盘']
    },
    {
      cmd: 'sc query',
      title: '查询服务状态',
      cat: '服务',
      desc: '查询指定服务或全部服务的运行状态，state= all 可列出所有服务。',
      usage: 'sc query [服务名 | state= all]',
      example: 'sc query\nsc query Spooler\nsc query state= all\nsc qc Spooler',
      tags: ['sc', 'query', '服务', '状态']
    },
    {
      cmd: 'sc config',
      title: '修改服务配置',
      cat: '服务',
      desc: '修改服务的启动类型、可执行路径、显示名等；start= auto|demand|disabled。',
      usage: 'sc config <服务名> start= <auto|demand|disabled>',
      example: 'sc config Spooler start= auto\nsc config MySvc binPath= "C:\\svc\\app.exe"\nsc config MySvc start= demand',
      tags: ['sc', 'config', '启动类型', '服务']
    },
    {
      cmd: 'sc create',
      title: '创建服务',
      cat: '服务',
      desc: '注册新的 Windows 服务；binPath 需指向可执行文件，注意等号后要有空格。',
      usage: 'sc create <服务名> binPath= "<路径>" start= auto',
      example: 'sc create MySvc binPath= "C:\\svc\\app.exe" start= auto\nsc create MySvc binPath= "C:\\svc\\app.exe" DisplayName= "My Service"\nsc delete MySvc',
      tags: ['sc', 'create', '服务', '注册']
    },
    {
      cmd: 'net start',
      title: '启动服务',
      cat: '服务',
      desc: '启动指定服务或列出已启动服务；服务名需与服务控制器中的名称一致。',
      usage: 'net start [服务名]',
      example: 'net start\nnet start Spooler\nnet start "Print Spooler"',
      tags: ['net', 'start', '启动', '服务']
    },
    {
      cmd: 'net stop',
      title: '停止服务',
      cat: '服务',
      desc: '停止正在运行的服务，依赖该服务的其他服务可能一并停止，需管理员权限。',
      usage: 'net stop <服务名>',
      example: 'net stop Spooler\nnet stop "Windows Update"\nnet stop Spooler /y',
      tags: ['net', 'stop', '停止', '服务']
    },
    {
      cmd: 'tasklist /fi',
      title: '按条件筛选进程',
      cat: '进程',
      desc: '用筛选器按映像名、PID、内存等过滤进程列表，条件需加引号。',
      usage: 'tasklist /fi "条件"',
      example: 'tasklist /fi "IMAGENAME eq chrome.exe"\ntasklist /fi "PID eq 1234"\ntasklist /fi "MEMUSAGE gt 100000" /v',
      tags: ['tasklist', 'fi', '筛选', '进程']
    },
    {
      cmd: 'taskkill /f /pid',
      title: '按 PID 强制结束',
      cat: '进程',
      desc: '按进程 ID 强制结束进程，/t 同时结束子进程；操作前确认 PID。',
      usage: 'taskkill /f /pid <PID> [/t]',
      example: 'taskkill /f /pid 1234\ntaskkill /f /pid 1234 /t\ntaskkill /f /im chrome.exe',
      tags: ['taskkill', 'pid', '强制', '结束进程']
    },
    {
      cmd: 'Get-Process',
      title: '查看进程信息',
      cat: '进程',
      desc: 'PowerShell 获取进程对象，可按名称/ID 筛选并排序查看 CPU、内存。',
      usage: 'Get-Process [名称] [-Id PID]',
      example: 'Get-Process\nGet-Process -Name chrome\nGet-Process | Sort-Object CPU -Descending | Select-Object -First 10\nGet-Process -Id 1234',
      tags: ['Get-Process', '进程', 'CPU', '内存']
    },
    {
      cmd: 'net user add',
      title: '创建本地用户',
      cat: '用户',
      desc: '创建本地用户并设置密码，/add 表示新增；密码策略可能限制简单密码。',
      usage: 'net user <用户名> <密码> /add',
      example: 'net user alice P@ssw0rd /add\nnet user alice P@ssw0rd /add /fullname:"Alice"\nnet user alice /active:yes',
      tags: ['net user', 'add', '创建用户', '账户']
    },
    {
      cmd: 'net localgroup add',
      title: '添加用户到本地组',
      cat: '用户',
      desc: '把用户加入本地组（如 Administrators），/add 表示添加成员。',
      usage: 'net localgroup <组名> <用户名> /add',
      example: 'net localgroup Administrators alice /add\nnet localgroup "Remote Desktop Users" alice /add\nnet localgroup Administrators',
      tags: ['net localgroup', '组', '成员', '管理员']
    },
    {
      cmd: 'whoami /priv',
      title: '查看当前令牌权限',
      cat: '用户',
      desc: '列出当前用户令牌中的特权（如 SeDebugPrivilege），排查提权与权限问题。',
      usage: 'whoami /priv',
      example: 'whoami /priv\nwhoami /groups\nwhoami /all',
      tags: ['whoami', 'priv', '特权', '令牌']
    },
    {
      cmd: 'runas /user',
      title: '以指定用户运行',
      cat: '用户',
      desc: '以另一账户身份启动程序，会提示输入密码；不能直接传递 UAC 提升。',
      usage: 'runas /user:<用户> <程序>',
      example: 'runas /user:Administrator cmd\nrunas /user:DOMAIN\\alice notepad\nrunas /user:Administrator "mmc.exe"',
      tags: ['runas', '用户', '身份', '运行']
    },
    {
      cmd: 'robocopy /mir',
      title: '镜像同步目录',
      cat: '文件',
      desc: '镜像源目录到目标，会删除目标中源不存在的内容，执行前务必确认路径。',
      usage: 'robocopy <源> <目标> /MIR',
      example: 'robocopy C:\\src D:\\dst /MIR\nrobocopy C:\\src D:\\dst /MIR /Z /R:3 /W:5\nrobocopy C:\\src D:\\dst /MIR /XD node_modules /LOG:C:\\mirror.log',
      tags: ['robocopy', 'mir', '镜像', '同步']
    },
    {
      cmd: 'robocopy /move',
      title: '移动文件并删除源',
      cat: '文件',
      desc: '/MOV 移动文件（复制成功后删除源），/MOVE 连目录一起移动；适合迁移数据。',
      usage: 'robocopy <源> <目标> /MOVE',
      example: 'robocopy C:\\old D:\\new /MOVE\nrobocopy C:\\old D:\\new /MOV\nrobocopy C:\\old D:\\new /E /MOVE /MT:8',
      tags: ['robocopy', 'move', '移动', '迁移']
    },
    {
      cmd: 'xcopy /s /e',
      title: '复制目录树',
      cat: '文件',
      desc: '/s 复制子目录（不含空目录），/e 包含空目录，/i 目标视为目录，/y 覆盖不提示。',
      usage: 'xcopy <源> <目标> /s /e /i /y',
      example: 'xcopy src dst /s /e /i /y\nxcopy src dst /s /e /h /y\nxcopy src dst /d /y',
      tags: ['xcopy', '递归', '目录', '复制']
    },
    {
      cmd: 'mklink',
      title: '创建符号链接',
      cat: '文件',
      desc: '创建文件或目录符号链接/硬链接；目录符号链接需 /d，创建链接通常需要管理员或开发者模式。',
      usage: 'mklink [/d] <链接> <目标>',
      example: 'mklink link.txt C:\\data\\real.txt\nmklink /d C:\\link D:\\target\nmklink /h hard.txt C:\\data\\real.txt\nmklink /j C:\\junction D:\\target',
      tags: ['mklink', '符号链接', '软链接', 'junction']
    },
    {
      cmd: 'takeown',
      title: '获取文件所有权',
      cat: '文件',
      desc: '把文件或目录的所有权转移给当前用户或指定用户，常与 icacls 配合修复权限。',
      usage: 'takeown /f <路径> [/r] [/a]',
      example: 'takeown /f C:\\locked\\file.txt\ntakeown /f C:\\locked /r /d y\ntakeown /f C:\\locked /r /a',
      tags: ['takeown', '所有权', '权限', 'NTFS']
    },
    {
      cmd: 'icacls grant',
      title: '授予 NTFS 权限',
      cat: '文件',
      desc: '用 icacls /grant 给用户或组授予权限，/t 递归，/q 安静模式；权限级别如 F、M、RX。',
      usage: 'icacls <路径> /grant <用户>:<权限> [/t]',
      example: 'icacls C:\\data /grant alice:(OI)(CI)M /t\nicacls C:\\data /grant Users:(RX) /t\nicacls C:\\data /grant alice:F',
      tags: ['icacls', 'grant', '权限', 'ACL']
    },
    {
      cmd: 'reg add',
      title: '新增或修改注册表值',
      cat: '注册表',
      desc: '在注册表中新增键或值，/v 值名、/t 类型、/d 数据、/f 覆盖不提示。',
      usage: 'reg add <键路径> /v <值名> /t <类型> /d <数据> /f',
      example: 'reg add "HKCU\\Software\\MyApp" /v Theme /t REG_SZ /d dark /f\nreg add "HKLM\\Software\\MyApp" /v Enabled /t REG_DWORD /d 1 /f\nreg add "HKCU\\Software\\MyApp" /v Debug /t REG_DWORD /d 0 /f',
      tags: ['reg', 'add', '注册表', '写入']
    },
    {
      cmd: 'reg query',
      title: '查询注册表',
      cat: '注册表',
      desc: '读取注册表键或值，/s 递归查询子键，/v 查询指定值。',
      usage: 'reg query <键路径> [/v <值名>] [/s]',
      example: 'reg query "HKCU\\Software\\MyApp"\nreg query "HKLM\\Software\\Microsoft\\Windows\\CurrentVersion" /v ProgramFilesDir\nreg query "HKLM\\Software" /s /f "MyApp"',
      tags: ['reg', 'query', '注册表', '读取']
    },
    {
      cmd: 'assoc',
      title: '查看或修改文件关联',
      cat: '注册表',
      desc: '查看扩展名与文件类型的关联（如 .txt=txtfile），修改会影响双击打开方式。',
      usage: 'assoc [.扩展名[=文件类型]]',
      example: 'assoc\nassoc .txt\nassoc .log=txtfile\nassoc .txt=',
      tags: ['assoc', '文件关联', '扩展名', '类型']
    },
    {
      cmd: 'ftype',
      title: '查看或修改文件类型命令',
      cat: '注册表',
      desc: '查看或设置文件类型对应的打开命令，通常与 assoc 配合自定义打开方式。',
      usage: 'ftype [文件类型[=命令]]',
      example: 'ftype\nftype txtfile\nftype txtfile=notepad.exe "%1"\nftype mytype="C:\\tools\\viewer.exe" "%1"',
      tags: ['ftype', '文件类型', '打开方式', '关联']
    },
    {
      cmd: 'setx /m',
      title: '设置系统级环境变量',
      cat: '系统',
      desc: '/m 写入系统变量（需管理员），影响所有用户；不加 /m 则写入当前用户变量。',
      usage: 'setx <变量> <值> [/m]',
      example: 'setx JAVA_HOME "C:\\Program Files\\Java\\jdk-21" /m\nsetx MY_VAR "hello" /m\nsetx PATH "%PATH%;C:\\tools" /m',
      tags: ['setx', '环境变量', '系统', '持久化']
    },
    {
      cmd: 'wsl',
      title: '运行 WSL',
      cat: '系统',
      desc: '启动或管理 Windows Subsystem for Linux，可直接执行 Linux 命令或进入发行版。',
      usage: 'wsl [命令] [选项]',
      example: 'wsl\nwsl -l -v\nwsl ls -la\nwsl -d Ubuntu -- uname -a\nwsl --shutdown',
      tags: ['wsl', 'Linux', '子系统', '发行版']
    },
    {
      cmd: 'winget',
      title: 'Windows 包管理器',
      cat: '系统',
      desc: '搜索、安装、升级和卸载软件，适合脚本化部署常用工具。',
      usage: 'winget <search|install|upgrade|uninstall> [包名]',
      example: 'winget search git\nwinget install Git.Git\nwinget upgrade --all\nwinget uninstall Git.Git',
      tags: ['winget', '包管理', '安装', '升级']
    },
    {
      cmd: 'choco',
      title: 'Chocolatey 包管理器',
      cat: '系统',
      desc: '社区包管理器，需先安装 Chocolatey；常用 install/upgrade/list 管理软件。',
      usage: 'choco <install|upgrade|list> [包名]',
      example: 'choco install git -y\nchoco upgrade all -y\nchoco list --local-only',
      tags: ['choco', 'chocolatey', '包管理', '安装']
    },
    {
      cmd: 'Get-ChildItem -Recurse',
      title: '递归列出文件',
      cat: 'PowerShell',
      desc: '递归遍历目录，可配合 -Filter、-Include、-Exclude 精确筛选。',
      usage: 'Get-ChildItem <路径> -Recurse [-Filter <模式>]',
      example: 'Get-ChildItem -Recurse -Filter *.log\nGet-ChildItem C:\\src -Recurse -Include *.ps1,*.psm1\nGet-ChildItem -Recurse -File | Measure-Object Length -Sum',
      tags: ['Get-ChildItem', '递归', '文件', '筛选']
    },
    {
      cmd: 'Where-Object',
      title: '按条件过滤对象',
      cat: 'PowerShell',
      desc: '在管道中按属性条件过滤对象，别名 where/?；支持比较和脚本块。',
      usage: '<对象> | Where-Object { <条件> }',
      example: 'Get-Process | Where-Object { $_.CPU -gt 100 }\nGet-ChildItem | Where-Object Length -gt 1MB\nGet-Service | Where-Object Status -eq "Running"',
      tags: ['Where-Object', '过滤', '管道', '条件']
    },
    {
      cmd: 'ForEach-Object',
      title: '逐项处理对象',
      cat: 'PowerShell',
      desc: '对管道中的每个对象执行脚本块，别名 foreach/%；常用于批量操作。',
      usage: '<对象> | ForEach-Object { <操作> }',
      example: '1..3 | ForEach-Object { "item $_" }\nGet-ChildItem *.log | ForEach-Object { $_.Name }\nGet-Process | ForEach-Object { $_.ProcessName }',
      tags: ['ForEach-Object', '循环', '管道', '批量']
    },
    {
      cmd: 'Measure-Object',
      title: '统计数量与聚合',
      cat: 'PowerShell',
      desc: '统计对象数量、求和、平均、最大最小，常用于文件大小或日志行数统计。',
      usage: '<对象> | Measure-Object [属性] [-Sum] [-Average]',
      example: 'Get-ChildItem | Measure-Object\nGet-ChildItem -Recurse -File | Measure-Object Length -Sum\nGet-Content app.log | Measure-Object -Line',
      tags: ['Measure-Object', '统计', '求和', '计数']
    },
    {
      cmd: 'Export-Csv',
      title: '导出为 CSV',
      cat: 'PowerShell',
      desc: '把对象导出为 CSV 文件，-NoTypeInformation 去掉类型头，便于 Excel 或脚本处理。',
      usage: '<对象> | Export-Csv <文件> -NoTypeInformation [-Encoding UTF8]',
      example: 'Get-Process | Export-Csv procs.csv -NoTypeInformation\nGet-Service | Export-Csv svc.csv -NoTypeInformation -Encoding UTF8\nGet-ChildItem | Select-Object Name,Length | Export-Csv files.csv -NoTypeInformation',
      tags: ['Export-Csv', 'CSV', '导出', '报表']
    },
    {
      cmd: 'ConvertTo-Json',
      title: '转换为 JSON',
      cat: 'PowerShell',
      desc: '把对象序列化为 JSON，-Depth 控制嵌套深度，调用 API 前常用。',
      usage: '<对象> | ConvertTo-Json [-Depth N]',
      example: 'Get-Process | Select-Object -First 1 | ConvertTo-Json\n@{ name="web"; port=80 } | ConvertTo-Json\nGet-ChildItem | Select-Object Name,Length | ConvertTo-Json -Depth 3',
      tags: ['ConvertTo-Json', 'JSON', '序列化', 'API']
    },
    {
      cmd: 'Invoke-RestMethod -Method',
      title: '发送 REST 请求',
      cat: 'PowerShell',
      desc: '指定 HTTP 方法调用 API，自动解析 JSON 响应；-Body 常配合 ConvertTo-Json。',
      usage: 'Invoke-RestMethod -Method <GET|POST|PUT|DELETE> -Uri <URL> [-Body <数据>]',
      example: 'Invoke-RestMethod -Method Get -Uri https://api.example.com/users\nInvoke-RestMethod -Method Post -Uri https://api.example.com/users -Body (@{name="a"} | ConvertTo-Json) -ContentType "application/json"\nInvoke-RestMethod -Method Delete -Uri https://api.example.com/users/1',
      tags: ['Invoke-RestMethod', 'REST', 'HTTP', 'API']
    },
    {
      cmd: 'Start-Process',
      title: '启动进程',
      cat: 'PowerShell',
      desc: '启动新进程，可指定参数、工作目录、窗口样式，-Wait 等待结束，-Verb RunAs 请求提权。',
      usage: 'Start-Process <程序> [-ArgumentList <参数>] [-Wait]',
      example: 'Start-Process notepad\nStart-Process powershell -ArgumentList "-NoProfile","-Command","Get-Date"\nStart-Process setup.exe -Wait\nStart-Process powershell -Verb RunAs',
      tags: ['Start-Process', '启动', '进程', '提权']
    },
    {
      cmd: 'chcp',
      title: '查看或切换代码页',
      cat: '系统',
      desc: 'chcp 显示或设置控制台代码页（code page），影响中文等非 ASCII 字符的显示与输入。简体中文 Windows 的 ANSI 代码页通常是 936（GBK），UTF-8 是 65001。切换只对当前控制台窗口有效，关闭即失效；脚本中切换 UTF-8 可避免中文乱码，但也要注意部分老程序在 65001 下字体或输入异常。',
      usage: 'chcp [代码页]',
      example: 'chcp\n# 查看当前代码页\n\nchcp 65001\n# 切换为 UTF-8（解决乱码常用）\n\nchcp 936\n# 切回简体中文 GBK\n\nchcp 65001 >nul && type utf8.txt\n# 临时切 UTF-8 后再输出文件，避免提示信息干扰',
      tags: ['代码页', '编码', 'UTF-8', '乱码', 'chcp']
    },
    {
      cmd: 'title',
      title: '设置窗口标题',
      cat: '系统',
      desc: 'title 修改当前 CMD 控制台窗口的标题栏文字，常用于批处理中标识正在执行的任务或环境，避免开多个窗口时分不清。只影响当前窗口，不持久保存。PowerShell 中对应 $Host.UI.RawUI.WindowTitle。',
      usage: 'title <标题文字>',
      example: 'title 生产部署 - 请勿关闭\n# 设置窗口标题\n\ntitle %COMPUTERNAME% - 运维终端\n# 用环境变量拼标题\n\ntitle\n# 不带参数在当前实现中通常不改变标题（视版本）\n\ntitle Build %DATE% %TIME%\n# 显示构建时间，便于区分多个窗口',
      tags: ['窗口', '标题', '批处理', 'title']
    },
    {
      cmd: 'color',
      title: '设置控制台前景/背景色',
      cat: '系统',
      desc: 'color 设置 CMD 控制台的文字与背景颜色，参数为两位十六进制：第一位背景、第二位前景。0 黑、1 蓝、2 绿、3 青、4 红、5 紫、6 黄、7 白、8-15 为对应亮色。color 07 恢复默认黑底白字；不带参数显示当前配色。只影响当前窗口，误设成同色可先用 color 07 恢复。',
      usage: 'color [背景][前景]',
      example: 'color\n# 显示当前配色\n\ncolor 0A\n# 黑底亮绿（经典终端配色）\n\ncolor 1F\n# 蓝底亮白\n\ncolor 07\n# 恢复默认黑底白字\n\ncolor 4E\n# 红底黄字，用于醒目警示窗口',
      tags: ['颜色', '控制台', '配色', 'color']
    },
    {
      cmd: 'choice',
      title: '交互式选择（批处理）',
      cat: '系统',
      desc: 'choice 在批处理中提示用户按键选择，并通过 errorlevel 返回所选序号（从 1 开始，按选项顺序）。/c 指定候选键、/n 不显示选项列表、/t 超时秒数与 /d 默认选项、/m 自定义提示。没有 choice 的极老系统可用 set /p 代替，但 choice 更适合做 Yes/No 或菜单分支。',
      usage: 'choice [/c 选项] [/n] [/t 秒 /d 默认] [/m 提示]',
      example: 'choice /c YN /m "继续执行吗"\nif errorlevel 2 goto cancel\nif errorlevel 1 goto run\n# Y 返回 1，N 返回 2\n\nchoice /c 123 /t 10 /d 1 /m "请选择"\n# 10 秒无输入默认选 1\n\nchoice /c YN /n /m "覆盖文件? (Y/N) "\nif errorlevel 2 exit /b\n# 不显示选项列表的简洁写法',
      tags: ['交互', '选择', '批处理', 'errorlevel', 'choice']
    },
    {
      cmd: 'waitfor',
      title: '等待信号同步',
      cat: '系统',
      desc: 'waitfor 通过命名信号在机器之间或本机进程之间做同步：一端 waitfor 阻塞等待，另一端用 waitfor /si 发送信号。常用于批处理编排多台机器、等待某个部署步骤完成。/t 设置超时秒数，超时返回非零。信号名在同一网段内可能被同名信号误触发，命名要有辨识度。',
      usage: 'waitfor [/t 超时秒] 信号名 | waitfor /si 信号名',
      example: 'waitfor /t 300 DeployDone\n# 最多等 300 秒，直到收到 DeployDone 信号\n\nwaitfor /si DeployDone\n# 发送信号，唤醒等待方\n\nstart /b cmd /c "waitfor Ready && echo 收到"\n# 后台等待并打印结果\n\nif errorlevel 1 echo 等待超时\n# 判断是否超时',
      tags: ['同步', '信号', '等待', '批处理', 'waitfor']
    },
    {
      cmd: 'cipher',
      title: 'EFS 文件加密',
      cat: '文件',
      desc: 'cipher 管理 Windows EFS（加密文件系统）：/e 加密、/d 解密、/s:目录 递归处理、/a 只处理文件。/c 查看加密状态。EFS 与用户账户和证书绑定，重装系统或换账户前务必先导出证书，否则数据可能无法恢复。它不同于 BitLocker（整盘加密），只加密指定文件/目录。',
      usage: 'cipher [/e|/d] [/s:目录] [/a] [路径]',
      example: 'cipher /c secret.txt\n# 查看文件是否加密及证书信息\n\ncipher /e /a /s:D:\\private\n# 递归加密目录下的文件\n\ncipher /d /s:D:\\private\n# 递归解密\n\ncipher /x D:\\backup\\efs.bak\n# 备份 EFS 证书与密钥（重要）',
      tags: ['EFS', '加密', '解密', '证书', 'cipher']
    },
    {
      cmd: 'certutil',
      title: '证书与哈希工具',
      cat: '系统',
      desc: 'certutil 是 Windows 内置的证书管理工具，也常被用来计算文件哈希：-hashfile 文件 算法（MD5/SHA1/SHA256）。证书相关：-store 查看证书库、-dump 导出、-addstore 导入、-urlcache -split -f 下载文件。它能做 base64 编解码（-encode/-decode）。计算哈希用于校验下载完整性非常实用，且无需额外安装。',
      usage: 'certutil [-hashfile 文件 算法 | -store | -addstore 库 证书 | -encode/-decode]',
      example: 'certutil -hashfile setup.exe SHA256\n# 计算文件 SHA-256 校验值\n\ncertutil -hashfile data.iso MD5\n# 计算 MD5（兼容旧校验值）\n\ncertutil -store My\n# 查看“个人”证书库\n\ncertutil -addstore Root ca.cer\n# 把证书导入“受信任的根证书颁发机构”\n\ncertutil -urlcache -split -f https://example.com/a.zip a.zip\n# 用 certutil 下载文件',
      tags: ['证书', '哈希', 'SHA256', '校验', 'certutil']
    },
    {
      cmd: 'bitsadmin',
      title: '后台智能传输（BITS）',
      cat: '网络',
      desc: 'bitsadmin 管理 BITS（后台智能传输服务）下载/上传任务，特点是断点续传、限速、后台运行，重启后可继续。旧语法：/transfer 任务名 URL 目标文件、/monitor 跟踪进度、/complete 完成、/cancel 取消。新系统更推荐 PowerShell 的 Start-BitsTransfer，bitsadmin 在新版 Windows 中已标记弃用但仍可用。',
      usage: 'bitsadmin /transfer 任务名 URL 目标文件 | /monitor | /cancel 任务名',
      example: 'bitsadmin /transfer myjob https://example.com/big.iso D:\\big.iso\n# 创建并执行下载任务\n\nbitsadmin /monitor\n# 实时查看所有任务进度\n\nbitsadmin /list /allusers\n# 列出所有用户的任务\n\nbitsadmin /cancel myjob\n# 取消指定任务\n\nStart-BitsTransfer -Source https://example.com/a.zip -Destination D:\\a.zip\n# PowerShell 中的现代替代写法',
      tags: ['下载', '后台传输', '断点续传', 'BITS', 'bitsadmin']
    },
    {
      cmd: 'wevtutil',
      title: '事件日志命令行管理',
      cat: '系统',
      desc: 'wevtutil 查询、导出、清空 Windows 事件日志。el 列出日志、qe 查询事件（可用 /q:"*[System[(Level=1)]]" 过滤）、epl 导出为 evtx、cl 清空（不可恢复）、gli 查看日志配置。排查蓝屏、服务崩溃、登录失败时很有用；导出后用事件查看器打开分析。清空审计日志会影响取证，生产环境慎用。',
      usage: 'wevtutil {el|qe|epl|cl|gli} [日志名] [选项]',
      example: 'wevtutil el\n# 列出所有事件日志名称\n\nwevtutil qe System /c:20 /rd:true /f:text\n# 最近 20 条系统日志（文本格式）\n\nwevtutil qe Security /q:"*[System[(EventID=4625)]]" /f:text\n# 查询登录失败事件\n\nwevtutil epl System D:\\logs\\system.evtx\n# 导出系统日志\n\nwevtutil cl Application\n# 清空应用程序日志（谨慎）',
      tags: ['事件日志', 'evtx', '审计', '排障', 'wevtutil']
    },
    {
      cmd: 'gpupdate',
      title: '刷新组策略',
      cat: '系统',
      desc: 'gpupdate 强制立即应用组策略，/force 重新应用所有设置（而不只是有变化的），/target:user|computer 只刷新用户或计算机策略，/logoff 与 /boot 在需要时提示注销或重启。修改域策略或本地策略后，等待默认刷新周期太久时用它立即生效。部分策略（如软件安装、驱动）仍需重启。',
      usage: 'gpupdate [/force] [/target:user|computer] [/logoff] [/boot]',
      example: 'gpupdate /force\n# 立即重新应用全部组策略\n\ngpupdate /target:computer /force\n# 只刷新计算机策略\n\ngpupdate /force /logoff\n# 刷新后若需要则注销\n\ngpupdate /force /boot\n# 刷新后若需要则重启',
      tags: ['组策略', 'GPO', '刷新', '域', 'gpupdate']
    },
    {
      cmd: 'gpresult',
      title: '查看组策略应用结果',
      cat: '系统',
      desc: 'gpresult 报告当前用户/计算机实际应用了哪些组策略，以及策略来自哪个 GPO。/r 生成摘要，/h 输出 HTML 报告（最直观），/v 详细模式，/scope:user|computer 限定范围。排查“策略为什么没生效”时先看 gpresult，确认策略是否被拒绝、被后面的 GPO 覆盖。',
      usage: 'gpresult [/r | /h 报告.html] [/v] [/scope:user|computer]',
      example: 'gpresult /r\n# 查看应用的策略摘要\n\ngpresult /h report.html\n# 生成完整 HTML 报告并用浏览器打开\n\ngpresult /r /scope:computer\n# 只看计算机策略\n\ngpresult /v /scope:user\n# 用户策略的详细结果（含被拒绝的 GPO）',
      tags: ['组策略', 'GPO', '排查', '报告', 'gpresult']
    },
    {
      cmd: 'ssh',
      title: 'OpenSSH 客户端',
      cat: '网络',
      desc: 'Windows 10/11 与 Server 2019+ 自带 OpenSSH 客户端，用法与 Linux 一致。-p 端口、-i 私钥、-L 本地端口转发、-D 动态代理、-J 跳板机。配置文件在 %USERPROFILE%\\.ssh\\config，可定义主机别名与密钥。首次连接会提示确认主机指纹；密钥登录前需把公钥放到服务端 authorized_keys。',
      usage: 'ssh [-p 端口] [-i 私钥] [用户@]主机 [命令]',
      example: 'ssh user@192.168.1.10\n# 登录远程主机\n\nssh -p 2222 -i C:\\Users\\me\\.ssh\\id_ed25519 user@host\n# 指定端口与私钥\n\nssh -L 8080:localhost:80 user@host\n# 本地 8080 转发到远端 80\n\nssh -J jump@bastion user@internal\n# 经跳板机连接内网主机\n\nssh user@host "df -h"\n# 远程执行单条命令并返回',
      tags: ['SSH', '远程', '登录', '密钥', 'OpenSSH']
    },
    {
      cmd: 'scp',
      title: '安全复制文件（SCP）',
      cat: '网络',
      desc: 'scp 基于 SSH 在本地与远程之间复制文件或目录，语法与 cp 类似但主机用 冒号 分隔。-r 递归复制目录、-P 指定端口（注意大写）、-i 指定私钥、-C 压缩传输。新版 OpenSSH 默认走 SFTP 协议。大量文件或需要断点续传时，rsync 更合适，但 Windows 默认不带 rsync。',
      usage: 'scp [-r] [-P 端口] [-i 私钥] 源 目标',
      example: 'scp .\\app.zip user@host:/opt/app/\n# 上传文件到远端目录\n\nscp user@host:/var/log/app.log .\\\n# 下载远端文件到当前目录\n\nscp -r .\\dist user@host:/var/www/\n# 递归上传整个目录\n\nscp -P 2222 -i C:\\Users\\me\\.ssh\\id_ed25519 a.txt user@host:~/\n# 指定端口与私钥\n\nscp user@host:"/path/with space/*.log" .\\logs\\\n# 远端路径含空格时用引号包住',
      tags: ['SCP', '复制', '上传', '下载', 'SSH']
    },
    {
      cmd: 'net share',
      title: '管理共享文件夹',
      cat: '网络',
      desc: 'net share 查看、创建、删除 SMB 共享。不带参数列出共享；共享名=路径 创建；/delete 删除；/grant:用户,权限 授权（如 READ/CHANGE/FULL）。删除共享只是取消共享，不会删除磁盘上的文件。创建共享通常需要管理员权限，且要确认防火墙已放行“文件和打印机共享”。',
      usage: 'net share [共享名=路径 [/grant:用户,权限]] | net share 共享名 /delete',
      example: 'net share\n# 列出当前所有共享\n\nnet share docs=D:\\share\\docs /grant:alice,READ\n# 创建只读共享\n\nnet share team=D:\\share\\team /grant:Everyone,CHANGE\n# 创建可写共享（权限从宽需谨慎）\n\nnet share docs /delete\n# 删除共享（不删除文件）\n\nnet share docs /delete /y\n# 直接删除不提示',
      tags: ['共享', 'SMB', '文件共享', 'net share']
    },
    {
      cmd: 'net view',
      title: '浏览网络中的计算机/共享',
      cat: '网络',
      desc: 'net view 查看网络中的计算机、某台主机的共享资源或域内主机。不带参数列出当前域/工作组内的计算机（依赖网络浏览或 WS-Discovery，现代网络常因禁用 SMBv1 而列表为空）。\\\\主机 查看其共享，/domain 查看域。列表为空不代表网络不通，更可靠的是直接访问 \\\\主机\\共享 或用 ping、Test-NetConnection 验证。',
      usage: 'net view [\\\\主机 | /domain[:域名]]',
      example: 'net view\n# 列出当前工作组/域内的计算机\n\nnet view \\\\fileserver\n# 查看指定主机的共享列表\n\nnet view /domain\n# 列出所有域\n\nnet view /domain:corp\n# 查看指定域内的计算机\n\nnet use Z: \\\\fileserver\\docs\n# 映射共享为盘符（配合使用）',
      tags: ['网络浏览', '共享', 'SMB', '工作组', 'net view']
    },
    {
      cmd: 'net config',
      title: '查看/设置工作站服务配置',
      cat: '网络',
      desc: 'net config 查看或修改工作站（workstation）与服务器（server）服务参数。server /SRVCOMMENT 设置服务器注释，/AUTODISCONNECT 空闲断开分钟数，workstation /CHARCOUNT 与 /CHARTIME 控制字符缓冲。多数参数需重启服务才生效。日常排障更常用 net config workstation 查看当前登录域、计算机名与登录信息。',
      usage: 'net config [workstation|server] [选项]',
      example: 'net config workstation\n# 查看工作站配置与登录信息\n\nnet config server\n# 查看服务器服务配置\n\nnet config server /SRVCOMMENT:"文件服务器"\n# 设置服务器注释（需管理员）\n\nnet config server /AUTODISCONNECT:15\n# 空闲 15 分钟断开会话（需重启服务）',
      tags: ['网络配置', 'workstation', 'server', 'net config']
    },
    {
      cmd: 'reg delete',
      title: '删除注册表键或值',
      cat: '注册表',
      desc: 'reg delete 删除注册表键或值。/v 删除指定值，/ve 删除默认值，/va 删除某键下全部值，/f 不提示确认。不带 /v 且不指定 /va 时删除整个键（含子键）。删除 HKLM 下的项通常需要管理员权限；误删可能影响系统或软件，操作前先用 reg export 备份。',
      usage: 'reg delete <键路径> [/v 值名 | /ve | /va] [/f]',
      example: 'reg delete "HKCU\\Software\\MyApp" /v Theme /f\n# 删除指定值\n\nreg delete "HKCU\\Software\\MyApp" /ve /f\n# 删除默认值\n\nreg delete "HKCU\\Software\\MyApp" /va /f\n# 删除该键下所有值（保留键）\n\nreg delete "HKCU\\Software\\OldApp" /f\n# 删除整个键及其子键\n\nreg export "HKCU\\Software\\MyApp" backup.reg\n# 删除前先备份',
      tags: ['reg', 'delete', '注册表', '删除']
    },
    {
      cmd: 'reg export',
      title: '导出注册表',
      cat: '注册表',
      desc: 'reg export 把指定键（含子键）导出为 .reg 文件，便于备份或迁移。/y 覆盖已存在的文件。导出的是键下所有值；恢复用 reg import。系统级备份也可用 reg export HKLM\\... 分项导出。注意导出的 .reg 含明文数据，妥善保管。',
      usage: 'reg export <键路径> <文件.reg> [/y]',
      example: 'reg export "HKCU\\Software\\MyApp" myapp.reg\n# 导出用户配置\n\nreg export "HKLM\\Software\\MyApp" myapp.reg /y\n# 导出并覆盖已有备份\n\nreg export "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" run.reg\n# 备份开机自启项\n\nreg export "HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip" tcpip.reg\n# 备份网络配置',
      tags: ['reg', 'export', '注册表', '备份', '导出']
    },
    {
      cmd: 'reg import',
      title: '导入注册表',
      cat: '注册表',
      desc: 'reg import 把 .reg 文件内容合并进注册表，对应文件右键“合并”。导入会直接修改现有键值，可能覆盖同名项；写入 HKLM 需管理员权限。导入前建议先 reg export 备份目标键，便于回滚。远程注册表服务未启动或权限不足时会失败。',
      usage: 'reg import <文件.reg>',
      example: 'reg import myapp.reg\n# 导入注册表文件\n\nreg import settings.reg\n# 应用设置（建议先备份相关键）\n\nreg export "HKCU\\Software\\MyApp" before.reg\nreg import myapp.reg\n# 先备份再导入，便于对比回滚',
      tags: ['reg', 'import', '注册表', '恢复', '导入']
    },
    {
      cmd: 'start /b',
      title: '后台启动程序（不新开窗口）',
      cat: '进程',
      desc: 'start /b 在当前控制台后台启动程序，不新建窗口，输出会混入当前控制台。适合批处理中并行启动多个任务；配合 /wait 可等待完成。注意 /b 并不真正脱离父进程，关闭父窗口时子进程可能受影响。需要完全独立运行可用 start "" 或计划任务。',
      usage: 'start /b [选项] 程序 [参数]',
      example: 'start /b notepad.exe\n# 后台启动记事本，不弹新窗口\n\nstart /b /wait build.bat\n# 后台启动并等待其结束\n\nstart /b cmd /c "ping 127.0.0.1 -n 60 >nul"\n# 后台延时 60 秒\n\nstart /b python server.py > server.log 2>&1\n# 后台运行服务并把输出写入日志',
      tags: ['后台', '启动', '批处理', 'start', '不阻塞']
    },
    {
      cmd: 'defrag',
      title: '磁盘碎片整理/优化',
      cat: '磁盘',
      desc: 'defrag 对机械硬盘做碎片整理，对 SSD 执行 TRIM/优化（并非真的“整理”）。/C 处理所有卷、/O 按介质类型优化（推荐）、/A 只分析、/V 详细输出、/U 显示进度。SSD 频繁整理无益且增加写入，Windows 会自动调度。可配合 Optimize-Volume 使用，图形界面在“碎片整理和优化驱动器”。',
      usage: 'defrag <卷> [/O] [/A] [/V] [/U]',
      example: 'defrag C: /A\n# 只分析 C 盘碎片情况\n\ndefrag C: /O\n# 按介质类型优化（HDD 整理、SSD 发 TRIM）\n\ndefrag /C /O /U\n# 优化所有卷并显示进度\n\ndefrag C: /V\n# 详细模式输出',
      tags: ['碎片', '整理', '优化', 'TRIM', 'defrag']
    },
    {
      cmd: 'compact',
      title: 'NTFS 文件压缩',
      cat: '磁盘',
      desc: 'compact 查看或设置 NTFS 压缩属性（与 zip 不同，是文件系统级透明压缩）。/c 压缩、/u 解压、/s:目录 递归、/a 只处理文件、/f 强制压缩已标记但未压缩的文件、/i 忽略错误。适合压缩日志、归档等不常改的大文本；对已压缩格式（jpg、zip）基本无效，反而增加 CPU。部分系统文件不能压缩。',
      usage: 'compact [/c|/u] [/s:目录] [/a] [路径]',
      example: 'compact query D:\\archive\\*.log\n# 查看指定文件的压缩状态\n\ncompact /c /s:D:\\archive\n# 递归压缩目录\n\ncompact /u /s:D:\\archive\\*.log\n# 只解压匹配的文件\n\ncompact /c /a /i /s:D:\\logs\n# 递归压缩文件并忽略错误',
      tags: ['压缩', 'NTFS', '磁盘', '空间', 'compact']
    },
    {
      cmd: 'Test-Path',
      title: '检查路径是否存在',
      cat: 'PowerShell',
      desc: 'Test-Path 判断文件、目录、注册表键或驱动器是否存在，返回 True/False。-PathType Leaf 只匹配文件、Container 只匹配目录；-IsValid 只校验路径语法而不要求存在。脚本里做前置判断、避免报错时最常用。',
      usage: 'Test-Path -Path <路径> [-PathType Leaf|Container] [-IsValid]',
      example: 'Test-Path C:\\Windows\\System32\n# 判断路径是否存在\n\nTest-Path D:\\data\\app.log -PathType Leaf\n# 只判断是否为文件\n\nTest-Path C:\\backup -PathType Container\n# 只判断是否为目录\n\nif (-not (Test-Path $dest)) { New-Item -ItemType Directory $dest }\n# 目录不存在则创建\n\nTest-Path "HKLM:\\Software\\MyApp"\n# 检查注册表键',
      tags: ['Test-Path', '路径', '存在', '判断', 'PowerShell']
    },
    {
      cmd: 'Group-Object',
      title: '按属性分组统计',
      cat: 'PowerShell',
      desc: 'Group-Object（别名 group）把对象按属性值分组，输出每组名称与数量，常用于统计日志来源、进程名、扩展名分布。-NoElement 只输出计数不保留成员；-Property 可传多个属性做组合分组；再配合 Sort-Object Count -Descending 找占比最高的组。',
      usage: '<对象> | Group-Object [-Property <属性>] [-NoElement]',
      example: 'Get-Process | Group-Object ProcessName | Sort-Object Count -Descending | Select-Object -First 5\n# 进程数最多的前 5 个名字\n\nGet-ChildItem | Group-Object Extension -NoElement\n# 按扩展名统计文件数量\n\nGet-WinEvent -LogName System -MaxEvents 1000 | Group-Object LevelDisplayName\n# 按事件级别统计\n\nGet-ChildItem | Group-Object {$_.LastWriteTime.ToString("yyyy-MM")}\n# 按月份分组',
      tags: ['Group-Object', '分组', '统计', '管道', 'PowerShell']
    },
    {
      cmd: 'Import-Csv',
      title: '导入 CSV 为对象',
      cat: 'PowerShell',
      desc: 'Import-Csv 把 CSV 文件读成对象，首行作为列名，每行一个对象，便于后续筛选、转换和批量操作。-Delimiter 指定分隔符、-Encoding 指定编码（中文注意用 UTF8）、-Header 为无表头文件自定义列名。配合 ForEach-Object 可批量建用户、发通知。',
      usage: 'Import-Csv <文件> [-Delimiter <字符>] [-Encoding <编码>] [-Header <列名>]',
      example: 'Import-Csv users.csv | Format-Table\n# 预览 CSV 内容\n\nImport-Csv users.csv -Encoding UTF8 | Where-Object Dept -eq "IT"\n# 按列筛选（中文需指定编码）\n\nImport-Csv data.csv -Delimiter ";"\n# 分号分隔的 CSV\n\nImport-Csv users.csv | ForEach-Object { New-ADUser -Name $_.Name -SamAccountName $_.Account }\n# 批量创建 AD 用户',
      tags: ['Import-Csv', 'CSV', '导入', '批量', 'PowerShell']
    },
    {
      cmd: 'ConvertFrom-Json',
      title: '解析 JSON 字符串',
      cat: 'PowerShell',
      desc: 'ConvertFrom-Json 把 JSON 文本转成 PowerShell 对象，之后用点号或索引取值。读取 API 响应、配置文件时常用；配合 Invoke-RestMethod 时通常已自动解析，无需再次转换。-Depth 控制解析深度（较新版本）。注意先确认输入是合法 JSON，否则会直接报错。',
      usage: '<JSON字符串> | ConvertFrom-Json [-Depth N]',
      example: 'Get-Content config.json -Raw | ConvertFrom-Json\n# 读取并解析 JSON 配置文件\n\n(Invoke-WebRequest https://api.example.com/user).Content | ConvertFrom-Json\n# 手动解析响应内容\n\n$j = \'{"name":"web","ports":[80,443]}\' | ConvertFrom-Json\n$j.ports\n# 取嵌套数组\n\nGet-Content app.log | Where-Object { $_ -match "^\\{" } | ForEach-Object { $_ | ConvertFrom-Json }\n# 逐行解析 JSON 日志',
      tags: ['ConvertFrom-Json', 'JSON', '解析', 'API', 'PowerShell']
    },
    {
      cmd: 'Get-EventLog',
      title: '读取经典事件日志',
      cat: 'PowerShell',
      desc: 'Get-EventLog 读取经典 Windows 事件日志（System、Application、Security），可按 -LogName、-Newest、-EntryType、-After/-Before、-InstanceId 筛选。它基于旧的事件日志 API，在新系统上对部分日志支持有限，完整功能推荐 Get-WinEvent。安全日志通常需管理员权限。',
      usage: 'Get-EventLog -LogName <日志名> [-Newest N] [-EntryType Error] [-After 时间]',
      example: 'Get-EventLog -LogName System -Newest 20\n# 最近 20 条系统日志\n\nGet-EventLog -LogName Application -EntryType Error -Newest 10\n# 最近 10 条应用错误\n\nGet-EventLog -LogName System -After (Get-Date).AddHours(-2)\n# 最近 2 小时的系统日志\n\nGet-EventLog -LogName Security -InstanceId 4625 -Newest 5\n# 最近 5 次登录失败（需管理员）',
      tags: ['事件日志', 'Error', '排查', 'Get-EventLog', 'PowerShell']
    },
    {
      cmd: 'Get-WinEvent',
      title: '查询现代事件日志',
      cat: 'PowerShell',
      desc: 'Get-WinEvent 是现代事件日志查询命令，支持 XPath 与哈希表过滤，覆盖 Get-EventLog 不支持的新日志（如 Microsoft-Windows-*）。-LogName 指定日志、-MaxEvents 限制数量、-FilterXPath/-FilterHashtable 精确过滤、-FilterHashtable 可按时段与 ID 查询。排查蓝屏、服务崩溃、计划任务失败首选。',
      usage: 'Get-WinEvent [-LogName <日志>] [-MaxEvents N] [-FilterHashtable @{...}]',
      example: 'Get-WinEvent -LogName System -MaxEvents 20\n# 最近 20 条系统事件\n\nGet-WinEvent -FilterHashtable @{LogName="System"; Id=41; StartTime=(Get-Date).AddDays(-7)}\n# 近 7 天异常关机事件\n\nGet-WinEvent -FilterHashtable @{LogName="Application"; Level=2} -MaxEvents 10\n# 最近 10 条错误级别事件\n\nGet-WinEvent -ListLog * | Where-Object RecordCount -gt 0\n# 列出有内容的日志\n\nGet-WinEvent -LogName Security -MaxEvents 5 | Format-List TimeCreated,Id,Message\n# 详细查看安全事件',
      tags: ['事件日志', 'FilterHashtable', '排障', 'Get-WinEvent', 'PowerShell']
    },
    {
      cmd: 'Out-File',
      title: '输出到文件',
      cat: 'PowerShell',
      desc: 'Out-File 把管道输出写入文件，-Encoding 指定编码、-Append 追加、-Width 控制行宽（避免表格被截断）、-NoClobber 不覆盖已有文件。-Force 可覆盖只读文件。只是把对象转成文本，若后续还要处理对象请用 Export-Csv/ConvertTo-Json；重定向 > 本质也走 Out-File。',
      usage: '<对象> | Out-File <文件> [-Encoding UTF8] [-Append] [-Width N]',
      example: 'Get-Process | Out-File procs.txt\n# 进程列表写入文件\n\nGet-ChildItem -Recurse | Out-File -Encoding UTF8 files.txt\n# 中文安全需显式指定 UTF8\n\n"任务完成 $(Get-Date)" | Out-File -Append run.log\n# 追加日志\n\nGet-Service | Out-File svc.txt -Width 200\n# 加宽避免列被截断\n\nGet-Content a.txt | Out-File b.txt -NoClobber\n# 目标已存在则报错而不覆盖',
      tags: ['Out-File', '输出', '文件', '编码', 'PowerShell']
    },
    {
      cmd: 'Tee-Object',
      title: '同时输出到屏幕与文件',
      cat: 'PowerShell',
      desc: 'Tee-Object（别名 tee）把管道数据一边继续传给后续命令、一边写入文件或变量，适合既要实时看输出又要留档。-FilePath 写文件、-Variable 存入变量、-Append 追加。与 Out-File 的区别是不截断管道，可继续处理。',
      usage: '<对象> | Tee-Object -FilePath <文件> [-Append]',
      example: 'Get-Process | Tee-Object -FilePath procs.txt | Select-Object -First 5\n# 存全部、屏显前 5\n\nGet-ChildItem | Tee-Object -Variable files | Measure-Object\n# 同时存变量并统计\n\nInvoke-WebRequest https://example.com/api | Tee-Object -FilePath resp.txt -Append\n# 追加记录响应\n\n1..10 | Tee-Object -FilePath nums.txt | ForEach-Object { $_ * 2 }\n# 原值存文件，屏幕显示两倍结果',
      tags: ['Tee-Object', '管道', '日志', '输出', 'PowerShell']
    },
    {
      cmd: 'Get-ADUser',
      title: '查询 Active Directory 用户',
      cat: '用户',
      desc: 'Get-ADUser 查询域内用户对象，需安装 RSAT 的 ActiveDirectory 模块并能连到域控。-Identity 按 SAM 名/DN 查单个用户，-Filter 支持复杂条件，-Properties 指定要取出的属性（默认只返回常用字段），-SearchBase 限定 OU。批量导出时配合 -Properties * 或明确列出属性更省时。',
      usage: 'Get-ADUser [-Identity <用户>] [-Filter <条件>] [-Properties <属性>] [-SearchBase <OU>]',
      example: 'Get-ADUser -Identity alice\n# 查询指定用户\n\nGet-ADUser -Filter "Department -eq \'IT\'" -Properties Department,Title\n# 按部门筛选并显示额外属性\n\nGet-ADUser -Filter * -SearchBase "OU=Sales,DC=corp,DC=local"\n# 只查某个 OU 下的用户\n\nGet-ADUser -Filter { Enabled -eq $false } -Properties LastLogonDate\n# 查找已禁用账户\n\nGet-ADUser -Filter * -Properties * | Select-Object Name,SamAccountName | Export-Csv users.csv -NoTypeInformation',
      tags: ['AD', 'Active Directory', '用户', '域', 'Get-ADUser']
    },
    {
      cmd: 'Get-LocalUser',
      title: '查看本地用户账户',
      cat: '用户',
      desc: 'Get-LocalUser（Windows PowerShell 5.1+/PowerShell 7 的 LocalAccounts 模块）列出本地用户及启用状态、上次登录等，无需 AD 环境。-Name 查指定用户；配合 Where-Object 筛选已禁用或从不登录的账户。修改密码、启停账户用 Set-LocalUser，创建用 New-LocalUser。',
      usage: 'Get-LocalUser [-Name <用户名>]',
      example: 'Get-LocalUser\n# 列出所有本地用户\n\nGet-LocalUser -Name Administrator\n# 查看指定账户状态\n\nGet-LocalUser | Where-Object Enabled -eq $false\n# 找出已禁用的账户\n\nGet-LocalUser | Select-Object Name,Enabled,LastLogon\n# 摘要列表\n\nSet-LocalUser -Name guest -PasswordNeverExpires $true\n# 修改账户策略（需管理员）',
      tags: ['本地用户', '账户', '状态', 'Get-LocalUser', 'PowerShell']
    },
    {
      cmd: 'Get-SmbShare',
      title: '查看 SMB 共享',
      cat: '网络',
      desc: 'Get-SmbShare 列出本机（或 -CimSession 指定远程主机）的 SMB 共享，含名称、路径、描述与特殊共享（如 C$、ADMIN$）。-Name 查单个共享；配合 Get-SmbShareAccess 查看权限。相比 net share 输出是对象，便于筛选与导出。',
      usage: 'Get-SmbShare [-Name <共享名>] [-CimSession <会话>]',
      example: 'Get-SmbShare\n# 列出所有共享\n\nGet-SmbShare -Name docs\n# 查看指定共享\n\nGet-SmbShare | Where-Object Name -notlike "*$"\n# 排除管理共享（C$、IPC$ 等）\n\nGet-SmbShare -Name docs | Get-SmbShareAccess\n# 查看该共享的访问权限\n\nGet-SmbShare | Select-Object Name,Path,Description | Export-Csv shares.csv -NoTypeInformation',
      tags: ['SMB', '共享', '权限', 'Get-SmbShare', 'PowerShell']
    },
    {
      cmd: 'New-SmbShare',
      title: '创建 SMB 共享',
      cat: '网络',
      desc: 'New-SmbShare 创建 SMB 共享，-Path 指定本地目录、-Name 共享名、-FullAccess/-ChangeAccess/-ReadAccess 授权账户。需管理员权限，且目录必须存在。授权用 DOMAIN\\user 或 Everyone；最小权限原则下优先只给必需账户。-ScopeName 可指定共享作用域。删除用 Remove-SmbShare。',
      usage: 'New-SmbShare -Name <共享名> -Path <路径> [-ReadAccess <账户>] [-ChangeAccess <账户>]',
      example: 'New-SmbShare -Name docs -Path D:\\share\\docs -ReadAccess "CORP\\Domain Users"\n# 创建只读共享\n\nNew-SmbShare -Name team -Path D:\\share\\team -ChangeAccess "CORP\\devs"\n# 创建可写共享\n\nNew-SmbShare -Name pub -Path D:\\share\\pub -FullAccess "CORP\\admins"\n# 管理员完全控制\n\nGet-SmbShare -Name docs | Get-SmbShareAccess\n# 创建后核对权限\n\nRemove-SmbShare -Name docs -Force\n# 删除共享（不删文件）',
      tags: ['SMB', '共享', '创建', '权限', 'New-SmbShare']
    }
  ];


  window.WindowsData = { CATS: CATS, COMMANDS: COMMANDS };
})();
