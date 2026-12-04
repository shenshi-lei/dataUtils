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
    "group": "时间",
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
    "id": "jwt",
    "group": "数据格式",
    "title": "JWT 解析",
    "desc": "解码 Header / Payload 并检查 exp、iat、nbf",
    "icon": "i-key",
    "keywords": [
      "jwt",
      "token",
      "jose",
      "bearer",
      "解码"
    ],
    "shortcuts": [
      {
        "keys": [
          "Ctrl",
          "Enter"
        ],
        "label": "重新解析"
      },
      {
        "keys": [
          "Ctrl",
          "F"
        ],
        "label": "查找"
      }
    ],
    "file": "js/tools/jwt.js"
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
    "group": "文本",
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
    "group": "换算计算",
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
    "group": "换算计算",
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
    "group": "换算计算",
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
    "group": "前端工具",
    "title": "颜色转换",
    "desc": "HEX/RGB/HSL/HSV/CMYK 互转、预览、调色与对比度检查",
    "icon": "i-sparkles",
    "keywords": [
      "color",
      "hex",
      "rgb",
      "hsl",
      "hsv",
      "cmyk",
      "contrast",
      "颜色",
      "对比度",
      "调色"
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
    "file": "js/tools/color.js"
  },
  {
    "id": "cidr",
    "group": "换算计算",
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
    "group": "文本",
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
    "group": "前端工具",
    "title": "图片 Base64",
    "desc": "本地图片转 DataURL/Base64，支持预览；不上传",
    "icon": "i-file",
    "keywords": [
      "image",
      "base64",
      "dataurl",
      "图片"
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
  }
];
