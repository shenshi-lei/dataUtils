/* Vim 命令数据：独立成文件，供命令速查工具按需加载，挂到 window.VimData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '模式切换', '移动', '编辑', '复制粘贴', '撤销重做', '搜索替换',
    '分屏窗口', '标签页', '文件与保存', '宏与寄存器', '命令模式', '常用配置', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'i / I',
      title: '插入模式',
      cat: '模式切换',
      desc: 'i 在光标前进入插入模式；I 跳到行首第一个非空白字符前插入。',
      usage: 'i  或  I',
      example: '# 光标前插入\ni\n输入内容后按 Esc\n\n# 行首插入，忽略缩进\nI\n\n# 数字前缀：5i- 后按 Esc 会插入 5 个减号\n5i-',
      tags: ['insert', '插入', 'i', 'I', '模式']
    },
    {
      cmd: 'a / A',
      title: '追加模式',
      cat: '模式切换',
      desc: 'a 在光标后进入插入模式；A 直接跳到行尾插入，补分号、括号很常用。',
      usage: 'a  或  A',
      example: '# 光标后插入\na\n\n# 行尾追加\ntext\nA;\n\n# 批量给多行行尾加分号\nCtrl+v 选中多行\n$A;\nEsc',
      tags: ['append', '追加', 'a', 'A', '行尾']
    },
    {
      cmd: 'o / O',
      title: '新开一行',
      cat: '模式切换',
      desc: 'o 在当前行下方新开一行并进入插入模式；O 在上方新开一行。',
      usage: 'o  或  O',
      example: '# 下方新行\no\n\n# 上方新行\nO\n\n# 新行后回到普通模式\nEsc',
      tags: ['open', '新行', 'o', 'O', '换行']
    },
    {
      cmd: 'Esc',
      title: '回到普通模式',
      cat: '模式切换',
      desc: '结束插入/可视/替换模式，回到普通模式；也用于取消未完成的命令和清空命令行。',
      usage: 'Esc  或  Ctrl+[',
      example: 'Esc\n\n# 终端里 Ctrl+[ 等价于 Esc，手指不用离开主键区\nCtrl+[\n\n# 取消命令后按 u 可撤销刚完成的操作\nu',
      tags: ['escape', '普通模式', '取消', 'Esc']
    },
    {
      cmd: 'R',
      title: '替换模式',
      cat: '模式切换',
      desc: '进入替换模式，后续输入逐个覆盖原字符，直到按 Esc 退出。',
      usage: 'R',
      example: 'R\n输入新内容会覆盖原字符\nEsc\n\n# 只替换一个字符用 r\nrX',
      tags: ['replace', '替换', 'R', '覆盖']
    },
    {
      cmd: 'v / V / Ctrl+v',
      title: '可视模式',
      cat: '模式切换',
      desc: 'v 字符可视模式；V 行可视模式；Ctrl+v 块可视模式，适合列编辑。',
      usage: 'v | V | Ctrl+v',
      example: '# 字符选择\nv\n\n# 整行选择\nV\n\n# 块选择（列编辑）\nCtrl+v\n\n# 选中多行首列后插入\nCtrl+v\nI# \nEsc',
      tags: ['visual', '可视', '块选择', '列编辑', 'v', 'V']
    },
    {
      cmd: 'h j k l',
      title: '基础移动',
      cat: '移动',
      desc: '左、下、上、右移动光标。可加数字前缀，如 5j 向下移动 5 行。',
      usage: '[count]h | j | k | l',
      example: 'h\nj\nk\nl\n\n5j\n10l\n\n# 方向键也能用，但 hjkl 不用移开手',
      tags: ['移动', '光标', 'hjkl', '方向']
    },
    {
      cmd: 'w / b / e',
      title: '按单词移动',
      cat: '移动',
      desc: 'w 跳到下一个单词开头，b 跳到上一个单词开头，e 跳到当前或下一个单词结尾。',
      usage: 'w | b | e',
      example: 'w\nb\ne\n\n# 大写版本按空白分隔\nW\nB\nE\n\n# 数字前缀\n3w',
      tags: ['word', '单词', 'w', 'b', 'e']
    },
    {
      cmd: '0 / ^ / $',
      title: '行首与行尾',
      cat: '移动',
      desc: '0 跳到行首，^ 跳到行首第一个非空白字符，$ 跳到行尾。',
      usage: '0 | ^ | $',
      example: '0\n^\n$\n\n# 行尾插入\nA\n\n# 删除到行尾\nD',
      tags: ['行首', '行尾', '0', '^', '$']
    },
    {
      cmd: 'gg / G',
      title: '文件首尾与指定行',
      cat: '移动',
      desc: 'gg 跳到文件第一行，G 跳到末行；5G 或 :5 跳到第 5 行。',
      usage: 'gg | G | [count]G',
      example: 'gg\nG\n5G\n:5\n\n# 回到上一次跳转位置\nCtrl+o\n\n# 跳到上次修改位置\ng;',
      tags: ['gg', 'G', '首行', '末行', '跳转']
    },
    {
      cmd: 'Ctrl+f / Ctrl+b',
      title: '整页翻页',
      cat: '移动',
      desc: 'Ctrl+f 向下翻一页，Ctrl+b 向上翻一页，光标随页面移动。',
      usage: 'Ctrl+f | Ctrl+b',
      example: 'Ctrl+f\nCtrl+b\n\n# 翻页后保持光标位置可用 Ctrl+e / Ctrl+y 逐行滚动\nCtrl+e\nCtrl+y',
      tags: ['翻页', 'page', 'Ctrl+f', 'Ctrl+b']
    },
    {
      cmd: 'Ctrl+d / Ctrl+u',
      title: '半页滚动',
      cat: '移动',
      desc: 'Ctrl+d 向下滚动半页，Ctrl+u 向上滚动半页，适合快速浏览长文件。',
      usage: 'Ctrl+d | Ctrl+u',
      example: 'Ctrl+d\nCtrl+u\n\n# 修改滚动行数\n:set scroll=10',
      tags: ['滚动', '半页', 'Ctrl+d', 'Ctrl+u']
    },
    {
      cmd: '%',
      title: '括号匹配跳转',
      cat: '移动',
      desc: '在成对括号间跳转；安装 matchit 插件后也可在 #if/#endif、HTML 标签间跳转。',
      usage: '%',
      example: '# 光标放在 ( 或 { 上按 %\n%\n\n# 跳到匹配的另一半\n%',
      tags: ['括号', '匹配', '%', 'matchit']
    },
    {
      cmd: 'f / t ; ,',
      title: '行内字符跳转',
      cat: '移动',
      desc: 'f{char} 跳到行内字符上，t{char} 跳到字符前；; 重复，, 反向重复。',
      usage: 'f{char} | t{char} | ; | ,',
      example: 'f,\nt,\n;\n,\n\n# 删除到下一个逗号（含逗号）\ndf,\n\n# 删除到下一个逗号之前\ndt,',
      tags: ['行内', '字符', 'f', 't', '跳转']
    },
    {
      cmd: '{ / }',
      title: '段落跳转',
      cat: '移动',
      desc: '按空行划分的段落向上、向下跳转，读长文档和代码块很方便。',
      usage: '{ | }',
      example: '{\n}\n\n# 结合删除：删除整个段落\ndap\n\n# 复制整个段落\nyap',
      tags: ['段落', 'paragraph', '{', '}']
    },
    {
      cmd: 'x / X',
      title: '删除单个字符',
      cat: '编辑',
      desc: 'x 删除光标处字符，X 删除光标前一个字符；3x 一次删除 3 个字符。',
      usage: 'x | X | [count]x',
      example: 'x\nX\n3x\n\n# 删除后仍在普通模式，可直接继续操作\nx',
      tags: ['删除', '字符', 'x', 'X']
    },
    {
      cmd: 'r',
      title: '替换单个字符',
      cat: '编辑',
      desc: 'r{char} 用指定字符替换光标处字符，不进入插入模式；3rX 替换 3 个。',
      usage: 'r{char}',
      example: 'rX\n\n# 把当前字符改成换行\nr\n\n# 连续替换 3 个字符为 -\n3r-',
      tags: ['替换', '字符', 'r', '单字符']
    },
    {
      cmd: '~',
      title: '切换大小写',
      cat: '编辑',
      desc: '切换光标处字符大小写并右移；可视模式下 ~ 可批量切换选中内容。',
      usage: '~',
      example: '~\n\n# 可视模式批量切换\nv\n~\n\n# 整行切换\nV\n~',
      tags: ['大小写', 'case', '~', '转换']
    },
    {
      cmd: 'cw',
      title: '修改单词',
      cat: '编辑',
      desc: '删除光标到当前单词结尾并进入插入模式，等价于 ce 的常用写法。',
      usage: 'cw',
      example: '# 光标放在单词开头\ncw\n输入新单词\nEsc\n\n# 修改整个单词（不论光标位置）\nciw',
      tags: ['修改', '单词', 'cw', 'change']
    },
    {
      cmd: 'cc / C',
      title: '修改整行或行尾',
      cat: '编辑',
      desc: 'cc 删除整行内容并进入插入模式（保留缩进）；C 修改从光标到行尾。',
      usage: 'cc | C',
      example: 'cc\n输入新内容\nEsc\n\n# 修改光标到行尾\nC\n\n# 保留缩进修改整行\ncc',
      tags: ['修改', '整行', 'cc', 'C']
    },
    {
      cmd: 'D',
      title: '删除到行尾',
      cat: '编辑',
      desc: '删除从光标到行尾的内容，等价于 d$，删除后仍在普通模式。',
      usage: 'D',
      example: 'D\n\n# 等价写法\nd$\n\n# 删除到行首\nd0',
      tags: ['删除', '行尾', 'D', 'd$']
    },
    {
      cmd: 'J',
      title: '合并行',
      cat: '编辑',
      desc: '把下一行合并到当前行，默认用一个空格分隔；3J 合并 3 行。',
      usage: 'J | [count]J',
      example: 'J\n3J\n\n# 合并时不加空格\ngJ',
      tags: ['合并', '行', 'J', 'join']
    },
    {
      cmd: '>> / <<',
      title: '增加或减少缩进',
      cat: '编辑',
      desc: '整行右移或左移一个缩进层级；可视模式选中多行后用 > 或 < 批量缩进。',
      usage: '>> | <<',
      example: '>>\n<<\n\n# 连续缩进 3 行\n3>>\n\n# 可视模式批量缩进\nV\n2j\n>',
      tags: ['缩进', 'indent', '>>', '<<']
    },
    {
      cmd: 'ciw / ci" / di(',
      title: '文本对象',
      cat: '编辑',
      desc: '按语义选择内容：ciw 改当前词，ci" 改双引号内内容，di( 删括号内内容，da[ 连括号一起删。',
      usage: 'c|d|y + i|a + 对象',
      example: 'ciw\nci"\ndi(\nda[\ndi{\ncip\n\n# i 表示内部，a 表示包含边界\n# 常用对象：w 词  " 引号  ( 圆括号  [ 方括号  { 花括号  p 段落',
      tags: ['文本对象', 'text object', 'ciw', 'di(', '引号']
    },
    {
      cmd: 'gu / gU',
      title: '转小写或大写',
      cat: '编辑',
      desc: 'gu 转小写，gU 转大写，可配合动作或可视模式；gUU 整行大写。',
      usage: 'gu + 动作 | gU + 动作',
      example: 'guw\ngUU\ngugu\n\n# 可视模式\nV\ngU\n\n# 整篇转小写\nggguG',
      tags: ['大小写', 'gu', 'gU', '转换']
    },
    {
      cmd: 'yy',
      title: '复制整行',
      cat: '复制粘贴',
      desc: '复制当前行到默认寄存器；3yy 复制 3 行，yy 也可写成 Y。',
      usage: '[count]yy',
      example: 'yy\n3yy\nY\n\n# 复制后粘贴\np',
      tags: ['复制', 'yank', 'yy', '整行']
    },
    {
      cmd: 'yw / y$',
      title: '复制部分内容',
      cat: '复制粘贴',
      desc: 'yw 复制到下一个单词开头，y$ 复制到行尾；yG 复制到文件末尾。',
      usage: 'yw | y$ | yG',
      example: 'yw\ny$\nyG\n\n# 复制到行首\ny0\n\n# 配合文本对象\nyiw\nyi"',
      tags: ['复制', 'yank', 'yw', 'y$']
    },
    {
      cmd: 'p',
      title: '粘贴到光标后',
      cat: '复制粘贴',
      desc: '粘贴到光标后或当前行下方；p 粘贴整行时会插入到当前行下一行。',
      usage: 'p | [count]p',
      example: 'yy\np\n3p\n\n# 复制一行后连续粘贴 5 次\n5p',
      tags: ['粘贴', 'paste', 'p', '下方']
    },
    {
      cmd: 'P',
      title: '粘贴到光标前',
      cat: '复制粘贴',
      desc: '粘贴到光标前或当前行上方，与 p 的方向相反。',
      usage: 'P',
      example: 'yy\nP\n\n# 交换两行：删除当前行后向上粘贴\nddP',
      tags: ['粘贴', 'paste', 'P', '上方']
    },
    {
      cmd: '"+y / "+p',
      title: '系统剪贴板',
      cat: '复制粘贴',
      desc: '与系统剪贴板交互："+y 复制到剪贴板，"+p 从剪贴板粘贴，需要 Vim 支持 clipboard。',
      usage: '"+y | "+p',
      example: '"+yy\n"+p\n\n# 可视模式复制到系统剪贴板\nV\n"+y\n\n# 让默认寄存器使用系统剪贴板\n:set clipboard=unnamedplus',
      tags: ['剪贴板', 'clipboard', '系统', '"+y']
    },
    {
      cmd: 'ddp',
      title: '交换相邻两行',
      cat: '复制粘贴',
      desc: '删除当前行并粘贴到下一行，实现与下一行互换，是整理代码的高频组合。',
      usage: 'ddp',
      example: 'ddp\n\n# 向上交换\nddkP\n\n# 可视模式移动选中行\nV\nj\n:d',
      tags: ['交换', '行', 'ddp', '移动']
    },
    {
      cmd: 'xp',
      title: '交换相邻字符',
      cat: '复制粘贴',
      desc: '删除光标处字符再粘贴到后面，用于快速修正相邻字符写反的问题。',
      usage: 'xp',
      example: 'xp\n\n# 修正 teh -> the 时把光标放到 e 上\nxp',
      tags: ['交换', '字符', 'xp', '拼写']
    },
    {
      cmd: 'u',
      title: '撤销',
      cat: '撤销重做',
      desc: '撤销上一步修改；可连续按，或使用数字前缀一次撤销多步。',
      usage: 'u | [count]u',
      example: 'u\n3u\n\n# 查看撤销树（Neovim / 新版 Vim）\n:undotree',
      tags: ['撤销', 'undo', 'u']
    },
    {
      cmd: 'Ctrl+r',
      title: '重做',
      cat: '撤销重做',
      desc: '重做被撤销的修改，与 u 互为反向操作。',
      usage: 'Ctrl+r | [count]Ctrl+r',
      example: 'Ctrl+r\n3Ctrl+r\n\n# 撤销后重做\nu\nCtrl+r',
      tags: ['重做', 'redo', 'Ctrl+r']
    },
    {
      cmd: 'U',
      title: '撤销整行修改',
      cat: '撤销重做',
      desc: '撤销对当前行的所有最近修改，把整行恢复到修改前状态。',
      usage: 'U',
      example: 'U\n\n# 注意与 u 的区别：u 按操作步撤销，U 按行恢复\nU',
      tags: ['撤销', '整行', 'U']
    },
    {
      cmd: ':earlier / :later',
      title: '按时间回退或前进',
      cat: '撤销重做',
      desc: '按时间或修改次数在撤销历史中回退、前进，如 :earlier 5m、:later 1。',
      usage: ':earlier {N|Nm|Ns} | :later {N|Nm|Ns}',
      example: ':earlier 5m\n:later 1\n:earlier 10\n:later 10\n\n# 查看当前状态\n:undolist',
      tags: ['历史', '时间', 'earlier', 'later']
    },
    {
      cmd: '/pattern',
      title: '向下搜索',
      cat: '搜索替换',
      desc: '从光标处向下搜索，输入后回车跳转；n 找下一个，N 找上一个。',
      usage: '/pattern',
      example: '/error\n/function\\s\\+\\w+\n\n# 搜索当前选中文本\nv 选中后按 /\n\n# 取消高亮\n:noh',
      tags: ['搜索', 'search', '/', '查找']
    },
    {
      cmd: '?pattern',
      title: '向上搜索',
      cat: '搜索替换',
      desc: '从光标处向上搜索；跳转后同样可用 n/N 继续。',
      usage: '?pattern',
      example: '?error\n\n# 向上找下一个\nn\n\n# 反向\nN',
      tags: ['搜索', '向上', '?', '查找']
    },
    {
      cmd: 'n / N',
      title: '重复搜索',
      cat: '搜索替换',
      desc: 'n 沿当前搜索方向找下一个匹配，N 找上一个匹配。',
      usage: 'n | N',
      example: '/error\nn\nn\nN\n\n# 反向搜索后 n 的方向也会反转\n?error\nn',
      tags: ['搜索', '下一个', 'n', 'N']
    },
    {
      cmd: '*',
      title: '搜索光标下单词',
      cat: '搜索替换',
      desc: '快速搜索光标所在单词并向下跳转；# 则向上搜索同一个单词。',
      usage: '* | #',
      example: '*\n#\n\n# 高亮当前单词后配合 n/N 浏览\n*\nn\nN',
      tags: ['搜索', '单词', '*', '#']
    },
    {
      cmd: ':%s/old/new/g',
      title: '全文替换',
      cat: '搜索替换',
      desc: '在整个文件中把 old 替换为 new；g 表示替换每行所有匹配，不加 g 只替换每行第一个。',
      usage: ':%s/old/new/g',
      example: ':%s/foo/bar/g\n\n# 只替换每行第一个\n:%s/foo/bar/\n\n# 指定行范围\n:10,20s/foo/bar/g\n\n# 当前行\n:s/foo/bar/g',
      tags: ['替换', '全文', 'substitute', '%s', 'g']
    },
    {
      cmd: ':%s/old/new/gc',
      title: '替换并逐个确认',
      cat: '搜索替换',
      desc: '全文替换但每次询问：y 替换、n 跳过、a 全部替换、q 退出、l 替换后退出。',
      usage: ':%s/old/new/gc',
      example: ':%s/foo/bar/gc\n\n# 确认键\n# y 替换  n 跳过  a 全部  q 退出  l 替换并退出',
      tags: ['替换', '确认', 'gc', '交互']
    },
    {
      cmd: ':\'<,\'>s/old/new/g',
      title: '只替换选中行',
      cat: '搜索替换',
      desc: '先按 V 选中多行，再输入冒号会自动带上范围，只替换选区内的内容。',
      usage: 'V 选中后 :s/old/new/g',
      example: 'V 选中多行\n:\'<,\'>s/foo/bar/g\n\n# 也可以直接写行号范围\n:5,15s/foo/bar/g',
      tags: ['替换', '选区', '可视模式', '范围']
    },
    {
      cmd: ':g/pattern/d',
      title: '删除匹配行',
      cat: '搜索替换',
      desc: '删除所有包含 pattern 的行；:g/^$/d 可删除全部空行。',
      usage: ':g/pattern/d',
      example: ':g/TODO/d\n:g/^$/d\n:g/^\\s*$/d\n\n# 只保留匹配行\n:v/pattern/d',
      tags: ['删除', '匹配行', 'g', '全局']
    },
    {
      cmd: ':v/pattern/d',
      title: '删除不匹配行',
      cat: '搜索替换',
      desc: '删除所有不包含 pattern 的行，等价于 :g!/pattern/d，常用于筛选日志。',
      usage: ':v/pattern/d',
      example: ':v/error/d\n:v/^#/d\n\n# 等价写法\n:g!/error/d',
      tags: ['筛选', '删除', 'v', '反向匹配']
    },
    {
      cmd: ':noh',
      title: '取消搜索高亮',
      cat: '搜索替换',
      desc: '关闭当前搜索的匹配高亮，直到下一次搜索。',
      usage: ':noh[lsearch]',
      example: ':noh\n\n# 永久关闭高亮\n:set nohlsearch\n\n# 再次开启\n:set hlsearch',
      tags: ['高亮', 'noh', 'hlsearch', '搜索']
    },
    {
      cmd: ':split',
      title: '水平分屏',
      cat: '分屏窗口',
      desc: '水平分屏显示当前文件；:split file 在分屏中打开另一个文件。',
      usage: ':sp[lit] [file]',
      example: ':split\n:split other.txt\n\n# 简写\n:sp\n\n# 新分屏打开光标下文件\nCtrl+w f',
      tags: ['分屏', '水平', 'split', '窗口']
    },
    {
      cmd: ':vsplit',
      title: '垂直分屏',
      cat: '分屏窗口',
      desc: '垂直分屏显示当前文件；:vsplit file 在右侧打开另一个文件。',
      usage: ':vs[plit] [file]',
      example: ':vsplit\n:vsplit other.txt\n\n# 简写\n:vs',
      tags: ['分屏', '垂直', 'vsplit', '窗口']
    },
    {
      cmd: 'Ctrl+w h/j/k/l',
      title: '切换分屏',
      cat: '分屏窗口',
      desc: '在窗口间向左、下、上、右移动；Ctrl+w 之后按方向键也可。',
      usage: 'Ctrl+w h|j|k|l',
      example: 'Ctrl+w h\nCtrl+w j\nCtrl+w k\nCtrl+w l\n\n# 在窗口间循环\nCtrl+w w',
      tags: ['分屏', '切换', 'Ctrl+w', '窗口']
    },
    {
      cmd: 'Ctrl+w w',
      title: '循环切换窗口',
      cat: '分屏窗口',
      desc: '按顺序跳到下一个窗口，窗口较多时比方向键更省心。',
      usage: 'Ctrl+w w',
      example: 'Ctrl+w w\n\n# 跳到上一个窗口\nCtrl+w p\n\n# 跳到最左/最右\nCtrl+w t\nCtrl+w b',
      tags: ['分屏', '循环', 'Ctrl+w w']
    },
    {
      cmd: 'Ctrl+w =',
      title: '均分窗口大小',
      cat: '分屏窗口',
      desc: '让所有分屏等高或等宽；Ctrl+w _ 最大化当前窗口高度。',
      usage: 'Ctrl+w =',
      example: 'Ctrl+w =\n\n# 最大化当前窗口高度\nCtrl+w _\n\n# 最大化宽度\nCtrl+w |',
      tags: ['分屏', '等宽', '等高', 'Ctrl+w =']
    },
    {
      cmd: ':close / :only',
      title: '关闭分屏',
      cat: '分屏窗口',
      desc: ':close 关闭当前窗口但保留缓冲区；:only 只保留当前窗口，关闭其余所有分屏。',
      usage: ':clo[se] | :on[ly]',
      example: ':close\n:only\n\n# 快捷键\nCtrl+w c\nCtrl+w o\n\n# 只保留当前标签页的其他窗口\n:tabonly',
      tags: ['分屏', '关闭', 'close', 'only']
    },
    {
      cmd: ':tabnew',
      title: '新建标签页',
      cat: '标签页',
      desc: '新建标签页；:tabnew file 在新标签页中打开文件。',
      usage: ':tabnew [file]',
      example: ':tabnew\n:tabnew other.txt\n\n# 在新标签页打开光标下文件\nCtrl+w gf\n\n# 只保留当前标签页\n:tabonly',
      tags: ['标签页', 'tab', '新建', 'tabnew']
    },
    {
      cmd: ':tabnext / :tabprevious',
      title: '切换标签页',
      cat: '标签页',
      desc: '切到下一个或上一个标签页；gt、gT 是等价快捷键。',
      usage: ':tabn[ext] | :tabp[revious]',
      example: ':tabnext\n:tabprevious\n\n# 跳到第 2 个标签页\n:tabnext 2\n2gt',
      tags: ['标签页', '切换', 'tabnext', 'tabprevious']
    },
    {
      cmd: ':tabclose',
      title: '关闭标签页',
      cat: '标签页',
      desc: '关闭当前标签页；有未保存修改时会提示，可配合 :tabclose! 强制关闭。',
      usage: ':tabc[lose] [!]',
      example: ':tabclose\n:tabclose!\n\n# 关闭除当前外的所有标签页\n:tabonly',
      tags: ['标签页', '关闭', 'tabclose']
    },
    {
      cmd: 'gt / gT',
      title: '标签页快捷键',
      cat: '标签页',
      desc: 'gt 切到下一个标签页，gT 切到上一个；2gt 直接跳到第 2 个。',
      usage: 'gt | gT | [count]gt',
      example: 'gt\ngT\n2gt\n\n# 命令行等价\n:tabnext\n:tabprevious',
      tags: ['标签页', 'gt', 'gT', '快捷键']
    },
    {
      cmd: ':tabmove',
      title: '移动标签页顺序',
      cat: '标签页',
      desc: '把当前标签页移动到指定位置；:tabmove 0 移到最前，:tabmove $ 移到最后。',
      usage: ':tabm[ove] [N]',
      example: ':tabmove 0\n:tabmove $\n:tabmove\n\n# 查看标签页列表\n:tabs',
      tags: ['标签页', '排序', 'tabmove', '位置']
    },
    {
      cmd: ':w',
      title: '保存文件',
      cat: '文件与保存',
      desc: '保存当前文件；:w file 另存为指定文件，:w >> file 追加写入。',
      usage: ':w [file]',
      example: ':w\n:w backup.txt\n\n# 保存所有窗口\n:wa\n\n# 只读文件用 sudo 保存\n:w !sudo tee %',
      tags: ['保存', 'write', 'w', '另存为']
    },
    {
      cmd: ':q',
      title: '退出',
      cat: '文件与保存',
      desc: '退出当前窗口；存在未保存修改时会被拒绝，需要先保存或使用 :q!。',
      usage: ':q',
      example: ':q\n\n# 有修改时\n:wq\n\n# 放弃修改\n:q!',
      tags: ['退出', 'quit', 'q']
    },
    {
      cmd: ':wq',
      title: '保存并退出',
      cat: '文件与保存',
      desc: '写入文件后退出当前窗口；与 :x 类似，但 :wq 总会写盘。',
      usage: ':wq',
      example: ':wq\n\n# 只读文件强制保存退出\n:wq!\n\n# 退出所有窗口\n:wqa',
      tags: ['保存', '退出', 'wq']
    },
    {
      cmd: ':x',
      title: '有修改才保存并退出',
      cat: '文件与保存',
      desc: '仅当缓冲区有修改时才写盘，然后退出；比 :wq 少一次无谓写入。',
      usage: ':x',
      example: ':x\n\n# 等价快捷键\nZZ\n\n# 强制退出\n:x!',
      tags: ['保存', '退出', 'x', '写入']
    },
    {
      cmd: ':q!',
      title: '强制退出不保存',
      cat: '文件与保存',
      desc: '丢弃当前缓冲区的所有未保存修改并退出。',
      usage: ':q!',
      example: ':q!\n\n# 退出所有窗口并丢弃修改\n:qa!\n\n# 快捷键\nZQ',
      tags: ['退出', '放弃', 'q!', '强制']
    },
    {
      cmd: ':w!',
      title: '强制保存',
      cat: '文件与保存',
      desc: '强制写入文件，常用于文件被标记为只读但你确实有写权限的情况。',
      usage: ':w! [file]',
      example: ':w!\n\n# 只读文件用 sudo 写入\n:w !sudo tee %\n\n# 保存前确认路径\n:pwd',
      tags: ['保存', '强制', 'w!', '只读']
    },
    {
      cmd: ':wa / :qa',
      title: '保存或退出所有窗口',
      cat: '文件与保存',
      desc: ':wa 保存所有已修改的缓冲区；:qa 退出所有窗口。',
      usage: ':wa | :qa',
      example: ':wa\n:qa\n\n# 全部保存并退出\n:wqa\n\n# 全部放弃修改退出\n:qa!',
      tags: ['全部', '保存', '退出', 'wa', 'qa']
    },
    {
      cmd: ':qa!',
      title: '强制退出全部',
      cat: '文件与保存',
      desc: '退出所有窗口和标签页，丢弃全部未保存修改，慎用。',
      usage: ':qa!',
      example: ':qa!\n\n# 退出前可先查看还有哪些修改\n:wa\n:qa',
      tags: ['退出', '全部', 'qa!', '强制']
    },
    {
      cmd: ':e',
      title: '打开或重载文件',
      cat: '文件与保存',
      desc: ':e file 打开文件；:e! 放弃修改强制重新加载，适合文件被外部改动后。',
      usage: ':e[dit] [file] | :e!',
      example: ':e other.txt\n:e!\n\n# 重新加载并保留光标位置\n:e\n\n# 打开新文件并替换当前缓冲区\n:e! other.txt',
      tags: ['打开', '重载', 'edit', 'e']
    },
    {
      cmd: 'ZZ / ZQ',
      title: '普通模式快速退出',
      cat: '文件与保存',
      desc: '普通模式下 ZZ 保存并退出，ZQ 强制退出不保存，无需输入冒号命令。',
      usage: 'ZZ | ZQ',
      example: 'ZZ\nZQ\n\n# 等价命令\n:x\n:q!',
      tags: ['退出', 'ZZ', 'ZQ', '快捷键']
    },
    {
      cmd: 'qa ... q',
      title: '录制宏',
      cat: '宏与寄存器',
      desc: 'qa 开始把后续操作录制到寄存器 a，完成操作后按 q 结束；qA 追加录制。',
      usage: 'q{register} ... q',
      example: 'qa\n# 执行要录制的操作\nq\n\n# 查看录了什么\n:reg a\n\n# 追加录制\nqA',
      tags: ['宏', '录制', 'macro', 'qa']
    },
    {
      cmd: '@a',
      title: '执行宏',
      cat: '宏与寄存器',
      desc: '执行寄存器 a 中保存的宏；5@a 连续执行 5 次。',
      usage: '@{register} | [count]@{register}',
      example: '@a\n5@a\n\n# 对选中行逐行执行\nV 选中多行\n:norm @a',
      tags: ['宏', '执行', '@a', '重复']
    },
    {
      cmd: '@@',
      title: '重复上次宏',
      cat: '宏与寄存器',
      desc: '再次执行最近一次运行过的宏，不用记寄存器名。',
      usage: '@@',
      example: '@@\n\n# 连续执行多次\n10@@',
      tags: ['宏', '重复', '@@']
    },
    {
      cmd: ':reg',
      title: '查看寄存器',
      cat: '宏与寄存器',
      desc: '列出所有寄存器内容，包括无名寄存器、数字寄存器和宏寄存器。',
      usage: ':reg[isters] [name]',
      example: ':reg\n:reg a\n:reg 0\n\n# 查看剪贴板寄存器\n:reg +',
      tags: ['寄存器', 'reg', '宏', '查看']
    },
    {
      cmd: '"ayy / "ap',
      title: '指定寄存器复制粘贴',
      cat: '宏与寄存器',
      desc: '把内容复制到寄存器 a 或从寄存器 a 粘贴，避免覆盖默认寄存器。',
      usage: '"{register}y | "{register}p',
      example: '"ayy\n"ap\n\n# 追加到寄存器 a\n"Ayy\n\n# 查看寄存器 a\n:reg a',
      tags: ['寄存器', '复制', '粘贴', 'a']
    },
    {
      cmd: 'q:',
      title: '命令行历史窗口',
      cat: '命令模式',
      desc: '打开命令历史窗口，可像普通缓冲区一样编辑历史命令，回车执行。',
      usage: 'q:',
      example: 'q:\n\n# 在历史窗口中编辑后回车执行\n\n# 搜索历史\nq/\n\n# 普通模式查看历史\n:history',
      tags: ['命令行', '历史', 'q:', '编辑']
    },
    {
      cmd: 'Ctrl+r Ctrl+w',
      title: '命令行插入光标下单词',
      cat: '命令模式',
      desc: '在命令行或搜索中输入时，插入光标所在位置的单词，减少重复输入。',
      usage: 'Ctrl+r Ctrl+w',
      example: ':%s/\nCtrl+r Ctrl+w\n\n# 在插入模式下也可用 Ctrl+r 加寄存器名插入内容\nCtrl+r a',
      tags: ['命令行', '插入', 'Ctrl+r', '单词']
    },
    {
      cmd: 'Ctrl+p / Ctrl+n',
      title: '命令行历史翻阅',
      cat: '命令模式',
      desc: '在命令行中向上、向下翻阅历史命令；输入前缀后按 Tab 可补全。',
      usage: 'Ctrl+p | Ctrl+n',
      example: 'Ctrl+p\nCtrl+n\n\n# 补全文件名和命令\nTab\n\n# 显示补全菜单\nCtrl+d',
      tags: ['命令行', '历史', '补全', 'Ctrl+p']
    },
    {
      cmd: ':history',
      title: '查看命令历史',
      cat: '命令模式',
      desc: '列出命令、搜索和表达式历史；:history / 只查看搜索历史。',
      usage: ':history [:] | / | =',
      example: ':history\n:history /\n:history :\n\n# 在新缓冲区中编辑历史\nq:',
      tags: ['历史', 'history', '命令', '搜索']
    },
    {
      cmd: ':!cmd / !!',
      title: '执行 shell 命令',
      cat: '命令模式',
      desc: ':!cmd 执行外部命令；:r !cmd 把输出读入当前缓冲区；!! 重复上一条 shell 命令。',
      usage: ':!{cmd} | :r !{cmd}',
      example: ':!ls -la\n:r !date\n:!git status\n\n# 用 shell 输出替换选中行\nV 选中\n:!sort',
      tags: ['shell', '执行', '!', '外部命令']
    },
    {
      cmd: ':set number',
      title: '显示行号',
      cat: '常用配置',
      desc: '显示绝对行号；:set nonumber 关闭，:set number! 切换。',
      usage: ':set nu[mber] | :set nonu[mber]',
      example: ':set number\n:set nonumber\n:set number!\n\n# 写入 vimrc\n# set number',
      tags: ['行号', 'number', 'nu', '显示']
    },
    {
      cmd: ':set relativenumber',
      title: '显示相对行号',
      cat: '常用配置',
      desc: '显示相对行号，配合 5j、d3k 等按距离操作非常高效。',
      usage: ':set rnu[mber] | :set nornu[mber]',
      example: ':set relativenumber\n:set norelativenumber\n\n# 与绝对行号同时开启\n:set number relativenumber\n\n# 简写\n:set rnu',
      tags: ['相对行号', 'relativenumber', 'rnu', '跳转']
    },
    {
      cmd: ':set expandtab',
      title: 'Tab 转空格',
      cat: '常用配置',
      desc: '插入 Tab 时展开为空格；:set noexpandtab 恢复为真实 Tab 字符。',
      usage: ':set et | :set noet',
      example: ':set expandtab\n:set noexpandtab\n\n# 配合缩进宽度\n:set tabstop=4 shiftwidth=4\n\n# vimrc 中常用\n# set expandtab',
      tags: ['tab', '空格', 'expandtab', 'et']
    },
    {
      cmd: ':set tabstop / shiftwidth',
      title: '设置缩进宽度',
      cat: '常用配置',
      desc: 'tabstop 控制 Tab 显示宽度，shiftwidth 控制自动缩进宽度，softtabstop 影响插入时的退格体验。',
      usage: ':set ts=4 sw=4 sts=4',
      example: ':set tabstop=4\n:set shiftwidth=4\n:set softtabstop=4\n\n# 一行写法\n:set ts=4 sw=4 sts=4\n\n# 前端项目常用 2 空格\n:set ts=2 sw=2 sts=2',
      tags: ['缩进', 'tabstop', 'shiftwidth', 'ts', 'sw']
    },
    {
      cmd: ':set autoindent',
      title: '自动继承缩进',
      cat: '常用配置',
      desc: '新行自动沿用上一行缩进；:set smartindent 会按语法进一步调整。',
      usage: ':set ai | :set si',
      example: ':set autoindent\n:set smartindent\n\n# 粘贴代码时临时关闭，避免缩进错乱\n:set paste\n:set nopaste',
      tags: ['缩进', 'autoindent', 'smartindent', 'ai']
    },
    {
      cmd: ':set ignorecase / smartcase',
      title: '搜索忽略大小写',
      cat: '常用配置',
      desc: 'ignorecase 让搜索忽略大小写；smartcase 在有大小写字母时自动区分。',
      usage: ':set ic scs',
      example: ':set ignorecase\n:set smartcase\n\n# 一行开启\n:set ic scs\n\n# 临时区分大小写\n:set noignorecase',
      tags: ['搜索', '大小写', 'ignorecase', 'smartcase']
    },
    {
      cmd: ':set cursorline',
      title: '高亮当前行',
      cat: '常用配置',
      desc: '给光标所在行加背景高亮，长文件中更容易定位；:set nocursorline 关闭。',
      usage: ':set cul | :set nocul',
      example: ':set cursorline\n:set nocursorline\n\n# 同时高亮列\n:set cursorcolumn\n\n# 自定义颜色\n:highlight CursorLine ctermbg=236',
      tags: ['高亮', 'cursorline', '当前行', 'cul']
    },
    {
      cmd: ':set clipboard=unnamedplus',
      title: '默认使用系统剪贴板',
      cat: '常用配置',
      desc: '让普通 yank/paste 直接读写系统剪贴板，需要 Vim 编译时带 +clipboard。',
      usage: ':set clipboard=unnamedplus',
      example: ':set clipboard=unnamedplus\n\n# macOS 可能用 unnamed\n:set clipboard=unnamed\n\n# 检查支持\n:echo has("clipboard")',
      tags: ['剪贴板', 'clipboard', 'unnamedplus', '系统']
    },
    {
      cmd: '~/.vimrc 基础配置',
      title: '常用 vimrc 配置',
      cat: '常用片段',
      desc: '一份可直接使用的基础配置，涵盖行号、缩进、搜索、剪贴板和语法高亮。',
      usage: '写入 ~/.vimrc 后 :source ~/.vimrc',
      example: 'set number\nset relativenumber\nset expandtab\nset tabstop=4\nset shiftwidth=4\nset softtabstop=4\nset autoindent\nset ignorecase\nset smartcase\nset cursorline\nset clipboard=unnamedplus\nsyntax on\n\n# 保存后重新加载\n:source ~/.vimrc',
      tags: ['vimrc', '配置', '初始化', '片段']
    },
    {
      cmd: 'Ctrl+x Ctrl+e（终端）',
      title: '终端里调出 Vim 编辑命令',
      cat: '常用片段',
      desc: '在 Bash/Zsh 中编辑长命令时，按 Ctrl+x Ctrl+e 调出 $EDITOR 编辑，保存退出后自动执行。',
      usage: 'Ctrl+x Ctrl+e',
      example: '# 输入一半的长命令\nssh user@host "very long command"\n\n# 按 Ctrl+x Ctrl+e 进入 Vim 编辑\n# 保存退出后命令自动执行\n\n# 指定编辑器\n# export EDITOR=vim',
      tags: ['终端', 'bash', 'zsh', 'Ctrl+x', '编辑命令']
    },
    {
      cmd: ':\'<,\'>norm i#',
      title: '批量加注释',
      cat: '常用片段',
      desc: '选中多行后，用 norm 在每行行首插入注释符；把 i# 换成对应语言的注释即可。',
      usage: "V 选中后 :'<,'>norm i#",
      example: 'V 选中多行\n:\'<,\'>norm i#\n\n# 取消注释：删除行首字符\nV 选中多行\n:\'<,\'>norm ^x\n\n# SQL 用 --\n:\'<,\'>norm i-- ',
      tags: ['注释', '批量', 'norm', '可视模式']
    },
    {
      cmd: ':g/^$/d',
      title: '删除空行',
      cat: '常用片段',
      desc: '删除文件中的所有空行；:g/^\\s*$/d 可同时删除只含空白的行。',
      usage: ':g/^$/d',
      example: ':g/^$/d\n\n# 删除只含空格或 Tab 的行\n:g/^\\s*$/d\n\n# 压缩连续空行为一个\n:g/^$/,/./-j',
      tags: ['空行', '清理', 'g', '删除']
    },
    {
      cmd: ':sort',
      title: '排序行',
      cat: '常用片段',
      desc: '对选中行或整个文件排序；:sort u 去重，:sort! 逆序，:sort n 按数字排序。',
      usage: ':sort [u|n|!]',
      example: ':sort\n:sort u\n:sort!\n:sort n\n\n# 只对选中行排序\nV 选中多行\n:sort',
      tags: ['排序', 'sort', '去重', '行']
    },
    {
      cmd: ':w !sudo tee %',
      title: '用 sudo 保存只读文件',
      cat: '常用片段',
      desc: '忘记用 sudo 打开文件时，通过 shell 管道以 root 权限写回当前文件。',
      usage: ':w !sudo tee %',
      example: ':w !sudo tee %\n\n# 输入密码后回车\n# 若提示文件已变更，按 L 重新加载或确认覆盖\n\n# 只读文件强制保存\n:w!',
      tags: ['sudo', '只读', '保存', 'tee']
    },
    {
      cmd: 'zf / zo / zc / za',
      title: '代码折叠',
      cat: '常用片段',
      desc: 'zf 创建折叠，zo 打开，zc 关闭，za 切换；可视模式选中后 zf 按选区折叠。',
      usage: 'zf | zo | zc | za',
      example: 'V 选中多行\nzf\n\n# 打开/关闭/切换\nzo\nzc\nza\n\n# 打开全部折叠\nzR\n\n# 关闭全部折叠\nzM',
      tags: ['折叠', 'fold', 'zf', '代码']
    },
    {
      cmd: ':help',
      title: '查看帮助',
      cat: '常用片段',
      desc: '打开 Vim 内置帮助；:help topic 直接跳到主题，:help CTRL-R 查看按键说明。',
      usage: ':h[elp] [topic]',
      example: ':help\n:help :s\n:help CTRL-R\n:help text-objects\n\n# 在帮助中跳转\nCtrl+]\nCtrl+o',
      tags: ['帮助', 'help', '文档', '手册']
    },
    {
      cmd: 'vim file1 file2',
      title: '一次打开多个文件',
      cat: '常用片段',
      desc: '命令行一次打开多个文件，用 :n/:prev 或 :bnext/:bprevious 在缓冲区间切换。',
      usage: 'vim file1 file2 ...',
      example: 'vim a.txt b.txt c.txt\n\n# 下一个/上一个文件\n:n\n:prev\n\n# 缓冲区列表与切换\n:ls\n:bnext\n:bprevious\n:b 2',
      tags: ['多文件', '缓冲区', 'buffer', 'vim']
    },
    {
      cmd: 'H / M / L',
      title: '跳到屏幕高位、中间、低位',
      cat: '移动',
      desc: 'H 跳到当前屏幕顶部，M 跳到屏幕中间，L 跳到底部；数字前缀表示从顶部或底部数第几行。',
      usage: 'H | M | L | [count]H',
      example: '# 跳到屏幕顶部\nH\n\n# 跳到屏幕中间\nM\n\n# 跳到屏幕底部往上第 2 行\n2L',
      tags: ['H', 'M', 'L', '屏幕', '跳转']
    },
    {
      cmd: 'zz / zt / zb',
      title: '调整光标行的屏幕位置',
      cat: '移动',
      desc: 'zz 把光标所在行移到屏幕正中，zt 移到顶部，zb 移到底部；只滚动视图，不改变光标所在行。',
      usage: 'zz | zt | zb',
      example: '# 滚动后让当前行居中\nzz\n\n# 当前行置顶\nzt\n\n# 当前行置底\nzb',
      tags: ['zz', 'zt', 'zb', '滚动', '居中']
    },
    {
      cmd: 'g~',
      title: '按动作切换大小写',
      cat: '编辑',
      desc: 'g~ 后接动作或文本对象切换大小写：g~w 切换一个单词，g~~ 切换整行，g~g~ 切换整个文件。',
      usage: 'g~ + 动作 | g~~',
      example: '# 切换当前单词\ng~w\n\n# 切换整行\ng~~\n\n# 可视模式选中后切换\nv\ng~',
      tags: ['g~', '大小写', 'case', '转换']
    },
    {
      cmd: 'gq',
      title: '格式化文本换行',
      cat: '编辑',
      desc: 'gq 后接动作按 textwidth 重新折行；gqap 格式化整段，gqG 从当前行格式化到末尾，可视模式下只处理选区。',
      usage: 'gq + 动作 | gqap',
      example: '# 格式化当前段落\ngqap\n\n# 格式化选中行\nV 选中多行\ngq\n\n# 设置每行宽度为 80\n:set textwidth=80',
      tags: ['gq', '格式化', '折行', 'textwidth']
    },
    {
      cmd: 'gg=G',
      title: '全文自动缩进',
      cat: '编辑',
      desc: 'gg 回到文件首行，=G 对到末尾的范围重新缩进，缩进规则来自 filetype indent。',
      usage: 'gg=G',
      example: '# 全文重新缩进\ngg=G\n\n# 只缩进当前段落\n=ap\n\n# 选中多行后缩进\nV 选中后按 =',
      tags: ['gg=G', '缩进', 'indent', '全文']
    },
    {
      cmd: '@:',
      title: '重复上次 ex 命令',
      cat: '命令模式',
      desc: '@: 重复最近一次以冒号开头的 ex 命令，前面加数字可连续重复多次。',
      usage: '@: | [count]@:',
      example: '# 先执行一次替换\n:s/foo/bar/g\n\n# 重复上一条 ex 命令\n@:\n\n# 连续重复 5 次\n5@:',
      tags: ['@:', '重复', 'ex命令', '命令行']
    },
    {
      cmd: ':marks',
      title: '查看标记',
      cat: '移动',
      desc: '列出所有标记及所在位置；小写字母是文件内标记，大写字母是跨文件全局标记，0-9 记录历史位置。',
      usage: ':marks [name]',
      example: ':marks\n\n# 设置标记 a\nma\n\n# 查看指定标记\n:marks a\n\n# 跳回标记 a 用反引号加 a 或单引号加 a',
      tags: ['marks', '标记', '位置', '跳转']
    },
    {
      cmd: ':set list',
      title: '显示不可见字符',
      cat: '常用配置',
      desc: '把 Tab 显示为 ^I、行尾显示 $，方便发现空格与 Tab 混用；:set nolist 关闭。',
      usage: ':set list | :set nolist',
      example: ':set list\n:set nolist\n\n# 只对当前窗口生效\n:setlocal list\n\n# 自定义显示符号\n:set listchars=tab:>-,trail:~',
      tags: ['list', 'listchars', '不可见字符', 'Tab']
    },
    {
      cmd: ':set wrap / :set nowrap',
      title: '自动折行与取消折行',
      cat: '常用配置',
      desc: 'wrap 让长行在屏幕内折行显示，nowrap 改为横向滚动；默认为 wrap。',
      usage: ':set wrap | :set nowrap',
      example: ':set wrap\n:set nowrap\n\n# 只改当前窗口\n:setlocal nowrap\n\n# 折行后按屏幕行移动\ngj\ngk',
      tags: ['wrap', 'nowrap', '折行', '显示']
    },
    {
      cmd: ':set spell',
      title: '拼写检查',
      cat: '常用配置',
      desc: '开启拼写检查并高亮可疑单词；]s 和 [s 跳转错误，z= 查看修正建议，zg 加入白名单。',
      usage: ':set spell | :set nospell',
      example: ':set spell\n:set nospell\n\n# 跳到下一个拼写错误\n]s\n\n# 查看修正建议\nz=\n\n# 把当前单词加入白名单\nzg',
      tags: ['spell', '拼写', '检查', 'z=']
    },
    {
      cmd: ':set filetype',
      title: '设置文件类型',
      cat: '常用配置',
      desc: '查看或手动指定文件类型，影响语法高亮、缩进和 ftplugin；:set ft? 显示当前值。',
      usage: ':set filetype=<type> | :set ft?',
      example: ':set filetype=python\n:set ft=javascript\n:set ft?\n\n# 开启自动识别与对应缩进\n:filetype plugin indent on',
      tags: ['filetype', 'ft', '文件类型', '语法']
    },
    {
      cmd: ':retab',
      title: '重新展开 Tab',
      cat: '常用配置',
      desc: '按当前 tabstop 和 expandtab 重新计算文件中的 Tab；先 :set expandtab 再 :%retab 可把 Tab 全部换成空格。',
      usage: ':%retab[!]',
      example: '# 把 Tab 全部展开为空格\n:set expandtab\n:%retab\n\n# 保留 Tab 只按新宽度重排\n:%retab!',
      tags: ['retab', 'tab', '空格', '缩进']
    },
    {
      cmd: ':syntax on',
      title: '开启语法高亮',
      cat: '常用配置',
      desc: '开启语法高亮；:syntax off 关闭，:syntax enable 只启用高亮并保留个人配色。',
      usage: ':syntax on | :syntax off',
      example: ':syntax on\n:syntax off\n\n# 保留当前配色方案\n:syntax enable\n\n# 查看当前文件语法\n:set syntax?',
      tags: ['syntax', '语法高亮', '配色', 'on']
    },
    {
      cmd: ':m',
      title: '移动行',
      cat: '编辑',
      desc: ':m {地址} 把当前行或指定范围移动到目标行之后；:m 0 移到文件顶部，:m $ 移到底部。',
      usage: ':[range]m[ove] {address}',
      example: '# 当前行下移一行\n:m +1\n\n# 当前行移到文件顶部\n:m 0\n\n# 第 5 到 8 行移到末尾\n:5,8m $',
      tags: ['m', 'move', '移动行', '范围']
    },
    {
      cmd: ':co / :t',
      title: '复制行',
      cat: '复制粘贴',
      desc: ':co[py] 与 :t 等价，把指定行复制到目标地址之后，不占用寄存器。',
      usage: ':[range]co[py] {address} | :[range]t {address}',
      example: '# 复制当前行到下一行\n:t .\n\n# 复制当前行到文件顶部\n:t 0\n\n# 复制第 3 到 5 行到末尾\n:3,5t $',
      tags: ['co', 'copy', 't', '复制行']
    },
    {
      cmd: 'gv',
      title: '重新选中上次可视区域',
      cat: '模式切换',
      desc: 'gv 重新选中上一次可视模式的范围，适合对同一段内容连续执行多个操作。',
      usage: 'gv',
      example: 'V 选中多行\n>\n\n# 重新选中刚才的选区\ngv\n\n# 对同一区域再缩进一次\n>',
      tags: ['gv', '可视模式', '选区', '重新选择']
    }
  ];

  window.VimData = { CATS: CATS, COMMANDS: COMMANDS };
})();
