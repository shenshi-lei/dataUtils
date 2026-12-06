/* 工具清单：外壳只加载元数据，首次打开某个工具时再加载它的脚本。
 * extra 里是必须先加载的数据依附文件（如命令数据）。
 * 新增工具时把条目加到这里，并在 index.html 中不要再单独引入该工具脚本。 */
window.TOOLBOX_MANIFEST = [
  {
    "id": "encode",
    "group": "编码转换",
    "title": "Base64 / URL",
    "desc": "UTF-8 安全的 Base64、URL-safe 与 URL 百分号编码",
    "icon": "i-code",
    "keywords": [
      "base64",
      "url",
      "encode",
      "decode",
      "urlsafe"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "立即转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找替换"
      }
    ],
    "file": "js/tools/encode.js"
  },
  {
    "id": "url",
    "group": "编码转换",
    "title": "URL 解析器",
    "desc": "拆解 URL 组成、query 参数编辑与重组，本地解析",
    "icon": "i-link",
    "keywords": [
      "url",
      "uri",
      "query",
      "parse",
      "参数",
      "链接"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/url.js"
  },
  {
    "id": "hash",
    "group": "加解密",
    "title": "哈希 / MD5",
    "desc": "MD5、SHA-1、SHA-256/384/512 与 HMAC 摘要计算",
    "icon": "i-hash",
    "keywords": [
      "md5",
      "sha",
      "sha1",
      "sha256",
      "hmac",
      "hash",
      "摘要"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新计算"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/hash.js"
  },
  {
    "id": "crypto",
    "group": "加解密",
    "title": "AES 加解密",
    "desc": "AES-128/192/256，CBC / CTR / GCM 三种模式",
    "icon": "i-lock",
    "keywords": [
      "aes",
      "encrypt",
      "decrypt",
      "cbc",
      "gcm",
      "ctr",
      "加密",
      "解密"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "加密"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/crypto.js"
  },
  {
    "id": "timestamp",
    "group": "时间与计算",
    "title": "时间戳",
    "desc": "秒 / 毫秒时间戳与日期互转，含相对时间与时区",
    "icon": "i-clock",
    "keywords": [
      "timestamp",
      "time",
      "unix",
      "日期",
      "时间戳",
      "时区"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "用当前时间"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/timestamp.js"
  },
  {
    "id": "uuid",
    "group": "生成器",
    "title": "UUID / 随机串",
    "desc": "UUID v4、NanoID 风格随机串与随机密码",
    "icon": "i-shuffle",
    "keywords": [
      "uuid",
      "guid",
      "nanoid",
      "random",
      "password",
      "随机"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/uuid.js"
  },
  {
    "id": "sql",
    "group": "数据格式",
    "title": "SQL 格式化",
    "desc": "多方言 SQL 美化 / 压缩 / 语法检查，含关键字提示",
    "icon": "i-database",
    "keywords": [
      "sql",
      "mysql",
      "postgres",
      "oracle",
      "kingbase",
      "dameng",
      "dm",
      "clickhouse",
      "hive",
      "format",
      "beautify",
      "minify",
      "lint",
      "格式化",
      "语法检查",
      "金仓",
      "达梦"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "格式化"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找替换"
      },
      {
        "keys": [
          "Ctrl",
          "Z"
        ],
        "label": "撤销"
      },
      {
        "keys": [
          "Ctrl",
          "Space"
        ],
        "label": "关键字提示"
      }
    ],
    "file": "js/tools/sql.js"
  },
  {
    "id": "json-yaml",
    "group": "数据格式",
    "title": "JSON <> YAML",
    "desc": "JSON 与 YAML 常见子集互转，纯本地转换",
    "icon": "i-code",
    "keywords": [
      "json",
      "yaml",
      "yml",
      "转换",
      "convert"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/json-yaml.js"
  },
  {
    "id": "json-csv",
    "group": "数据格式",
    "title": "JSON <> CSV",
    "desc": "JSON 数组与 CSV/TSV 互转，支持扁平化",
    "icon": "i-code",
    "keywords": [
      "json",
      "csv",
      "tsv",
      "excel",
      "转换"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/json-csv.js"
  },
  {
    "id": "csv-view",
    "group": "数据格式",
    "title": "CSV 查看器",
    "desc": "本地解析 CSV/TSV 并表格预览",
    "icon": "i-list",
    "keywords": [
      "csv",
      "tsv",
      "表格",
      "预览"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/csv-view.js"
  },
  {
    "id": "regex",
    "group": "文本",
    "title": "正则测试",
    "desc": "实时高亮全部匹配，列出捕获组与命名组，支持替换 / 拆分 / 速查 / 代码生成",
    "icon": "i-search",
    "keywords": [
      "regex",
      "regexp",
      "正则",
      "match",
      "捕获组",
      "replace",
      "替换"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新匹配"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找替换"
      }
    ],
    "file": "js/tools/regex.js"
  },
  {
    "id": "text",
    "group": "编码转换",
    "title": "进制与文本",
    "desc": "任意进制大整数互转、命名风格与行级文本整理",
    "icon": "i-type",
    "keywords": [
      "base",
      "hex",
      "radix",
      "camel",
      "snake",
      "kebab",
      "进制",
      "命名"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找替换"
      }
    ],
    "file": "js/tools/text.js"
  },
  {
    "id": "diff",
    "group": "文本",
    "title": "文本对比",
    "desc": "按行对比两段文本，高亮新增与删除，适合配置和代码对比",
    "icon": "i-code",
    "keywords": [
      "diff",
      "compare",
      "对比",
      "比较",
      "差异"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新对比"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/diff.js"
  },
  {
    "id": "markdown",
    "group": "文本",
    "title": "Markdown 预览",
    "desc": "本地 Markdown 基础语法预览，安全渲染不执行脚本",
    "icon": "i-file",
    "keywords": [
      "markdown",
      "md",
      "preview",
      "预览"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/markdown.js"
  },
  {
    "id": "lorem",
    "group": "文本",
    "title": "占位文本",
    "desc": "生成 Lorem Ipsum 或中文占位段落",
    "icon": "i-type",
    "keywords": [
      "lorem",
      "ipsum",
      "占位",
      "假文",
      "placeholder"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/lorem.js"
  },
  {
    "id": "notes",
    "group": "文本",
    "title": "便签",
    "desc": "多文档便签：行号与语法着色、查找高亮、撤销重做、全库搜索、行操作与锁定，内容只存本机",
    "icon": "i-file",
    "keywords": [
      "notes",
      "notepad",
      "便签",
      "记事本",
      "草稿",
      "scratch",
      "行号",
      "查找",
      "撤销"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找高亮"
      },
      {
        "keys": [
          "Ctrl",
          "H"
        ],
        "label": "替换"
      },
      {
        "keys": [
          "Ctrl",
          "S"
        ],
        "label": "保存"
      },
      {
        "keys": [
          "Ctrl",
          "Z"
        ],
        "label": "撤销"
      },
      {
        "keys": [
          "Ctrl",
          "Shift",
          "N"
        ],
        "label": "新建便签"
      },
      {
        "keys": [
          "Alt",
          "↑/↓"
        ],
        "label": "移动行"
      },
      {
        "keys": [
          "Ctrl",
          "/"
        ],
        "label": "注释行"
      }
    ],
    "file": "js/tools/notes.js"
  },
  {
    "id": "convert",
    "group": "时间与计算",
    "title": "单位换算",
    "desc": "长度、质量、温度、面积、体积、速度、时间、数据、压力、能量、功率等换算",
    "icon": "i-shuffle",
    "keywords": [
      "convert",
      "unit",
      "length",
      "weight",
      "temperature",
      "data",
      "pressure",
      "energy",
      "power",
      "force",
      "angle",
      "frequency",
      "fuel",
      "换算",
      "单位",
      "压力",
      "能量",
      "功率",
      "力",
      "角度",
      "频率",
      "油耗"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新计算"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/convert.js"
  },
  {
    "id": "cron",
    "group": "时间与计算",
    "title": "Cron 解析",
    "desc": "解析 Cron 表达式，支持昵称/L/W/#/?，显示未来执行时间",
    "icon": "i-clock",
    "keywords": [
      "cron",
      "schedule",
      "定时",
      "计划任务",
      "quartz",
      "@daily",
      "L",
      "W",
      "#"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/cron.js"
  },
  {
    "id": "chmod",
    "group": "时间与计算",
    "title": "Chmod 计算器",
    "desc": "Linux 权限数字与符号互转，支持特殊位",
    "icon": "i-lock",
    "keywords": [
      "chmod",
      "permission",
      "权限",
      "linux",
      "755"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/chmod.js"
  },
  {
    "id": "color",
    "group": "图像 / 颜色",
    "title": "颜色转换",
    "desc": "HSV 拾色器、HEX/RGB/HSL/HSV/CMYK 互转、明暗刻度、配色与对比度",
    "icon": "i-sparkles",
    "keywords": [
      "color",
      "hex",
      "rgb",
      "hsl",
      "hsv",
      "cmyk",
      "contrast",
      "palette",
      "颜色",
      "拾色",
      "对比度",
      "调色",
      "配色"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "随机颜色"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/color.js"
  },
  {
    "id": "cidr",
    "group": "时间与计算",
    "title": "CIDR 计算器",
    "desc": "IPv4 子网/CIDR 计算：掩码、范围、主机数",
    "icon": "i-hash",
    "keywords": [
      "cidr",
      "subnet",
      "ip",
      "mask",
      "子网",
      "掩码"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/cidr.js"
  },
  {
    "id": "escape",
    "group": "编码转换",
    "title": "文本转义",
    "desc": "HTML/JSON/Unicode/URL/Hex 转义与反转义",
    "icon": "i-code",
    "keywords": [
      "escape",
      "unescape",
      "html",
      "unicode",
      "转义"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "执行"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/escape.js"
  },
  {
    "id": "random",
    "group": "生成器",
    "title": "随机数生成",
    "desc": "生成加密安全的随机整数与不重复抽样",
    "icon": "i-shuffle",
    "keywords": [
      "random",
      "number",
      "随机数",
      "抽样"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/random.js"
  },
  {
    "id": "password",
    "group": "加解密",
    "title": "密码强度",
    "desc": "密码强度检查与随机密码生成，本地计算",
    "icon": "i-lock",
    "keywords": [
      "password",
      "strength",
      "密码",
      "强度",
      "随机"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成密码"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/password.js"
  },
  {
    "id": "image-base64",
    "group": "图像 / 颜色",
    "title": "图片 Base64",
    "desc": "图片转 DataURL / Base64 / CSS / HTML / Markdown，也支持反向预览",
    "icon": "i-file",
    "keywords": [
      "image",
      "base64",
      "dataurl",
      "css",
      "markdown",
      "图片",
      "内联"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "选择图片"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/image-base64.js"
  },
  {
    "id": "http-parser",
    "group": "开发辅助",
    "title": "HTTP 报文解析",
    "desc": "解析 HTTP 请求/响应报文，纯本地不发送请求",
    "icon": "i-code",
    "keywords": [
      "http",
      "request",
      "response",
      "header",
      "报文"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/http-parser.js"
  },
  {
    "id": "git",
    "group": "命令参考",
    "title": "Git 命令",
    "desc": "常用 Git 命令速查：支持搜索并查看含义、用法与示例",
    "icon": "i-git",
    "keywords": [
      "git",
      "版本控制",
      "commit",
      "branch",
      "merge",
      "rebase"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/git.js",
    "extra": [
      "js/data/git-data.js"
    ]
  },
  {
    "id": "linux",
    "group": "命令参考",
    "title": "Linux 命令",
    "desc": "常用 Linux Shell 命令速查：支持搜索并查看含义、用法与示例",
    "icon": "i-terminal",
    "keywords": [
      "linux",
      "shell",
      "bash",
      "命令",
      "终端",
      "ls",
      "grep"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/linux.js",
    "extra": [
      "js/tools/linux-ext.js",
      "js/data/linux-data.js"
    ]
  },
  {
    "id": "windows",
    "group": "命令参考",
    "title": "Windows 命令",
    "desc": "常用 Windows（CMD / PowerShell）命令速查：支持搜索并查看含义、用法与示例",
    "icon": "i-windows",
    "keywords": [
      "windows",
      "cmd",
      "powershell",
      "命令",
      "bat",
      "终端"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/windows.js",
    "extra": [
      "js/data/windows-data.js"
    ]
  },
  {
    "id": "docker",
    "group": "命令参考",
    "title": "Docker 命令",
    "desc": "常用 Docker / Docker Compose 命令速查：支持搜索并查看含义、用法与示例",
    "icon": "i-docker",
    "keywords": [
      "docker",
      "容器",
      "镜像",
      "compose",
      "dockerfile",
      "container",
      "image"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/docker.js",
    "extra": [
      "js/data/docker-data.js"
    ]
  },
  {
    "id": "shell",
    "group": "命令参考",
    "title": "Shell 脚本",
    "desc": "Bash / Zsh 脚本语法与常用 Shell 命令速查：变量、条件、循环、函数、重定向等",
    "icon": "i-shell",
    "keywords": [
      "shell",
      "bash",
      "zsh",
      "脚本",
      "sh",
      "语法",
      "变量",
      "循环",
      "函数"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/shell.js",
    "extra": [
      "js/data/shell-data.js"
    ]
  },
  {
    "id": "npm",
    "group": "命令参考",
    "title": "npm 命令",
    "desc": "常用 npm / npx 命令速查：安装、脚本、发布、配置与依赖排查",
    "icon": "i-npm",
    "keywords": [
      "npm",
      "npx",
      "node",
      "package.json",
      "依赖",
      "scripts",
      "前端"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/npm.js",
    "extra": [
      "js/data/npm-data.js"
    ]
  },
  {
    "id": "maven",
    "group": "命令参考",
    "title": "Maven 命令",
    "desc": "常用 Maven 命令速查：生命周期、依赖分析、多模块、发布与调试",
    "icon": "i-maven",
    "keywords": [
      "maven",
      "mvn",
      "java",
      "pom",
      "构建",
      "依赖",
      "jar"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/maven.js",
    "extra": [
      "js/data/maven-data.js"
    ]
  },
  {
    "id": "python",
    "group": "命令参考",
    "title": "Python / pip",
    "desc": "常用 Python 与 pip 命令速查：虚拟环境、依赖管理、运行调试与语法片段",
    "icon": "i-python",
    "keywords": [
      "python",
      "pip",
      "venv",
      "conda",
      "pytest",
      "虚拟环境",
      "依赖"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/python.js",
    "extra": [
      "js/data/python-data.js"
    ]
  },
  {
    "id": "curl",
    "group": "命令参考",
    "title": "curl 命令",
    "desc": "常用 curl 命令速查：请求方法、请求头、认证、上传下载与调试",
    "icon": "i-curl",
    "keywords": [
      "curl",
      "http",
      "https",
      "api",
      "请求",
      "header",
      "下载"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/curl.js",
    "extra": [
      "js/data/curl-data.js"
    ]
  },
  {
    "id": "kubectl",
    "group": "命令参考",
    "title": "Kubernetes / kubectl",
    "desc": "常用 kubectl 命令速查：资源查看、部署、日志排查、扩缩容与配置",
    "icon": "i-kubernetes",
    "keywords": [
      "kubernetes",
      "k8s",
      "kubectl",
      "pod",
      "deploy",
      "容器",
      "集群"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/kubectl.js",
    "extra": [
      "js/data/kubectl-data.js"
    ]
  },
  {
    "id": "gradle",
    "group": "命令参考",
    "title": "Gradle 命令",
    "desc": "常用 Gradle 命令速查：构建、任务、依赖、多项目、发布与性能优化",
    "icon": "i-gradle",
    "keywords": [
      "gradle",
      "gradlew",
      "java",
      "kotlin",
      "构建",
      "依赖",
      "任务"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/gradle.js",
    "extra": [
      "js/data/gradle-data.js"
    ]
  },
  {
    "id": "terraform",
    "group": "命令参考",
    "title": "Terraform 命令",
    "desc": "Terraform 初始化、计划应用、状态管理、变量、模块与调试速查",
    "icon": "i-terraform",
    "keywords": [
      "terraform",
      "iac",
      "基础设施",
      "plan",
      "apply",
      "state",
      "module"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/terraform.js",
    "extra": [
      "js/data/terraform-data.js"
    ]
  },
  {
    "id": "helm",
    "group": "命令参考",
    "title": "Helm 命令",
    "desc": "Helm 仓库、安装升级、回滚、模板渲染与依赖管理速查",
    "icon": "i-helm",
    "keywords": [
      "helm",
      "kubernetes",
      "chart",
      "k8s",
      "发布",
      "模板"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/helm.js",
    "extra": [
      "js/data/helm-data.js"
    ]
  },
  {
    "id": "redis",
    "group": "命令参考",
    "title": "Redis CLI",
    "desc": "常用 Redis 命令速查：连接、数据类型、键管理、事务脚本与运维",
    "icon": "i-redis",
    "keywords": [
      "redis",
      "redis-cli",
      "缓存",
      "key",
      "hash",
      "list",
      "set",
      "zset"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/redis.js",
    "extra": [
      "js/data/redis-data.js"
    ]
  },
  {
    "id": "database",
    "group": "命令参考",
    "title": "MySQL / PostgreSQL",
    "desc": "MySQL 与 PostgreSQL 命令行速查：连接、库表、查询、权限、备份与诊断",
    "icon": "i-database",
    "keywords": [
      "mysql",
      "postgresql",
      "psql",
      "数据库",
      "sql",
      "备份",
      "权限"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/database.js",
    "extra": [
      "js/data/database-data.js"
    ]
  },
  {
    "id": "vim",
    "group": "命令参考",
    "title": "Vim 快捷键",
    "desc": "Vim 模式切换、移动、编辑、搜索替换、分屏、宏与常用配置速查",
    "icon": "i-vim",
    "keywords": [
      "vim",
      "vi",
      "neovim",
      "快捷键",
      "编辑器",
      "normal",
      "visual"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/vim.js",
    "extra": [
      "js/data/vim-data.js"
    ]
  },
  {
    "id": "tmux",
    "group": "命令参考",
    "title": "tmux 命令",
    "desc": "tmux 会话、窗口、面板、复制模式与常用配置速查",
    "icon": "i-tmux",
    "keywords": [
      "tmux",
      "终端",
      "会话",
      "分屏",
      "session",
      "window",
      "pane"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/tmux.js",
    "extra": [
      "js/data/tmux-data.js"
    ]
  },
  {
    "id": "ssh",
    "group": "命令参考",
    "title": "SSH / SCP / rsync",
    "desc": "SSH 连接、密钥、端口转发、SCP 与 rsync 传输速查",
    "icon": "i-ssh",
    "keywords": [
      "ssh",
      "scp",
      "rsync",
      "密钥",
      "端口转发",
      "远程",
      "免密"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/ssh.js",
    "extra": [
      "js/data/ssh-data.js"
    ]
  },
  {
    "id": "make",
    "group": "命令参考",
    "title": "Makefile",
    "desc": "make 用法与 Makefile 语法：变量、规则、自动变量、函数与常用片段",
    "icon": "i-make",
    "keywords": [
      "make",
      "makefile",
      "构建",
      "变量",
      "规则",
      "phony"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/make.js",
    "extra": [
      "js/data/make-data.js"
    ]
  },
  {
    "id": "nginx",
    "group": "命令参考",
    "title": "Nginx 命令",
    "desc": "Nginx 启停重载、配置检查、反向代理、负载均衡、缓存与 HTTPS 速查",
    "icon": "i-nginx",
    "keywords": [
      "nginx",
      "反向代理",
      "负载均衡",
      "https",
      "配置",
      "web"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/nginx.js",
    "extra": [
      "js/data/nginx-data.js"
    ]
  },
  {
    "id": "systemd",
    "group": "命令参考",
    "title": "systemd / journalctl",
    "desc": "systemd 服务管理、单元文件、定时器与 journalctl 日志查询速查",
    "icon": "i-systemd",
    "keywords": [
      "systemd",
      "systemctl",
      "journalctl",
      "服务",
      "单元",
      "日志",
      "timer"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/systemd.js",
    "extra": [
      "js/data/systemd-data.js"
    ]
  },
  {
    "id": "cloud",
    "group": "命令参考",
    "title": "云 CLI",
    "desc": "AWS / GCP / Azure 常用 CLI 命令速查：认证、存储、计算与权限",
    "icon": "i-cloud",
    "keywords": [
      "aws",
      "gcloud",
      "azure",
      "az",
      "云",
      "cli",
      "s3",
      "gcs",
      "blob"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/cloud.js",
    "extra": [
      "js/data/cloud-data.js"
    ]
  },
  {
    "id": "http-ref",
    "group": "命令参考",
    "title": "HTTP 状态 / MIME",
    "desc": "HTTP 状态码、请求方法、常用请求响应头与 MIME 类型参考",
    "icon": "i-http",
    "keywords": [
      "http",
      "status",
      "mime",
      "状态码",
      "header",
      "content-type",
      "404"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/http-ref.js",
    "extra": [
      "js/data/http-ref-data.js"
    ]
  },
  {
    "id": "ansible",
    "group": "命令参考",
    "title": "Ansible 命令",
    "desc": "Ansible ad-hoc、Playbook、变量事实、角色集合、Vault 与排错速查",
    "icon": "i-ansible",
    "keywords": [
      "ansible",
      "playbook",
      "inventory",
      "role",
      "vault",
      "自动化",
      "配置管理"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/ansible.js",
    "extra": [
      "js/data/ansible-data.js"
    ]
  },
  {
    "id": "kafka",
    "group": "命令参考",
    "title": "Kafka 命令",
    "desc": "Kafka Topic、生产消费、消费组、分区副本、KRaft 与排错速查",
    "icon": "i-kafka",
    "keywords": [
      "kafka",
      "topic",
      "producer",
      "consumer",
      "partition",
      "消息队列"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/kafka.js",
    "extra": [
      "js/data/kafka-data.js"
    ]
  },
  {
    "id": "elasticsearch",
    "group": "命令参考",
    "title": "Elasticsearch",
    "desc": "ES 集群健康、索引管理、文档 CRUD、查询聚合、模板快照与排错速查",
    "icon": "i-elasticsearch",
    "keywords": [
      "elasticsearch",
      "es",
      "索引",
      "查询",
      "dsl",
      "聚合"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/elasticsearch.js",
    "extra": [
      "js/data/elasticsearch-data.js"
    ]
  },
  {
    "id": "mongodb",
    "group": "命令参考",
    "title": "MongoDB 命令",
    "desc": "MongoDB 连接、CRUD、聚合管道、索引、事务、复制集分片与备份速查",
    "icon": "i-mongodb",
    "keywords": [
      "mongodb",
      "mongo",
      "mongosh",
      "聚合",
      "索引",
      "复制集",
      "分片"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/mongodb.js",
    "extra": [
      "js/data/mongodb-data.js"
    ]
  },
  {
    "id": "github-actions",
    "group": "命令参考",
    "title": "GitHub Actions",
    "desc": "工作流语法、触发事件、矩阵、缓存产物、权限安全与常用 CI 片段速查",
    "icon": "i-github-actions",
    "keywords": [
      "github actions",
      "ci",
      "cd",
      "workflow",
      "yaml",
      "pipeline",
      "矩阵",
      "缓存"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦搜索"
      }
    ],
    "file": "js/tools/github-actions.js",
    "extra": [
      "js/data/github-actions-data.js"
    ]
  },
  {
    "id": "date-calc",
    "group": "时间与计算",
    "title": "日期计算器",
    "desc": "日期间隔、日期加减、工作日、周数与年龄计算",
    "icon": "i-clock",
    "keywords": [
      "date",
      "day",
      "workday",
      "日期",
      "天数",
      "工作日",
      "年龄",
      "周数"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "计算"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/date-calc.js"
  },
  {
    "id": "rmb",
    "group": "时间与计算",
    "title": "金额大写",
    "desc": "数字与人民币中文大写互转，支持角分与万亿级",
    "icon": "i-calc",
    "keywords": [
      "rmb",
      "money",
      "uppercase",
      "人民币",
      "大写",
      "金额",
      "财务"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/rmb.js"
  },
  {
    "id": "text-stats",
    "group": "文本",
    "title": "文本统计",
    "desc": "字符、行、段落、单词、字节、阅读时长与字符频率",
    "icon": "i-type",
    "keywords": [
      "stats",
      "count",
      "word",
      "char",
      "统计",
      "字数",
      "行数",
      "字符频率"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新统计"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/text-stats.js"
  },
  {
    "id": "table-convert",
    "group": "数据格式",
    "title": "表格转换",
    "desc": "CSV / TSV / JSON 转 Markdown、SQL INSERT、HTML、JSON",
    "icon": "i-list",
    "keywords": [
      "csv",
      "tsv",
      "markdown",
      "sql",
      "html",
      "table",
      "表格",
      "转换",
      "insert"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/table-convert.js"
  },
  {
    "id": "xml",
    "group": "数据格式",
    "title": "XML 格式化 / 校验",
    "desc": "XML 美化、压缩、合法性检查与 XML → JSON",
    "icon": "i-file",
    "keywords": [
      "xml",
      "format",
      "minify",
      "validate",
      "json",
      "格式化",
      "校验",
      "美化"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "执行"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/xml.js"
  },
  {
    "id": "curl-code",
    "group": "开发辅助",
    "title": "cURL ↔ 代码",
    "desc": "curl 转 fetch / axios / Python / Go / Java / Postman，支持基础反向",
    "icon": "i-curl",
    "keywords": [
      "curl",
      "fetch",
      "axios",
      "python",
      "go",
      "java",
      "postman",
      "请求",
      "代码"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/curl-code.js"
  },
  {
    "id": "json-model",
    "group": "开发辅助",
    "title": "JSON → 代码模型",
    "desc": "根据 JSON 生成 TypeScript / Go / Java / Python 模型",
    "icon": "i-braces",
    "keywords": [
      "json",
      "typescript",
      "go",
      "java",
      "python",
      "model",
      "interface",
      "struct",
      "代码生成"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/json-model.js"
  },
  {
    "id": "cert",
    "group": "加解密",
    "title": "证书解析",
    "desc": "X.509 证书主体、SAN、有效期、公钥、扩展与指纹",
    "icon": "i-shield",
    "keywords": [
      "cert",
      "certificate",
      "x509",
      "pem",
      "san",
      "tls",
      "ssl",
      "证书",
      "指纹"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "解析"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/cert.js"
  },
  {
    "id": "jwt-sign",
    "group": "加解密",
    "title": "JWT 解码 / 签名 / 验签",
    "desc": "本地解码 JWT，或用 WebCrypto 签名与校验 HS256/384/512、RS256/384/512",
    "icon": "i-key",
    "keywords": [
      "jwt",
      "jose",
      "decode",
      "sign",
      "verify",
      "hs256",
      "rs256",
      "token",
      "解码",
      "签名",
      "验签"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "执行"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/jwt-sign.js"
  },
  {
    "id": "test-data",
    "group": "生成器",
    "title": "测试数据生成",
    "desc": "生成姓名、邮箱、手机号、身份证、银行卡、地址等模拟数据",
    "icon": "i-shuffle",
    "keywords": [
      "mock",
      "faker",
      "test",
      "data",
      "seed",
      "测试数据",
      "模拟数据",
      "随机"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦条数"
      }
    ],
    "file": "js/tools/test-data.js"
  },
  {
    "id": "encoding",
    "group": "编码转换",
    "title": "文本编码转换",
    "desc": "UTF-8 / GBK / UTF-16LE / Hex / Base64 互转与乱码还原",
    "icon": "i-type",
    "keywords": [
      "encoding",
      "gbk",
      "utf8",
      "utf-16",
      "hex",
      "base64",
      "mojibake",
      "编码",
      "乱码"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "转换"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/encoding.js"
  },
  {
    "id": "jsonpath",
    "group": "数据格式",
    "title": "JSONPath 查询",
    "desc": "按 JSONPath 提取 JSON 数据，支持递归、切片、联合与过滤",
    "icon": "i-search",
    "keywords": [
      "jsonpath",
      "json",
      "query",
      "filter",
      "查询",
      "过滤",
      "提取"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "执行"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦表达式"
      }
    ],
    "file": "js/tools/jsonpath.js"
  },
  {
    "id": "id-validate",
    "group": "开发辅助",
    "title": "身份证 / 银行卡校验",
    "desc": "身份证校验位与出生日期、银行卡 Luhn 与卡组织识别",
    "icon": "i-shield",
    "keywords": [
      "idcard",
      "bankcard",
      "luhn",
      "身份证",
      "银行卡",
      "校验",
      "实名"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "校验"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦输入"
      }
    ],
    "file": "js/tools/id-validate.js"
  },
  {
    "id": "qr",
    "group": "生成器",
    "title": "二维码生成",
    "desc": "纯本地 QR Code 生成，支持 L/M/Q/H 容错与 PNG / SVG 导出",
    "icon": "i-maximize",
    "keywords": [
      "qr",
      "qrcode",
      "二维码",
      "扫码",
      "生成"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "生成"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦内容"
      }
    ],
    "file": "js/tools/qr.js"
  },
  {
    "id": "image-compress",
    "group": "图像 / 颜色",
    "title": "图片压缩 / 格式转换",
    "desc": "本地缩放压缩图片，输出 JPEG / WebP / PNG，支持拖动对比与体积节省统计",
    "icon": "i-shrink",
    "keywords": [
      "image",
      "compress",
      "resize",
      "webp",
      "jpeg",
      "png",
      "quality",
      "图片",
      "压缩",
      "转码",
      "缩放"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新压缩"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "选择图片"
      }
    ],
    "file": "js/tools/image-compress.js"
  },
  {
    "id": "gradient",
    "group": "图像 / 颜色",
    "title": "CSS 渐变生成器",
    "desc": "线性 / 径向 / 锥形渐变，多色标实时编辑，输出 CSS / Tailwind / React",
    "icon": "i-wand",
    "keywords": [
      "gradient",
      "css",
      "linear",
      "radial",
      "conic",
      "渐变色",
      "背景",
      "配色"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "随机渐变"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦角度"
      }
    ],
    "file": "js/tools/gradient.js"
  },
  {
    "id": "shadow-radius",
    "group": "图像 / 颜色",
    "title": "CSS 阴影与圆角",
    "desc": "多层 box-shadow 与独立四角圆角可视化调整，输出 CSS / Tailwind",
    "icon": "i-maximize",
    "keywords": [
      "shadow",
      "box-shadow",
      "radius",
      "border-radius",
      "css",
      "阴影",
      "圆角",
      "卡片"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "随机样式"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦预设"
      }
    ],
    "file": "js/tools/shadow-radius.js"
  },
  {
    "id": "palette",
    "group": "图像 / 颜色",
    "title": "图片调色板提取",
    "desc": "从图片量化提取主色，输出 CSS 变量 / Tailwind 配置 / JSON",
    "icon": "i-list",
    "keywords": [
      "palette",
      "color",
      "extract",
      "image",
      "调色板",
      "主色",
      "取色",
      "配色"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新提取"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "选择图片"
      }
    ],
    "file": "js/tools/palette.js"
  },
  {
    "id": "colorblind",
    "group": "图像 / 颜色",
    "title": "色盲模拟",
    "desc": "模拟红 / 绿 / 蓝 / 全色盲下的配色，提示区分度不足的颜色对",
    "icon": "i-shield",
    "keywords": [
      "colorblind",
      "cvd",
      "accessibility",
      "a11y",
      "色盲",
      "无障碍",
      "对比度"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "切换类型"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦类型"
      }
    ],
    "file": "js/tools/colorblind.js"
  },
  {
    "id": "image-crop",
    "group": "图像 / 颜色",
    "title": "图片裁剪",
    "desc": "拖拽框选裁剪区域，锁定比例、旋转翻转、圆形头像，本地输出图片",
    "icon": "i-maximize",
    "keywords": [
      "crop",
      "image",
      "avatar",
      "rotate",
      "flip",
      "裁剪",
      "图片",
      "头像",
      "旋转",
      "翻转"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重置裁剪框"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "选择图片"
      }
    ],
    "file": "js/tools/image-crop.js"
  },
  {
    "id": "watermark-remover",
    "group": "图像 / 颜色",
    "title": "图片去水印",
    "desc": "框选水印区域，智能擦除只去掉水印像素并保留背景纹理，另有中值 / 克隆 / 模糊 / 纯色方式，可撤销",
    "icon": "i-broom",
    "keywords": [
      "watermark",
      "remove",
      "inpaint",
      "去水印",
      "擦除",
      "修复",
      "图片"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "应用修复"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "选择图片"
      }
    ],
    "file": "js/tools/watermark-remover.js"
  },
  {
    "id": "api-client",
    "group": "开发辅助",
    "title": "接口调试",
    "desc": "Postman 风格接口调试：请求集合、环境变量、历史保存到本地 JSON，可经本地代理发送",
    "icon": "i-http",
    "keywords": [
      "api",
      "http",
      "postman",
      "rest",
      "request",
      "collection",
      "env",
      "proxy",
      "接口",
      "调试",
      "请求",
      "代理",
      "环境变量"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "发送"
      },
      {
        "keys": [
          "Ctrl",
          "S"
        ],
        "label": "保存"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "聚焦 URL"
      }
    ],
    "file": "js/tools/api-client.js"
  }
];
