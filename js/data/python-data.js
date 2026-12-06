/* python.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 python.js 之前载入，挂到 window.PythonData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '环境管理', '包管理', '虚拟环境', '运行脚本', '调试测试',
    '语法速查', '标准库', '模块与导入', '异步并发', '文件与数据', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'python --version',
      title: '查看 Python 版本',
      cat: '环境管理',
      desc: '确认当前解释器版本。很多系统同时有 python 和 python3，Windows 还可用 py -0 列出所有版本。',
      usage: 'python --version / python3 --version',
      example: 'python --version\npython3 --version\npy -0\nwhere python\nwhich python3',
      tags: ['版本', 'python', '解释器', '环境']
    },
    {
      cmd: 'python script.py',
      title: '运行脚本',
      cat: '运行脚本',
      desc: '用当前解释器执行脚本。脚本参数通过 sys.argv 获取；-u 关闭输出缓冲，适合日志实时输出。',
      usage: 'python script.py [args]',
      example: 'python app.py\npython -u worker.py --debug\npython -m package.module\npython -c "print(1 + 2)"',
      tags: ['运行', '脚本', 'argv', 'python']
    },
    {
      cmd: 'python -m http.server',
      title: '快速启动静态服务器',
      cat: '标准库',
      desc: '在当前目录启动 HTTP 静态文件服务，默认 8000 端口。适合临时预览或局域网传文件。',
      usage: 'python -m http.server [port]',
      example: 'python -m http.server\npython -m http.server 8080\npython -m http.server 8000 --bind 127.0.0.1\npython -m http.server --directory ./dist 9000',
      tags: ['http.server', '静态服务', '预览', '端口']
    },
    {
      cmd: 'python -m venv',
      title: '创建虚拟环境',
      cat: '虚拟环境',
      desc: '为项目创建独立解释器和 site-packages，避免全局依赖冲突。创建后需激活。',
      usage: 'python -m venv .venv',
      example: 'python -m venv .venv\npython3 -m venv .venv\npython -m venv --system-site-packages .venv\n\n# 激活后安装依赖\npip install -r requirements.txt',
      tags: ['venv', '虚拟环境', '隔离', '依赖']
    },
    {
      cmd: 'source .venv/bin/activate',
      title: '激活虚拟环境（Linux/macOS）',
      cat: '虚拟环境',
      desc: '激活后 python/pip 指向虚拟环境。deactivate 退出。',
      usage: 'source .venv/bin/activate',
      example: 'source .venv/bin/activate\nwhich python\npip install requests\ndeactivate',
      tags: ['activate', 'venv', 'Linux', 'macOS']
    },
    {
      cmd: '.venv\\Scripts\\activate',
      title: '激活虚拟环境（Windows）',
      cat: '虚拟环境',
      desc: 'Windows PowerShell/CMD 的激活脚本。PowerShell 执行策略受限时需先调整或使用 .ps1。',
      usage: '.venv\\Scripts\\activate',
      example: '# PowerShell\n.\\.venv\\Scripts\\Activate.ps1\n\n# CMD\n.venv\\Scripts\\activate.bat\n\ndeactivate',
      tags: ['activate', 'venv', 'Windows', 'PowerShell']
    },
    {
      cmd: 'pip install',
      title: '安装包',
      cat: '包管理',
      desc: '从 PyPI 安装包。建议在虚拟环境中操作；-r 读 requirements；-e 可编辑安装；--upgrade 升级。',
      usage: 'pip install <pkg>',
      example: 'pip install requests\npip install "django>=4.2,<5"\npip install -r requirements.txt\npip install -e .\npip install --upgrade pip',
      tags: ['pip', 'install', '依赖', 'PyPI']
    },
    {
      cmd: 'pip install -r requirements.txt',
      title: '安装项目依赖',
      cat: '包管理',
      desc: '按 requirements 文件安装固定版本，保证环境可复现。CI 和部署常用。',
      usage: 'pip install -r requirements.txt',
      example: 'pip install -r requirements.txt\npip install -r requirements-dev.txt\npip install --no-cache-dir -r requirements.txt',
      tags: ['requirements', '依赖', '复现', '部署']
    },
    {
      cmd: 'pip freeze',
      title: '导出已安装依赖',
      cat: '包管理',
      desc: '输出当前环境中已安装包及版本，通常重定向到 requirements.txt。建议在干净虚拟环境中执行。',
      usage: 'pip freeze > requirements.txt',
      example: 'pip freeze > requirements.txt\npip freeze | grep -i django\npip list --format=freeze',
      tags: ['freeze', 'requirements', '导出', '版本']
    },
    {
      cmd: 'pip uninstall',
      title: '卸载包',
      cat: '包管理',
      desc: '卸载指定包；-y 跳过确认；-r 按 requirements 批量卸载。',
      usage: 'pip uninstall <pkg>',
      example: 'pip uninstall requests\npip uninstall -y requests\npip uninstall -r requirements.txt -y',
      tags: ['uninstall', '卸载', 'pip', '依赖']
    },
    {
      cmd: 'pip list',
      title: '列出已安装包',
      cat: '包管理',
      desc: '列出当前环境包及版本；--outdated 只看可升级的；--format=json 便于脚本处理。',
      usage: 'pip list [--outdated]',
      example: 'pip list\npip list --outdated\npip list --format=json\npip list | grep -i flask',
      tags: ['list', '包', '版本', 'outdated']
    },
    {
      cmd: 'pip show',
      title: '查看包详情',
      cat: '包管理',
      desc: '显示包版本、依赖、安装位置、主页等信息。排查版本冲突时很有用。',
      usage: 'pip show <pkg>',
      example: 'pip show requests\npip show -f requests\npip show pip',
      tags: ['show', '包信息', '依赖', '位置']
    },
    {
      cmd: 'pip index versions',
      title: '查看可用版本',
      cat: '包管理',
      desc: '查询 PyPI 上某包可用版本（替代已废弃的 pip search）。',
      usage: 'pip index versions <pkg>',
      example: 'pip index versions django\npip index versions requests\n\n# 旧版本 pip\npip install django==',
      tags: ['index', '版本', 'PyPI', '查询']
    },
    {
      cmd: 'pip install -e .',
      title: '可编辑安装当前项目',
      cat: '包管理',
      desc: '以开发模式安装当前目录项目，源码修改立即生效，适合开发库或 CLI。',
      usage: 'pip install -e .',
      example: 'pip install -e .\npip install -e ".[dev]"\npip install -e ./my-package',
      tags: ['editable', '开发模式', '项目', '安装']
    },
    {
      cmd: 'pip check',
      title: '检查依赖冲突',
      cat: '包管理',
      desc: '检查已安装包之间的版本依赖是否冲突，快速定位不兼容问题。',
      usage: 'pip check',
      example: 'pip check\npip check -v',
      tags: ['check', '依赖冲突', '版本', '排查']
    },
    {
      cmd: 'pip cache',
      title: '缓存管理',
      cat: '包管理',
      desc: '查看或清理 pip 下载缓存；dir 显示缓存目录，purge 清空。',
      usage: 'pip cache dir|list|purge',
      example: 'pip cache dir\npip cache list\npip cache purge\npip install --no-cache-dir requests',
      tags: ['cache', '缓存', '清理', 'pip']
    },
    {
      cmd: 'pip config',
      title: 'pip 配置',
      cat: '包管理',
      desc: '管理全局/用户/项目配置，常用来设置国内镜像源。',
      usage: 'pip config set|get|list',
      example: 'pip config list\npip config set global.index-url https://pypi.tuna.tsinghua.edu.cn/simple\npip config set install.trusted-host pypi.tuna.tsinghua.edu.cn\npip config unset global.index-url',
      tags: ['config', '镜像', 'index-url', '配置']
    },
    {
      cmd: 'python -m pip',
      title: '用模块方式运行 pip',
      cat: '包管理',
      desc: '明确使用当前解释器对应的 pip，避免多版本环境下 pip 指向错误。推荐写法。',
      usage: 'python -m pip <args>',
      example: 'python -m pip install requests\npython3 -m pip --version\npy -3.12 -m pip install -U pip',
      tags: ['pip', '模块', '多版本', '解释器']
    },
    {
      cmd: 'pip download',
      title: '下载包不安装',
      cat: '包管理',
      desc: '把包及依赖下载到本地目录，适合离线部署或审计。',
      usage: 'pip download -d DIR <pkg>',
      example: 'pip download -d ./wheels requests\npip download -d ./wheels -r requirements.txt\npip download --no-deps -d ./wheels flask',
      tags: ['download', '离线', 'wheel', '部署']
    },
    {
      cmd: 'pip wheel',
      title: '构建 wheel 包',
      cat: '包管理',
      desc: '为依赖构建 wheel，配合 --no-deps 可预先编译，加速后续离线安装。',
      usage: 'pip wheel -w DIR <pkg>',
      example: 'pip wheel -w ./wheels -r requirements.txt\npip wheel -w ./wheels --no-deps .',
      tags: ['wheel', '构建', '离线', '编译']
    },
    {
      cmd: 'conda create / activate',
      title: 'Conda 环境',
      cat: '虚拟环境',
      desc: 'Conda 管理 Python 版本与非 Python 依赖。创建、激活、安装、导出环境。',
      usage: 'conda create -n NAME python=3.12',
      example: 'conda create -n app python=3.12\nconda activate app\nconda install numpy pandas\nconda deactivate\nconda env export > environment.yml\nconda env create -f environment.yml',
      tags: ['conda', '环境', '数据科学', '依赖']
    },
    {
      cmd: 'poetry',
      title: 'Poetry 依赖管理',
      cat: '虚拟环境',
      desc: '基于 pyproject.toml 的依赖与虚拟环境管理，锁文件保证可复现。',
      usage: 'poetry add / poetry install / poetry run',
      example: 'poetry new demo\npoetry add requests\npoetry add --group dev pytest\npoetry install\npoetry run python app.py\npoetry export -f requirements.txt --output requirements.txt',
      tags: ['poetry', 'pyproject', '依赖', '锁文件']
    },
    {
      cmd: 'uv',
      title: 'uv 快速包管理',
      cat: '虚拟环境',
      desc: 'Rust 编写的高速 Python 包/环境管理器，兼容 pip 工作流。',
      usage: 'uv venv / uv pip install',
      example: 'uv venv\nuv pip install -r requirements.txt\nuv pip compile requirements.in -o requirements.txt\nuv run python app.py\nuv add requests',
      tags: ['uv', '快速', '虚拟环境', '依赖']
    },
    {
      cmd: 'python -m pytest',
      title: '运行 pytest',
      cat: '调试测试',
      desc: '运行测试；-v 详细输出，-x 首次失败即停，-k 按名称筛选，--cov 覆盖率。',
      usage: 'python -m pytest [options]',
      example: 'python -m pytest\npython -m pytest -v\npython -m pytest -x -q\npython -m pytest -k "login and not slow"\npython -m pytest tests/test_api.py::test_create',
      tags: ['pytest', '测试', '覆盖率', '筛选']
    },
    {
      cmd: 'python -m unittest',
      title: '运行 unittest',
      cat: '调试测试',
      desc: '标准库测试框架。discover 自动发现测试；-v 详细输出。',
      usage: 'python -m unittest discover -v',
      example: 'python -m unittest\npython -m unittest discover -v\npython -m unittest tests.test_api\npython -m unittest tests.test_api.TestUser.test_login',
      tags: ['unittest', '测试', 'discover', '标准库']
    },
    {
      cmd: 'python -m pdb',
      title: '命令行调试',
      cat: '调试测试',
      desc: '内置调试器。常用命令：n 下一步、s 进入、c 继续、p 打印、b 断点、q 退出。',
      usage: 'python -m pdb script.py',
      example: 'python -m pdb app.py\n\n# 代码中插入断点\n# breakpoint()\n\npython -m pdb -c continue app.py',
      tags: ['pdb', '调试', '断点', 'breakpoint']
    },
    {
      cmd: 'python -i',
      title: '运行后进入交互模式',
      cat: '调试测试',
      desc: '执行脚本后进入 REPL，变量保留，便于检查运行结果。',
      usage: 'python -i script.py',
      example: 'python -i app.py\npython -i -c "x = 1"\n>>> print(x)',
      tags: ['交互', 'REPL', '调试', '变量']
    },
    {
      cmd: 'python -m json.tool',
      title: '格式化 JSON',
      cat: '标准库',
      desc: '校验并格式化 JSON；--indent 控制缩进，--sort-keys 排序。',
      usage: 'python -m json.tool file.json',
      example: 'python -m json.tool data.json\npython -m json.tool --indent 2 data.json\necho \'{"a":1}\' | python -m json.tool',
      tags: ['json', '格式化', '校验', '标准库']
    },
    {
      cmd: 'python -m compileall',
      title: '批量编译检查',
      cat: '调试测试',
      desc: '递归编译目录下所有 .py，检查语法错误并生成 pyc。',
      usage: 'python -m compileall DIR',
      example: 'python -m compileall .\npython -m compileall -q src\npython -m py_compile app.py',
      tags: ['compileall', '语法检查', 'pyc', '编译']
    },
    {
      cmd: 'ruff / black / mypy',
      title: '代码检查与格式化',
      cat: '调试测试',
      desc: 'ruff 快速 lint + 格式化；black 格式化；mypy 静态类型检查。通常配置在 CI 中。',
      usage: 'ruff check . / black . / mypy .',
      example: 'ruff check .\nruff check --fix .\nruff format .\nblack .\nmypy src',
      tags: ['ruff', 'black', 'mypy', 'lint']
    },
    {
      cmd: 'if __name__ == "__main__":',
      title: '脚本入口判断',
      cat: '语法速查',
      desc: '只有直接运行脚本时才执行该块；被 import 时不执行。是 Python 脚本的标准入口写法。',
      usage: 'if __name__ == "__main__": main()',
      example: 'def main():\n    print("run")\n\nif __name__ == "__main__":\n    main()',
      tags: ['main', '入口', 'import', '脚本']
    },
    {
      cmd: 'f-string',
      title: '格式化字符串',
      cat: '语法速查',
      desc: 'Python 3.6+ 的字符串插值，支持表达式、格式说明符和调试输出 =。',
      usage: 'f"{expr}"',
      example: 'name = "world"\nprint(f"hello {name}")\nprint(f"{3.14159:.2f}")\nprint(f"{name=}")\nprint(f"{1 + 2 = }")',
      tags: ['f-string', '格式化', '字符串', '表达式']
    },
    {
      cmd: 'list / dict comprehension',
      title: '推导式',
      cat: '语法速查',
      desc: '用一行生成列表、字典或集合，可带条件过滤。注意可读性，复杂逻辑用普通循环。',
      usage: '[expr for x in it if cond]',
      example: 'squares = [x * x for x in range(10)]\nevens = [x for x in range(10) if x % 2 == 0]\nmapping = {k: v for k, v in pairs}\nunique = {x for x in items}',
      tags: ['推导式', '列表', '字典', '过滤']
    },
    {
      cmd: 'with open(...)',
      title: '安全读写文件',
      cat: '标准库',
      desc: '上下文管理器自动关闭文件。指定 encoding 避免平台默认编码问题；newline="" 可保留原始换行。',
      usage: 'with open(path, "r", encoding="utf-8") as f:',
      example: 'with open("data.txt", "r", encoding="utf-8") as f:\n    for line in f:\n        print(line.rstrip())\n\nwith open("out.txt", "w", encoding="utf-8") as f:\n    f.write("hello\\n")',
      tags: ['open', '文件', 'encoding', 'with']
    },
    {
      cmd: 'pathlib.Path',
      title: '路径操作',
      cat: '标准库',
      desc: '面向对象的路径处理，跨平台。支持拼接、读取、遍历、创建目录。',
      usage: 'from pathlib import Path',
      example: 'from pathlib import Path\n\np = Path("data") / "input.txt"\nprint(p.exists(), p.suffix)\np.parent.mkdir(parents=True, exist_ok=True)\ntext = p.read_text(encoding="utf-8")\nfor f in Path(".").glob("**/*.py"):\n    print(f)',
      tags: ['pathlib', 'Path', '路径', '文件']
    },
    {
      cmd: 'argparse',
      title: '命令行参数解析',
      cat: '常用片段',
      desc: '标准库参数解析，支持位置参数、可选参数、子命令、类型转换和自动帮助。',
      usage: 'import argparse',
      example: 'import argparse\n\np = argparse.ArgumentParser()\np.add_argument("input")\np.add_argument("-o", "--output", default="out.txt")\np.add_argument("--verbose", action="store_true")\nargs = p.parse_args()\nprint(args.input, args.output, args.verbose)',
      tags: ['argparse', '参数', 'CLI', '标准库']
    },
    {
      cmd: 'logging',
      title: '日志记录',
      cat: '标准库',
      desc: '比 print 更适合生产：分级、格式化、输出到文件、按模块控制。',
      usage: 'import logging',
      example: 'import logging\n\nlogging.basicConfig(\n    level=logging.INFO,\n    format="%(asctime)s %(levelname)s %(name)s: %(message)s"\n)\nlog = logging.getLogger(__name__)\nlog.info("started")\nlog.error("failed")',
      tags: ['logging', '日志', '级别', '格式']
    },
    {
      cmd: 'try / except / finally',
      title: '异常处理',
      cat: '语法速查',
      desc: '捕获异常并处理；finally 总会执行；else 在无异常时执行。避免裸 except。',
      usage: 'try: ... except E as e: ... finally: ...',
      example: 'try:\n    value = int(text)\nexcept ValueError as e:\n    print("invalid:", e)\nexcept Exception as e:\n    raise\nelse:\n    print("ok")\nfinally:\n    cleanup()',
      tags: ['异常', 'try', 'except', 'finally']
    },
    {
      cmd: 'dataclass',
      title: '数据类',
      cat: '语法速查',
      desc: '自动生成 __init__、__repr__、__eq__ 等，适合承载结构化数据。',
      usage: '@dataclass class C: ...',
      example: 'from dataclasses import dataclass, field\n\n@dataclass\nclass User:\n    name: str\n    age: int = 0\n    tags: list[str] = field(default_factory=list)\n\nu = User("alice", 18)\nprint(u)',
      tags: ['dataclass', '数据类', '类型', '字段']
    },
    {
      cmd: 'typing',
      title: '类型注解',
      cat: '语法速查',
      desc: '为函数和变量添加类型提示，配合 mypy/pyright 做静态检查。运行时不强制。',
      usage: 'def f(x: int) -> str: ...',
      example: 'from typing import Optional\n\ndef greet(name: str, times: int = 1) -> str:\n    return (f"hi {name} ") * times\n\ndef find(key: str) -> Optional[int]:\n    return None\n\nitems: list[str] = []\n',
      tags: ['typing', '类型注解', 'mypy', '函数']
    },
    {
      cmd: 'python -m pip check',
      title: '依赖一致性检查',
      cat: '包管理',
      desc: '安装后检查依赖版本是否互相满足，快速发现 “package requires X but you have Y”。',
      usage: 'python -m pip check',
      example: 'python -m pip check\npython -m pip install --upgrade -r requirements.txt\npython -m pip check',
      tags: ['pip', 'check', '依赖冲突', '排查']
    },
    {
      cmd: 'python -m site',
      title: '查看模块搜索路径',
      cat: '环境管理',
      desc: '显示 sys.path、site-packages 位置和用户目录，排查 import 找不到包的问题。',
      usage: 'python -m site',
      example: 'python -m site\npython -c "import sys; print(sys.executable)"\npython -c "import sys; print(*sys.path, sep=\\"\\\\n\\")"',
      tags: ['site', 'sys.path', 'import', '排查']
    },
    {
      cmd: 'which python',
      title: '定位解释器路径',
      cat: '环境管理',
      desc: '查找当前 shell 使用的 python 可执行文件，确认是否指向虚拟环境。Windows 对应 where python。',
      usage: 'which python / where python',
      example: 'which python\nwhich python3\nwhere python\npython -c "import sys; print(sys.executable)"',
      tags: ['which', '路径', '解释器', '环境']
    },
    {
      cmd: 'pyenv versions',
      title: '列出 pyenv 版本',
      cat: '环境管理',
      desc: 'pyenv 管理多版本 Python；versions 查看已安装版本，global/local 切换全局或目录版本。',
      usage: 'pyenv versions',
      example: 'pyenv versions\npyenv install 3.12.3\npyenv global 3.12.3\npyenv local 3.11.9\npython --version',
      tags: ['pyenv', '多版本', '切换', '环境']
    },
    {
      cmd: 'sys.executable',
      title: '当前解释器路径',
      cat: '环境管理',
      desc: '在代码中获取正在运行的 Python 可执行文件路径，排查多环境与 pip 指向问题。',
      usage: 'import sys; print(sys.executable)',
      example: 'import sys\nprint(sys.executable)\nprint(sys.version)\nprint(sys.prefix)',
      tags: ['sys.executable', '解释器', '路径', '排查']
    },
    {
      cmd: 'python -m module',
      title: '以模块方式运行',
      cat: '运行脚本',
      desc: '把模块当脚本执行，会把当前目录加入 sys.path，适合运行包内入口。',
      usage: 'python -m package.module [args]',
      example: 'python -m http.server 8000\npython -m pytest\npython -m mypackage.cli --help\npython -m venv .venv',
      tags: ['-m', '模块', '入口', '运行']
    },
    {
      cmd: 'python -O',
      title: '优化模式运行',
      cat: '运行脚本',
      desc: '开启优化，移除 assert 并忽略 __debug__ 分支；-OO 还会去掉文档字符串。',
      usage: 'python -O script.py',
      example: 'python -O app.py\npython -OO app.py\npython -O -m pytest',
      tags: ['-O', '优化', 'assert', '运行']
    },
    {
      cmd: 'python -u',
      title: '无缓冲输出',
      cat: '运行脚本',
      desc: '强制 stdout/stderr 不缓冲，日志和管道场景能实时看到输出。',
      usage: 'python -u script.py',
      example: 'python -u worker.py\npython -u app.py > run.log 2>&1\nPYTHONUNBUFFERED=1 python app.py',
      tags: ['-u', '缓冲', '日志', '实时']
    },
    {
      cmd: 'python -W',
      title: '控制警告',
      cat: '运行脚本',
      desc: '设置警告过滤规则，如忽略弃用警告或把警告升级为错误。',
      usage: 'python -W <action>:<category> script.py',
      example: 'python -W ignore app.py\npython -W error::DeprecationWarning app.py\npython -W default app.py\nPYTHONWARNINGS=ignore python app.py',
      tags: ['-W', '警告', 'warning', '过滤']
    },
    {
      cmd: 'python -X',
      title: '解释器扩展选项',
      cat: '运行脚本',
      desc: '传递实现相关选项，如 dev 开发模式、utf8 模式、导入耗时统计。',
      usage: 'python -X <option> script.py',
      example: 'python -X dev app.py\npython -X utf8 app.py\npython -X importtime -c "import requests"\npython -X faulthandler app.py',
      tags: ['-X', 'dev', 'utf8', '调试']
    },
    {
      cmd: 'os',
      title: '操作系统接口',
      cat: '标准库',
      desc: '环境变量、路径、目录、进程等基础操作；路径拼接优先用 os.path 或 pathlib。',
      usage: 'import os',
      example: 'import os\n\nprint(os.getcwd())\nprint(os.environ.get("HOME"))\nos.makedirs("out/logs", exist_ok=True)\nfor name in os.listdir("."):\n    print(name)',
      tags: ['os', '环境变量', '目录', '路径']
    },
    {
      cmd: 'sys',
      title: '解释器与参数',
      cat: '标准库',
      desc: '访问命令行参数、标准输入输出、模块路径和退出程序。',
      usage: 'import sys',
      example: 'import sys\n\nprint(sys.argv)\nprint(sys.version)\nsys.path.append("./lib")\nsys.exit(1)',
      tags: ['sys', 'argv', 'stdin', '退出']
    },
    {
      cmd: 'subprocess.run',
      title: '调用外部命令',
      cat: '标准库',
      desc: '推荐的外部命令执行方式；check=True 在失败时抛异常，capture_output 获取输出。',
      usage: 'subprocess.run([...], check=True)',
      example: 'import subprocess\n\nr = subprocess.run(\n    ["git", "status", "--short"],\n    capture_output=True,\n    text=True,\n    check=True,\n)\nprint(r.stdout)',
      tags: ['subprocess', '命令', '进程', 'run']
    },
    {
      cmd: 're',
      title: '正则表达式',
      cat: '标准库',
      desc: '编译、匹配、查找、替换和分组提取；复杂表达式建议使用 re.VERBOSE。',
      usage: 'import re',
      example: 'import re\n\nm = re.search(r"(\\d{4})-(\\d{2})", "2024-05")\nprint(m.group(1), m.group(2))\nprint(re.findall(r"\\w+", "a b c"))\nprint(re.sub(r"\\s+", " ", "a   b"))',
      tags: ['re', '正则', '匹配', '替换']
    },
    {
      cmd: 'datetime',
      title: '日期与时间',
      cat: '标准库',
      desc: '处理日期、时间、时区和格式化；跨时区计算使用 zoneinfo。',
      usage: 'from datetime import datetime, timedelta',
      example: 'from datetime import datetime, timedelta, timezone\n\nnow = datetime.now(timezone.utc)\nprint(now.isoformat())\nprint(now + timedelta(days=1))\nprint(now.strftime("%Y-%m-%d %H:%M"))\nprint(datetime.fromisoformat("2024-05-01T10:00:00+00:00"))',
      tags: ['datetime', '时间', '时区', '格式化']
    },
    {
      cmd: 'collections',
      title: '容器类型',
      cat: '标准库',
      desc: 'Counter、defaultdict、deque、namedtuple 等高效容器，替代手写统计和队列。',
      usage: 'from collections import Counter, defaultdict, deque',
      example: 'from collections import Counter, defaultdict, deque\n\nprint(Counter("hello").most_common(2))\nd = defaultdict(list)\nd["a"].append(1)\nq = deque([1, 2, 3])\nq.appendleft(0)\nprint(q)',
      tags: ['collections', 'Counter', 'defaultdict', 'deque']
    },
    {
      cmd: 'itertools',
      title: '迭代工具',
      cat: '标准库',
      desc: '组合、排列、分组、切片等惰性迭代工具，处理大数据时节省内存。',
      usage: 'import itertools',
      example: 'import itertools\n\nprint(list(itertools.islice(range(100), 5)))\nprint(list(itertools.chain([1, 2], [3, 4])))\nprint(list(itertools.groupby(sorted("aabb"))))\nprint(list(itertools.product("ab", repeat=2)))',
      tags: ['itertools', '迭代', '组合', '惰性']
    },
    {
      cmd: 'functools',
      title: '函数工具',
      cat: '标准库',
      desc: 'lru_cache 缓存、partial 固定参数、reduce 聚合和 wraps 保留元信息。',
      usage: 'from functools import lru_cache, partial',
      example: 'from functools import lru_cache, partial, reduce\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nadd10 = partial(lambda a, b: a + b, 10)\nprint(add10(5))\nprint(reduce(lambda a, b: a * b, [1, 2, 3, 4]))',
      tags: ['functools', 'lru_cache', 'partial', '缓存']
    },
    {
      cmd: 'import / from ... import',
      title: '导入模块',
      cat: '模块与导入',
      desc: 'import 导入整个模块，from 导入指定名称；as 起别名，避免命名冲突。',
      usage: 'import module / from module import name',
      example: 'import os\nimport numpy as np\nfrom pathlib import Path\nfrom collections import OrderedDict as OD\n\n# 包内相对导入\n# from .utils import helper',
      tags: ['import', 'from', '别名', '模块']
    },
    {
      cmd: 'importlib.import_module',
      title: '动态导入',
      cat: '模块与导入',
      desc: '按字符串名称在运行时导入模块，适合插件加载和按配置选择实现。',
      usage: 'importlib.import_module("pkg.module")',
      example: 'import importlib\n\nmod = importlib.import_module("json")\nprint(mod.dumps({"a": 1}))\n\nname = "pathlib"\ncls = getattr(importlib.import_module(name), "Path")\nprint(cls("."))',
      tags: ['importlib', '动态导入', '插件', '模块']
    },
    {
      cmd: '__init__.py',
      title: '包与 __init__',
      cat: '模块与导入',
      desc: '目录含 __init__.py 即成为常规包；可在其中暴露公共接口或做初始化。',
      usage: 'package/__init__.py',
      example: 'mypkg/\n  __init__.py\n  core.py\n  utils.py\n\n# mypkg/__init__.py\nfrom .core import main\n\n__all__ = ["main"]',
      tags: ['包', '__init__', '模块', '结构']
    },
    {
      cmd: 'threading',
      title: '线程',
      cat: '异步并发',
      desc: '适合 I/O 密集任务；GIL 下 CPU 密集应使用多进程。用 Lock 保护共享状态。',
      usage: 'import threading',
      example: 'import threading\n\nlock = threading.Lock()\n\ndef work(n):\n    with lock:\n        print("task", n)\n\nts = [threading.Thread(target=work, args=(i,)) for i in range(3)]\nfor t in ts: t.start()\nfor t in ts: t.join()',
      tags: ['threading', '线程', '并发', 'Lock']
    },
    {
      cmd: 'asyncio',
      title: '异步编程',
      cat: '异步并发',
      desc: '用 async/await 编写高并发 I/O；gather 并发执行多个协程。',
      usage: 'import asyncio',
      example: 'import asyncio\n\nasync def fetch(n):\n    await asyncio.sleep(1)\n    return n * 2\n\nasync def main():\n    results = await asyncio.gather(fetch(1), fetch(2))\n    print(results)\n\nasyncio.run(main())',
      tags: ['asyncio', 'async', 'await', '协程']
    },
    {
      cmd: 'concurrent.futures',
      title: '线程/进程池',
      cat: '异步并发',
      desc: '统一接口的线程池和进程池，map 与 submit 简化并发任务。',
      usage: 'from concurrent.futures import ThreadPoolExecutor',
      example: 'from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=4) as ex:\n    print(list(ex.map(lambda x: x * x, range(5))))\n\nwith ProcessPoolExecutor() as ex:\n    f = ex.submit(pow, 2, 10)\n    print(f.result())',
      tags: ['concurrent.futures', '线程池', '进程池', '并发']
    },
    {
      cmd: 'multiprocessing',
      title: '多进程',
      cat: '异步并发',
      desc: '绕过 GIL 利用多核；进程间数据需可序列化，Windows 下入口要加 __main__ 保护。',
      usage: 'from multiprocessing import Pool',
      example: 'from multiprocessing import Pool\n\ndef square(x):\n    return x * x\n\nif __name__ == "__main__":\n    with Pool(4) as p:\n        print(p.map(square, range(8)))',
      tags: ['multiprocessing', '多进程', 'Pool', '多核']
    },
    {
      cmd: 'shutil',
      title: '文件与目录操作',
      cat: '文件与数据',
      desc: '复制、移动、删除目录树、打包归档；比 os 更完整的文件操作封装。',
      usage: 'import shutil',
      example: 'import shutil\n\nshutil.copy("a.txt", "b.txt")\nshutil.copytree("src", "backup/src")\nshutil.move("old", "new")\nshutil.rmtree("build", ignore_errors=True)\nshutil.make_archive("dist", "zip", "build")',
      tags: ['shutil', '复制', '删除', '归档']
    },
    {
      cmd: 'tempfile',
      title: '临时文件',
      cat: '文件与数据',
      desc: '安全创建临时文件和目录，用完自动或手动清理，避免硬编码 /tmp。',
      usage: 'import tempfile',
      example: 'import tempfile\n\nwith tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:\n    f.write("hello")\n    path = f.name\n\nwith tempfile.TemporaryDirectory() as d:\n    print(d)',
      tags: ['tempfile', '临时文件', '目录', '清理']
    },
    {
      cmd: 'json',
      title: 'JSON 读写',
      cat: '文件与数据',
      desc: 'load/dump 处理文件，loads/dumps 处理字符串；ensure_ascii=False 保留中文。',
      usage: 'import json',
      example: 'import json\n\nwith open("data.json", encoding="utf-8") as f:\n    data = json.load(f)\n\nwith open("out.json", "w", encoding="utf-8") as f:\n    json.dump(data, f, ensure_ascii=False, indent=2)\n\ntext = json.dumps({"name": "张三"}, ensure_ascii=False)',
      tags: ['json', '读写', '序列化', '中文']
    },
    {
      cmd: 'csv',
      title: 'CSV 读写',
      cat: '文件与数据',
      desc: 'DictReader/DictWriter 按表头读写，newline="" 避免 Windows 出现空行。',
      usage: 'import csv',
      example: 'import csv\n\nwith open("in.csv", newline="", encoding="utf-8") as f:\n    for row in csv.DictReader(f):\n        print(row["name"])\n\nwith open("out.csv", "w", newline="", encoding="utf-8") as f:\n    w = csv.DictWriter(f, fieldnames=["name", "age"])\n    w.writeheader()\n    w.writerow({"name": "alice", "age": 18})',
      tags: ['csv', '表格', '读写', 'DictReader']
    },
    {
      cmd: 'sqlite3',
      title: 'SQLite 数据库',
      cat: '文件与数据',
      desc: '标准库内置轻量数据库；用参数化查询防止注入，with 自动提交事务。',
      usage: 'import sqlite3',
      example: 'import sqlite3\n\nwith sqlite3.connect("app.db") as conn:\n    conn.execute("CREATE TABLE IF NOT EXISTS user (id INTEGER PRIMARY KEY, name TEXT)")\n    conn.execute("INSERT INTO user (name) VALUES (?)", ("alice",))\n    rows = conn.execute("SELECT id, name FROM user").fetchall()\n    print(rows)',
      tags: ['sqlite3', '数据库', 'SQL', '参数化']
    },
    {
      cmd: 'breakpoint()',
      title: '代码断点',
      cat: '调试测试',
      desc: 'Python 3.7+ 内置断点，默认进入 pdb；可用 PYTHONBREAKPOINT 切换调试器。',
      usage: 'breakpoint()',
      example: 'def calc(x):\n    breakpoint()\n    return x * 2\n\n# 运行后进入 pdb\n# PYTHONBREAKPOINT=0 python app.py 可禁用',
      tags: ['breakpoint', '断点', 'pdb', '调试']
    },
    {
      cmd: 'pdb 常用命令',
      title: 'pdb 命令速查',
      cat: '调试测试',
      desc: 'n 下一行、s 进入函数、c 继续、r 返回、p 打印、pp 美化、b 断点、q 退出。',
      usage: 'python -m pdb script.py',
      example: 'python -m pdb app.py\n\n# (Pdb) 提示符下\n# l        查看代码\n# n        下一行\n# s        进入函数\n# p x      打印变量\n# b 42     在第 42 行断点\n# c        继续\n# q        退出',
      tags: ['pdb', '调试', '断点', '命令']
    },
    {
      cmd: 'cProfile',
      title: '性能分析',
      cat: '调试测试',
      desc: '统计函数调用次数与耗时；-s cumtime 按累计时间排序，输出可用 pstats 分析。',
      usage: 'python -m cProfile -s cumtime script.py',
      example: 'python -m cProfile -s cumtime app.py\npython -m cProfile -o prof.out app.py\npython -c "import pstats; pstats.Stats(\'prof.out\').sort_stats(\'cumtime\').print_stats(20)"',
      tags: ['cProfile', '性能', '分析', '耗时']
    },
    {
      cmd: 'timeit',
      title: '微基准测试',
      cat: '调试测试',
      desc: '多次运行小段代码测耗时；-n 次数、-r 轮数，避免一次性计时误差。',
      usage: 'python -m timeit -n 1000 "expr"',
      example: 'python -m timeit -n 1000 "sum(range(100))"\npython -m timeit -s "import json" "json.dumps([1, 2, 3])"\n\nimport timeit\nprint(timeit.timeit("x * x", setup="x = 2", number=100000))',
      tags: ['timeit', '基准', '性能', '耗时']
    },
    {
      cmd: 'traceback',
      title: '打印异常栈',
      cat: '调试测试',
      desc: 'format_exc 获取完整堆栈字符串，适合写日志；print_exc 直接输出到 stderr。',
      usage: 'import traceback',
      example: 'import traceback\n\ntry:\n    1 / 0\nexcept Exception:\n    traceback.print_exc()\n    text = traceback.format_exc()\n    print(text)',
      tags: ['traceback', '异常', '堆栈', '日志']
    },
    {
      cmd: 'match / case',
      title: '模式匹配',
      cat: '语法速查',
      desc: 'Python 3.10+ 结构化模式匹配，支持字面量、序列、映射、类和守卫条件。',
      usage: 'match value:\n    case pattern:',
      example: 'def handle(cmd):\n    match cmd.split():\n        case ["go", direction]:\n            return f"go {direction}"\n        case ["quit"]:\n            return "bye"\n        case _:\n            return "unknown"\n\nprint(handle("go north"))',
      tags: ['match', 'case', '模式匹配', '3.10']
    },
    {
      cmd: 'walrus :=',
      title: '海象运算符',
      cat: '语法速查',
      desc: '在表达式内部赋值，减少重复计算；常用于 while 读取和推导式过滤。',
      usage: 'while (line := f.readline()):',
      example: 'with open("data.txt", encoding="utf-8") as f:\n    while (line := f.readline()):\n        print(line.strip())\n\nvalues = [y for x in range(10) if (y := x * 2) > 10]',
      tags: ['海象', ':=', '赋值', '表达式']
    },
    {
      cmd: 'decorator',
      title: '装饰器',
      cat: '语法速查',
      desc: '在不修改原函数的情况下包装行为；用 functools.wraps 保留名称和文档。',
      usage: '@decorator\ndef f(): ...',
      example: 'import functools\n\ndef timer(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        print("call", fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapper\n\n@timer\ndef add(a, b):\n    return a + b',
      tags: ['装饰器', 'decorator', 'wraps', '函数']
    },
    {
      cmd: 'yield',
      title: '生成器',
      cat: '语法速查',
      desc: '用 yield 惰性产出数据，节省内存；send 可向生成器传值，yield from 委托子生成器。',
      usage: 'def gen():\n    yield item',
      example: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nfor x in countdown(3):\n    print(x)\n\ngen = (x * x for x in range(5))\nprint(list(gen))',
      tags: ['yield', '生成器', '惰性', '迭代']
    },
    {
      cmd: 'contextlib',
      title: '上下文管理器',
      cat: '语法速查',
      desc: '用 @contextmanager 快速实现 with 协议，确保资源释放；suppress 可忽略指定异常。',
      usage: 'from contextlib import contextmanager',
      example: 'from contextlib import contextmanager, suppress\n\n@contextmanager\ndef opened(path):\n    f = open(path, encoding="utf-8")\n    try:\n        yield f\n    finally:\n        f.close()\n\nwith opened("data.txt") as f:\n    print(f.readline())\n\nwith suppress(FileNotFoundError):\n    open("missing.txt")',
      tags: ['contextlib', 'with', '上下文', '资源']
    },
    {
      cmd: 'enum',
      title: '枚举',
      cat: '语法速查',
      desc: '定义具名常量集合，避免魔法字符串；IntEnum 可与整数比较。',
      usage: 'from enum import Enum',
      example: 'from enum import Enum, auto\n\nclass Status(Enum):\n    PENDING = auto()\n    DONE = auto()\n\nprint(Status.PENDING.name, Status.PENDING.value)\nprint(Status["DONE"])\nprint(list(Status))',
      tags: ['enum', '枚举', '常量', '状态']
    },
    {
      cmd: 'urllib.request',
      title: 'HTTP 请求',
      cat: '常用片段',
      desc: '标准库发起 HTTP 请求；生产环境更推荐 requests 或 httpx，注意设置超时。',
      usage: 'from urllib.request import urlopen',
      example: 'from urllib.request import urlopen, Request\n\nreq = Request("https://httpbin.org/get", headers={"User-Agent": "demo"})\nwith urlopen(req, timeout=10) as resp:\n    print(resp.status)\n    print(resp.read().decode("utf-8"))',
      tags: ['urllib', 'HTTP', '请求', '标准库']
    },
    {
      cmd: '重试装饰器',
      title: '自动重试',
      cat: '常用片段',
      desc: '捕获异常后按次数和间隔重试，适合网络请求和不稳定外部服务。',
      usage: '@retry(times=3, delay=1)',
      example: 'import time\nimport functools\n\ndef retry(times=3, delay=1):\n    def deco(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):\n            for i in range(times):\n                try:\n                    return fn(*args, **kwargs)\n                except Exception:\n                    if i == times - 1:\n                        raise\n                    time.sleep(delay)\n        return wrapper\n    return deco',
      tags: ['重试', 'retry', '装饰器', '容错']
    },
    {
      cmd: 'os.environ',
      title: '环境变量',
      cat: '常用片段',
      desc: '读取和设置环境变量；敏感配置放环境变量，不要提交到仓库。',
      usage: 'os.environ.get("KEY")',
      example: 'import os\n\nprint(os.environ.get("API_KEY"))\nos.environ["MODE"] = "prod"\nprint(os.getenv("MODE", "dev"))\n\n# .env 可用 python-dotenv 加载\n# from dotenv import load_dotenv\n# load_dotenv()',
      tags: ['环境变量', 'environ', '配置', 'getenv']
    },
    {
      cmd: '简单定时任务',
      title: '循环定时执行',
      cat: '常用片段',
      desc: '用 time.sleep 做简单轮询；生产环境建议用 APScheduler 或系统 cron。',
      usage: 'while True: do(); time.sleep(60)',
      example: 'import time\nfrom datetime import datetime\n\ndef job():\n    print("run at", datetime.now().isoformat())\n\nwhile True:\n    job()\n    time.sleep(60)',
      tags: ['定时', 'sleep', '循环', '任务']
    },
    {
      cmd: 'pip install --upgrade',
      title: '升级已安装包',
      cat: '包管理',
      desc: '把包升级到最新兼容版本；--upgrade-strategy eager 会同时升级依赖。',
      usage: 'pip install --upgrade <pkg>',
      example: 'pip install --upgrade requests\npip install -U pip setuptools wheel\npip install -U --upgrade-strategy eager -r requirements.txt',
      tags: ['upgrade', '升级', 'pip', '依赖']
    },
    {
      cmd: 'pip install --user',
      title: '用户级安装',
      cat: '包管理',
      desc: '安装到当前用户目录，无需管理员权限；注意可能与虚拟环境隔离冲突。',
      usage: 'pip install --user <pkg>',
      example: 'pip install --user requests\npython -m site --user-site\npython -m pip install --user -U pip',
      tags: ['user', '用户级', '权限', 'pip']
    },
    {
      cmd: 'pip install -t',
      title: '安装到指定目录',
      cat: '包管理',
      desc: '把包安装到 target 目录，常用于打包 Lambda 或制作可携带依赖。',
      usage: 'pip install -t DIR <pkg>',
      example: 'pip install -t ./vendor requests\npip install -t ./build -r requirements.txt\nPYTHONPATH=./vendor python app.py',
      tags: ['target', '目录', '打包', '依赖']
    },
    {
      cmd: 'pip-compile / pip-sync',
      title: '锁定与同步依赖',
      cat: '包管理',
      desc: 'pip-tools 从 requirements.in 生成锁定文件，pip-sync 让环境与锁定完全一致。',
      usage: 'pip-compile requirements.in',
      example: 'pip install pip-tools\npip-compile requirements.in -o requirements.txt\npip-compile --upgrade requirements.in\npip-sync requirements.txt',
      tags: ['pip-tools', 'pip-compile', 'pip-sync', '锁定']
    },
    {
      cmd: 'python -V',
      title: '查看版本（简写）',
      cat: '环境管理',
      desc: '等价于 python --version，只输出一行版本号；脚本里判断解释器是否可用时最省事。',
      usage: 'python -V',
      example: 'python -V\npython3 -V\n\n# 脚本中检测 python3 是否存在\ncommand -v python3 >/dev/null && python3 -V',
      tags: ['版本', '-V', 'python', '解释器']
    },
    {
      cmd: 'pytest --cov',
      title: '统计测试覆盖率',
      cat: '调试测试',
      desc: 'pytest-cov 插件生成覆盖率报告，--cov 指定包名，--cov-report 控制输出格式，低于阈值可让构建失败。',
      usage: 'pytest --cov=<package> [--cov-report=...]',
      example: 'pip install pytest-cov\n\n# 统计 src 并输出终端与 html 报告\npytest --cov=src --cov-report=term-missing --cov-report=html\n\n# 覆盖率低于 90% 直接失败\npytest --cov=src --cov-fail-under=90',
      tags: ['pytest', 'cov', '覆盖率', 'pytest-cov']
    },
    {
      cmd: 'python -m pydoc',
      title: '生成或查看文档',
      cat: '标准库',
      desc: '不带参数启动本地文档服务器；指定模块名在终端查看文档；-w 把文档生成为 HTML 文件。',
      usage: 'python -m pydoc [module] [-w]',
      example: 'python -m pydoc\n\n# 终端查看模块文档\npython -m pydoc json\n\n# 生成 HTML 文档到当前目录\npython -m pydoc -w mypackage',
      tags: ['pydoc', '文档', 'docstring', 'html']
    },
    {
      cmd: 'python -m zipapp',
      title: '打包为可执行 zipapp',
      cat: '包管理',
      desc: '把含 __main__.py 的目录打成单文件 .pyz，python 可直接运行；-m 可指定入口函数。',
      usage: 'python -m zipapp <src> -o app.pyz -m "pkg:main"',
      example: 'python -m zipapp myapp -o app.pyz\npython -m zipapp myapp -o app.pyz -m "myapp.cli:main"\n\n# 直接运行，chmod +x 后也可 ./app.pyz\npython app.pyz',
      tags: ['zipapp', 'pyz', '打包', '单文件']
    },
    {
      cmd: 'isort',
      title: '导入排序',
      cat: '调试测试',
      desc: '按标准库、第三方、本地分组并字母排序 import，减少合并冲突；--check-only 只检查不修改。',
      usage: 'isort <path> [--check-only]',
      example: 'isort .\n\n# 与 black 兼容的排序方式\nisort --profile black src\n\n# CI 中只检查，不通过则失败\nisort --check-only --diff .',
      tags: ['isort', 'import', '排序', '格式化']
    },
    {
      cmd: 'async / await',
      title: '协程语法',
      cat: '异步并发',
      desc: 'async def 定义协程函数，await 等待可等待对象；必须在事件循环中运行，直接调用只得到协程对象。',
      usage: 'async def f(): await ...',
      example: 'import asyncio\n\nasync def fetch(n):\n    await asyncio.sleep(1)  # 模拟 I/O\n    return n * 2\n\nasync def main():\n    print(await fetch(3))\n\nasyncio.run(main())',
      tags: ['async', 'await', '协程', 'asyncio']
    },
    {
      cmd: 'import pathlib',
      title: '导入 pathlib',
      cat: '标准库',
      desc: 'Python 3 推荐的路径库，Path 对象替代字符串拼接；斜杠运算符拼接路径，读写文本自带编码参数。',
      usage: 'from pathlib import Path',
      example: 'from pathlib import Path\n\np = Path("logs") / "app.log"\np.parent.mkdir(parents=True, exist_ok=True)\np.write_text("started\\n", encoding="utf-8")\nprint(p.read_text(encoding="utf-8"))',
      tags: ['pathlib', 'Path', '路径', 'import']
    },
    {
      cmd: 'import glob',
      title: '通配符匹配文件',
      cat: '标准库',
      desc: '按 shell 通配符查找文件，** 需要 recursive=True；返回顺序不保证，必要时自行排序。',
      usage: 'import glob',
      example: 'import glob\n\nprint(glob.glob("*.py"))\nprint(glob.glob("data/**/*.csv", recursive=True))\nprint(glob.glob("logs/*.log", root_dir="./var"))',
      tags: ['glob', '通配符', '文件查找', 'recursive']
    },
    {
      cmd: 'import hashlib',
      title: '计算哈希摘要',
      cat: '标准库',
      desc: '生成 MD5/SHA1/SHA256 等摘要，用于校验文件完整性；大文件分块读取可避免占满内存。',
      usage: 'hashlib.sha256(data).hexdigest()',
      example: 'import hashlib\n\nprint(hashlib.sha256(b"hello").hexdigest())\n\nh = hashlib.sha256()\nwith open("app.bin", "rb") as f:\n    for chunk in iter(lambda: f.read(8192), b""):\n        h.update(chunk)\nprint(h.hexdigest())',
      tags: ['hashlib', 'sha256', 'md5', '校验']
    },
    {
      cmd: 'import base64',
      title: 'Base64 编解码',
      cat: '标准库',
      desc: '在文本协议中传输二进制；b64encode/b64decode 处理 bytes，URL 安全场景用 urlsafe_b64encode。',
      usage: 'base64.b64encode(data)',
      example: 'import base64\n\nraw = b"hello world"\nenc = base64.b64encode(raw)\nprint(enc)                 # 得到 aGVsbG8gd29ybGQ=\nprint(base64.b64decode(enc))\nprint(base64.urlsafe_b64encode(raw))',
      tags: ['base64', '编码', '解码', 'bytes']
    },
    {
      cmd: 'csv.reader',
      title: '逐行读取 CSV',
      cat: '文件与数据',
      desc: '按行返回列表，轻量且不依赖表头；open 时加 newline="" 可避免 Windows 换行问题。',
      usage: 'csv.reader(f)',
      example: 'import csv\n\nwith open("data.csv", newline="", encoding="utf-8") as f:\n    reader = csv.reader(f)\n    header = next(reader)\n    for row in reader:\n        print(row[0], row[1])',
      tags: ['csv', 'reader', '读取', '逐行']
    },
    {
      cmd: 'csv.writer',
      title: '写入 CSV',
      cat: '文件与数据',
      desc: '写入列表行，自动处理逗号与引号转义；newline="" 防止空行，quoting 控制引号策略。',
      usage: 'csv.writer(f)',
      example: 'import csv\n\nwith open("out.csv", "w", newline="", encoding="utf-8") as f:\n    w = csv.writer(f)\n    w.writerow(["name", "age"])\n    w.writerows([["alice", 18], ["bob", 20]])',
      tags: ['csv', 'writer', '写入', '转义']
    },
    {
      cmd: 'subprocess.Popen',
      title: '启动子进程并交互',
      cat: '标准库',
      desc: '比 run 更底层：不阻塞、可读写管道、可后台运行。用 communicate 读取输出可避免管道写满死锁。',
      usage: 'subprocess.Popen(args, stdout=PIPE)',
      example: 'import subprocess\n\np = subprocess.Popen(\n    ["ping", "-n", "2", "127.0.0.1"],\n    stdout=subprocess.PIPE,\n    stderr=subprocess.STDOUT,\n    text=True,\n)\nout, _ = p.communicate(timeout=10)\nprint(p.returncode, out)',
      tags: ['subprocess', 'Popen', '子进程', '管道']
    },
    {
      cmd: 'open(file, encoding=\'utf-8\')',
      title: '显式指定文件编码',
      cat: '标准库',
      desc: '不指定 encoding 时使用平台默认编码（Windows 常为 GBK），跨平台读写务必显式写 utf-8，避免乱码和 UnicodeDecodeError。',
      usage: 'open(path, \'r\', encoding=\'utf-8\')',
      example: 'with open("data.txt", encoding="utf-8") as f:\n    text = f.read()\n\n# 写入时同样显式指定\nwith open("out.txt", "w", encoding="utf-8") as f:\n    f.write(text)',
      tags: ['open', 'encoding', 'utf-8', '乱码']
    },
    {
      cmd: 'Path.chmod(0o444)',
      title: '设置只读权限',
      cat: '文件与数据',
      desc: '把文件权限改为 r--r--r--，防止误覆盖；Unix 上有效，Windows 只读属性能力有限。恢复写权限用 0o644。',
      usage: 'Path(file).chmod(0o444)',
      example: 'from pathlib import Path\n\np = Path("config.json")\np.chmod(0o444)          # 只读\nprint(p.stat().st_mode)\np.chmod(0o644)          # 恢复可写',
      tags: ['chmod', '只读', '权限', '安全']
    }
  ];

  window.PythonData = { CATS: CATS, COMMANDS: COMMANDS };
})();
