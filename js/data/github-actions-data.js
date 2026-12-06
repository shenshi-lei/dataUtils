/* github-actions.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 挂到 window.GithubActionsData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '工作流基础', '触发事件', '作业与步骤', '矩阵构建', '缓存与产物',
    '密钥与环境', '权限与安全', '可复用工作流', 'Docker 与发布', '调试排查', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'name',
      title: '工作流名称',
      cat: '工作流基础',
      desc: '定义显示在 Actions 页面左侧的工作流名称。省略时使用工作流文件路径。',
      usage: 'name: <显示名称>',
      example: 'name: CI\n# 显示在 Actions 页面\non: push',
      tags: ['name', '名称', '工作流', '基础']
    },
    {
      cmd: 'on',
      title: '触发声明',
      cat: '工作流基础',
      desc: '声明工作流在哪些事件下运行，可配置单个事件、事件数组或带过滤条件的对象。文件必须放在 .github/workflows/ 下。',
      usage: 'on: <event> | on: [<event>...]',
      example: 'on: [push, pull_request]\n# 多个事件触发\n\non: workflow_dispatch\n# 手动触发',
      tags: ['on', '触发', '事件', '基础']
    },
    {
      cmd: 'jobs',
      title: '定义作业',
      cat: '工作流基础',
      desc: 'jobs 下的每个键是一个作业，默认并行执行，通过 needs 建立先后依赖。每个作业在独立的 runner 上运行。',
      usage: 'jobs:\n  <job_id>:\n    runs-on: <runner>',
      example: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo hi\n# build 是作业 id',
      tags: ['jobs', '作业', '工作流', '基础']
    },
    {
      cmd: 'runs-on',
      title: '指定运行器',
      cat: '工作流基础',
      desc: '选择作业执行的 runner，如 ubuntu-latest、windows-latest、macos-latest 或自托管标签。可配合矩阵实现多平台。',
      usage: 'runs-on: <runner-label>',
      example: 'runs-on: ubuntu-latest\n# 托管 Linux\n\nruns-on: ${{ matrix.os }}\n# 矩阵切换系统',
      tags: ['runs-on', 'runner', '运行器', '平台']
    },
    {
      cmd: 'steps',
      title: '步骤列表',
      cat: '工作流基础',
      desc: '作业内按顺序执行的步骤集合。每步要么用 uses 引用 action，要么用 run 执行命令，二者不能同时出现。',
      usage: 'steps:\n  - uses: <action@ref>\n  - run: <command>',
      example: 'steps:\n  - uses: actions/checkout@v4\n  - run: npm ci\n  - run: npm test\n# 按顺序执行',
      tags: ['steps', '步骤', '作业', '基础']
    },
    {
      cmd: 'uses',
      title: '引用 Action',
      cat: '工作流基础',
      desc: '调用 Marketplace 或仓库内的 action，格式为 owner/repo@ref。ref 建议固定到 commit SHA 以防供应链攻击。',
      usage: 'uses: <owner>/<repo>@<ref>',
      example: '- uses: actions/checkout@v4\n# 官方 action\n\n- uses: ./.github/actions/lint\n# 本地 action',
      tags: ['uses', 'action', '引用', '复用']
    },
    {
      cmd: 'run',
      title: '执行命令',
      cat: '工作流基础',
      desc: '在 runner 的 shell 中执行命令，多行脚本用 | 保留换行。Linux 下默认 shell 为 bash -e。',
      usage: 'run: <command> | run: |\n  <multi-line>',
      example: '- run: npm ci\n\n- run: |\n    npm run build\n    npm test\n# 多行脚本',
      tags: ['run', '命令', 'shell', '脚本']
    },
    {
      cmd: 'with',
      title: '传递 Action 输入',
      cat: '工作流基础',
      desc: '向 uses 引用的 action 传入参数，键名由该 action 的 action.yml 定义。缺少必填输入会直接失败。',
      usage: 'with:\n  <input>: <value>',
      example: '- uses: actions/setup-node@v4\n  with:\n    node-version: 20\n    cache: npm\n# 输入由 action 定义',
      tags: ['with', '输入', '参数', 'action']
    },
    {
      cmd: 'env',
      title: '环境变量',
      cat: '工作流基础',
      desc: '在工作流、作业或步骤级设置环境变量，作用域由所在层级决定。shell 中用 $NAME 读取，表达式中用 env.NAME。',
      usage: 'env:\n  <NAME>: <value>',
      example: 'env:\n  NODE_ENV: production\nsteps:\n  - run: echo "$NODE_ENV"\n# shell 中读取',
      tags: ['env', '环境变量', '作用域', '配置']
    },
    {
      cmd: 'defaults.run',
      title: '默认 shell 与目录',
      cat: '工作流基础',
      desc: '为工作流或作业内所有 run 步骤设置默认 shell 与工作目录，单个步骤仍可用 shell、working-directory 覆盖。',
      usage: 'defaults:\n  run:\n    shell: <shell>\n    working-directory: <dir>',
      example: 'defaults:\n  run:\n    shell: bash\n    working-directory: ./app\n# 所有 run 默认目录',
      tags: ['defaults', 'shell', 'working-directory', '默认']
    },
    {
      cmd: 'timeout-minutes',
      title: '设置超时',
      cat: '工作流基础',
      desc: '限制作业或步骤的最长运行时间，超时自动取消，避免卡死持续消耗额度。作业默认上限为 360 分钟。',
      usage: 'timeout-minutes: <分钟>',
      example: 'jobs:\n  build:\n    timeout-minutes: 15\n    steps:\n      - run: npm test\n# 作业级超时 15 分钟',
      tags: ['timeout', '超时', '取消', '额度']
    },
    {
      cmd: 'concurrency',
      title: '并发控制',
      cat: '工作流基础',
      desc: '同一并发组同时只运行一个工作流，cancel-in-progress 会取消旧运行，常用于部署和 PR 构建去重。',
      usage: 'concurrency:\n  group: <group>\n  cancel-in-progress: true',
      example: 'concurrency:\n  group: ${{ github.workflow }}-${{ github.ref }}\n  cancel-in-progress: true\n# 同分支只留最新运行',
      tags: ['concurrency', '并发', '取消', '去重']
    },
    {
      cmd: 'on: push',
      title: 'push 触发',
      cat: '触发事件',
      desc: '推送到分支或标签时触发。可配合 branches、tags、paths 过滤，避免文档等无关改动也触发构建。',
      usage: 'on:\n  push:\n    branches: [<branch>]',
      example: 'on:\n  push:\n    branches: [main]\n    tags: ["v*"]\n# 分支与标签过滤',
      tags: ['push', '触发', '分支', '标签']
    },
    {
      cmd: 'on: pull_request',
      title: 'PR 触发',
      cat: '触发事件',
      desc: 'PR 打开、同步或重开时触发，默认针对 base 分支。来自 fork 的 PR 无法读取仓库 secrets。',
      usage: 'on:\n  pull_request:\n    branches: [<base>]',
      example: 'on:\n  pull_request:\n    branches: [main]\n# fork PR 读不到 secrets',
      tags: ['pull_request', 'PR', '触发', '分支']
    },
    {
      cmd: 'on: workflow_dispatch',
      title: '手动触发',
      cat: '触发事件',
      desc: '允许在 Actions 页面或通过 gh workflow run 手动触发，可声明 inputs 让操作者填写参数。',
      usage: 'on:\n  workflow_dispatch:\n    inputs:\n      <name>: ...',
      example: 'on:\n  workflow_dispatch:\n    inputs:\n      env:\n        default: staging\n# 手动触发输入',
      tags: ['workflow_dispatch', '手动', 'inputs', '触发']
    },
    {
      cmd: 'on.schedule',
      title: '定时触发',
      cat: '触发事件',
      desc: '按 cron 表达式定时触发，时间为 UTC。GitHub 的调度可能有延迟，不要依赖精确到分钟。',
      usage: 'on:\n  schedule:\n    - cron: "<分 时 日 月 周>"',
      example: 'on:\n  schedule:\n    - cron: "0 2 * * *"\n# 每天 UTC 02:00 运行',
      tags: ['schedule', 'cron', '定时', 'UTC']
    },
    {
      cmd: 'on: release',
      title: 'release 触发',
      cat: '触发事件',
      desc: '发布 release 时触发，可用 types 过滤 published、created、released 等动作，适合发布制品。',
      usage: 'on:\n  release:\n    types: [published]',
      example: 'on:\n  release:\n    types: [published]\n# 正式发布时触发',
      tags: ['release', '发布', '触发', '制品']
    },
    {
      cmd: 'on: workflow_run',
      title: '工作流完成后触发',
      cat: '触发事件',
      desc: '在另一个工作流完成后触发，可读取其结论，并按默认分支上下文运行，适合构建后部署。',
      usage: 'on:\n  workflow_run:\n    workflows: [<name>]\n    types: [completed]',
      example: 'on:\n  workflow_run:\n    workflows: [CI]\n    types: [completed]\n# CI 完成后触发',
      tags: ['workflow_run', '完成', '触发', '依赖']
    },
    {
      cmd: 'on: workflow_call',
      title: '可被调用',
      cat: '触发事件',
      desc: '声明该工作流可以被其他工作流通过 uses 调用，需定义 inputs、outputs 与 secrets 契约。',
      usage: 'on:\n  workflow_call:\n    inputs: ...',
      example: 'on:\n  workflow_call:\n    inputs:\n      version:\n        required: true\n# 供其他工作流调用',
      tags: ['workflow_call', '可复用', '触发', '调用']
    },
    {
      cmd: 'on.push.paths',
      title: '路径过滤',
      cat: '触发事件',
      desc: '仅在指定路径变更时触发，paths-ignore 则相反。被路径过滤跳过的运行可能影响必需检查，需谨慎使用。',
      usage: 'on:\n  push:\n    paths: [<glob>]',
      example: 'on:\n  push:\n    paths: ["src/**"]\n    paths-ignore: ["docs/**"]\n# 仅源码变更触发',
      tags: ['paths', '过滤', '触发', 'glob']
    },
    {
      cmd: 'on.push.branches',
      title: '分支过滤',
      cat: '触发事件',
      desc: '限定 push 触发的分支，支持 main、release/** 等 glob；同时配置 tags 可覆盖标签推送。',
      usage: 'branches: [<pattern>]',
      example: 'on:\n  push:\n    branches:\n      - main\n      - "release/**"\n# glob 匹配分支',
      tags: ['branches', '分支', 'glob', '过滤']
    },
    {
      cmd: 'on.pull_request.types',
      title: 'PR 活动类型',
      cat: '触发事件',
      desc: '指定触发工作流的 PR 活动，默认 opened、synchronize、reopened。加入 labeled 后可按标签分流。',
      usage: 'types: [opened, synchronize, ...]',
      example: 'on:\n  pull_request:\n    types: [opened, labeled]\n# 打标签也触发',
      tags: ['types', 'pull_request', '标签', '活动']
    },
    {
      cmd: 'on: repository_dispatch',
      title: '外部事件触发',
      cat: '触发事件',
      desc: '通过 REST API 发送自定义事件触发工作流，type 区分场景，client_payload 可携带任意数据。',
      usage: 'on:\n  repository_dispatch:\n    types: [<type>]',
      example: 'on:\n  repository_dispatch:\n    types: [deploy]\n# gh api .../dispatches 触发',
      tags: ['repository_dispatch', 'API', '外部', '触发']
    },
    {
      cmd: 'on: merge_group',
      title: '合并队列触发',
      cat: '触发事件',
      desc: '合并队列检查时触发，确保 PR 在最新主干上通过 CI 后才会被合并，适合开启 merge queue 的仓库。',
      usage: 'on: merge_group',
      example: 'on: merge_group\n# 合并队列检查\njobs:\n  test:\n    runs-on: ubuntu-latest',
      tags: ['merge_group', '合并队列', 'CI', '触发']
    },
    {
      cmd: 'needs',
      title: '作业依赖',
      cat: '作业与步骤',
      desc: '声明作业依赖，前置作业全部成功后才运行。可通过 needs.<id>.outputs 读取上游输出。',
      usage: 'needs: [<job_id>]',
      example: 'jobs:\n  deploy:\n    needs: [build, test]\n    runs-on: ubuntu-latest\n# 依赖作业成功才运行',
      tags: ['needs', '依赖', '作业', '顺序']
    },
    {
      cmd: 'if',
      title: '条件执行',
      cat: '作业与步骤',
      desc: '条件表达式决定作业或步骤是否执行。默认隐含 success()，失败后仍需执行时用 always()。',
      usage: 'if: <expression>',
      example: '- run: npm run deploy\n  if: github.ref == \'refs/heads/main\'\n# 仅主分支部署',
      tags: ['if', '条件', '表达式', 'always']
    },
    {
      cmd: 'continue-on-error',
      title: '忽略失败继续',
      cat: '作业与步骤',
      desc: '步骤或作业失败时标记为失败但不中断，继续执行后续步骤。作业级还可配合矩阵实现部分容错。',
      usage: 'continue-on-error: true',
      example: '- run: npm run lint\n  continue-on-error: true\n# 失败不阻塞后续',
      tags: ['continue-on-error', '容错', '失败', '步骤']
    },
    {
      cmd: 'outputs',
      title: '作业输出',
      cat: '作业与步骤',
      desc: '声明作业输出供下游通过 needs 引用。输出值通常来自步骤写入 GITHUB_OUTPUT 的结果。',
      usage: 'outputs:\n  <name>: ${{ steps.<id>.outputs.<key> }}',
      example: 'outputs:\n  version: ${{ steps.meta.outputs.version }}\n# 供 needs 读取',
      tags: ['outputs', '输出', 'needs', '作业']
    },
    {
      cmd: 'id',
      title: '步骤标识',
      cat: '作业与步骤',
      desc: '给步骤命名，便于后续用 steps.<id>.outputs 和 steps.<id>.outcome 引用结果。同一作业内必须唯一。',
      usage: 'id: <step_id>',
      example: '- id: meta\n  run: echo "version=1.0.0" >> "$GITHUB_OUTPUT"\n# 后续用 steps.meta.outputs.version',
      tags: ['id', '标识', '步骤', '输出']
    },
    {
      cmd: 'working-directory',
      title: '步骤工作目录',
      cat: '作业与步骤',
      desc: '指定 run 步骤的工作目录，适合 monorepo 的子项目。相对路径基于仓库根目录。',
      usage: 'working-directory: <path>',
      example: '- run: npm ci\n  working-directory: ./web\n# monorepo 子目录',
      tags: ['working-directory', '目录', 'monorepo', '步骤']
    },
    {
      cmd: 'shell',
      title: '指定 shell',
      cat: '作业与步骤',
      desc: '指定 run 步骤使用的 shell，如 bash、pwsh、python、cmd。可追加 -e 等参数控制出错行为。',
      usage: 'shell: <bash|pwsh|python|cmd>',
      example: '- run: echo $env:CI\n  shell: pwsh\n# 使用 PowerShell',
      tags: ['shell', 'bash', 'pwsh', '步骤']
    },
    {
      cmd: 'strategy.fail-fast',
      title: '矩阵失败策略',
      cat: '作业与步骤',
      desc: '矩阵中任一组合失败时是否取消其余组合，默认 true。需要收集全部结果时设为 false。',
      usage: 'strategy:\n  fail-fast: false',
      example: 'strategy:\n  fail-fast: false\n  matrix:\n    node: [18, 20]\n# 一个失败仍跑完',
      tags: ['fail-fast', '矩阵', '失败', '策略']
    },
    {
      cmd: 'jobs.<job_id>.env',
      title: '作业级变量',
      cat: '作业与步骤',
      desc: '只对当前作业所有步骤生效的环境变量，可与工作流级、步骤级的 env 叠加并覆盖。',
      usage: 'jobs:\n  <id>:\n    env:\n      <NAME>: <value>',
      example: 'jobs:\n  test:\n    env:\n      NODE_ENV: test\n# 仅该作业可见',
      tags: ['env', '作业', '变量', '作用域']
    },
    {
      cmd: 'strategy.matrix',
      title: '定义矩阵',
      cat: '矩阵构建',
      desc: '用参数列表生成多个并行作业，各键做笛卡尔积。作业内通过 matrix.<key> 引用当前组合。',
      usage: 'strategy:\n  matrix:\n    <key>: [<values>]',
      example: 'strategy:\n  matrix:\n    os: [ubuntu-latest, windows-latest]\n    node: [18, 20]\n# 2 x 2 共四个作业',
      tags: ['matrix', '矩阵', '并行', '组合']
    },
    {
      cmd: 'matrix.include',
      title: '追加矩阵组合',
      cat: '矩阵构建',
      desc: '向矩阵增加组合，或为已有组合补充额外字段。能合并的会合并，不能合并的会新增一个作业。',
      usage: 'matrix:\n  include:\n    - <key>: <value>',
      example: 'matrix:\n  include:\n    - os: ubuntu-latest\n      node: 22\n# 追加一个组合',
      tags: ['include', '矩阵', '追加', '组合']
    },
    {
      cmd: 'matrix.exclude',
      title: '排除矩阵组合',
      cat: '矩阵构建',
      desc: '从笛卡尔积中移除指定组合，常用于跳过已知不兼容的平台与版本搭配。',
      usage: 'matrix:\n  exclude:\n    - <key>: <value>',
      example: 'matrix:\n  exclude:\n    - os: windows-latest\n      node: 18\n# 排除不兼容组合',
      tags: ['exclude', '矩阵', '排除', '组合']
    },
    {
      cmd: 'strategy.max-parallel',
      title: '限制并行数',
      cat: '矩阵构建',
      desc: '控制矩阵作业同时运行的数量，避免耗尽并发额度或压垮外部资源，不改变作业总数。',
      usage: 'strategy:\n  max-parallel: <n>',
      example: 'strategy:\n  max-parallel: 2\n  matrix:\n    shard: [1, 2, 3, 4]\n# 同时最多两个',
      tags: ['max-parallel', '并行', '矩阵', '额度']
    },
    {
      cmd: 'matrix.fromJSON',
      title: '动态矩阵',
      cat: '矩阵构建',
      desc: '用 fromJSON 把上游作业输出的 JSON 字符串转成矩阵，实现根据变更动态生成构建目标。',
      usage: 'matrix: ${{ fromJSON(needs.<job>.outputs.<key>) }}',
      example: 'strategy:\n  matrix: ${{ fromJSON(needs.plan.outputs.matrix) }}\n# 由上游输出动态生成',
      tags: ['fromJSON', '动态', '矩阵', '输出']
    },
    {
      cmd: 'matrix.<key>',
      title: '引用矩阵值',
      cat: '矩阵构建',
      desc: '在 runs-on、with、env 等位置引用矩阵当前组合的字段值，键名对应 matrix 下定义的字段。',
      usage: '${{ matrix.<key> }}',
      example: 'steps:\n  - run: npm test\n    env:\n      NODE: ${{ matrix.node }}\n# 引用当前矩阵值',
      tags: ['matrix', '引用', '变量', '组合']
    },
    {
      cmd: 'actions/cache',
      title: '缓存依赖',
      cat: '缓存与产物',
      desc: '缓存目录或文件，加速后续运行。key 命中时跳过恢复后的安装步骤，未命中则正常执行。',
      usage: '- uses: actions/cache@v4\n  with:\n    path: <dir>\n    key: <key>',
      example: '- uses: actions/cache@v4\n  with:\n    path: ~/.npm\n    key: npm-${{ hashFiles(\'package-lock.json\') }}\n# 缓存 npm 目录',
      tags: ['cache', '缓存', '依赖', '加速']
    },
    {
      cmd: 'cache key',
      title: '缓存 key 设计',
      cat: '缓存与产物',
      desc: 'key 应同时包含操作系统、工具版本和锁文件哈希，避免不同环境互相污染缓存。',
      usage: 'key: <os>-<tool>-<hash>',
      example: 'key: npm-${{ runner.os }}-${{ hashFiles(\'package-lock.json\') }}\n# 含系统与锁文件哈希',
      tags: ['cache', 'key', '哈希', '设计']
    },
    {
      cmd: 'restore-keys',
      title: '缓存回退前缀',
      cat: '缓存与产物',
      desc: '精确 key 未命中时按前缀从新到旧查找部分匹配的缓存，提高命中率。',
      usage: 'restore-keys: |\n  <prefix>',
      example: 'restore-keys: |\n  npm-${{ runner.os }}-\n# 精确 key 未命中时按前缀回退',
      tags: ['restore-keys', '前缀', '缓存', '命中']
    },
    {
      cmd: 'actions/upload-artifact',
      title: '上传产物',
      cat: '缓存与产物',
      desc: '把文件上传为运行产物，供同次运行的其他作业或之后下载。v4 默认不可跨工作流共享。',
      usage: '- uses: actions/upload-artifact@v4\n  with:\n    name: <name>\n    path: <path>',
      example: '- uses: actions/upload-artifact@v4\n  with:\n    name: dist\n    path: dist/\n# 上传构建产物',
      tags: ['upload-artifact', '产物', '上传', '构建']
    },
    {
      cmd: 'actions/download-artifact',
      title: '下载产物',
      cat: '缓存与产物',
      desc: '下载同次运行中上传的产物，可指定名称与目标目录；不指定名称时下载全部。',
      usage: '- uses: actions/download-artifact@v4\n  with:\n    name: <name>\n    path: <dir>',
      example: '- uses: actions/download-artifact@v4\n  with:\n    name: dist\n    path: dist\n# 下载到指定目录',
      tags: ['download-artifact', '产物', '下载', '作业']
    },
    {
      cmd: 'retention-days',
      title: '产物保留天数',
      cat: '缓存与产物',
      desc: '设置产物保留天数，到期自动删除。可按仓库策略缩短以节省存储配额。',
      usage: 'retention-days: <天数>',
      example: 'with:\n  name: logs\n  retention-days: 7\n# 保留 7 天后自动删除',
      tags: ['retention-days', '保留', '产物', '存储']
    },
    {
      cmd: 'setup-node cache',
      title: 'Node 内置缓存',
      cat: '缓存与产物',
      desc: 'setup-node 的 cache 参数会自动缓存包管理器目录，比手写 actions/cache 更简洁。',
      usage: 'with:\n  cache: npm | yarn | pnpm',
      example: '- uses: actions/setup-node@v4\n  with:\n    node-version: 20\n    cache: npm\n# 内置依赖缓存',
      tags: ['setup-node', 'cache', 'npm', '缓存']
    },
    {
      cmd: 'cache-hit',
      title: '判断缓存命中',
      cat: '缓存与产物',
      desc: '通过 steps.<id>.outputs.cache-hit 判断是否命中，未命中时才执行安装，避免重复工作。',
      usage: 'if: steps.<id>.outputs.cache-hit != \'true\'',
      example: 'steps:\n  - uses: actions/cache@v4\n    id: cache\n  - if: steps.cache.outputs.cache-hit != \'true\'\n    run: npm ci\n# 未命中才安装',
      tags: ['cache-hit', '命中', '条件', '缓存']
    },
    {
      cmd: 'actions/cache/restore',
      title: '分离恢复与保存',
      cat: '缓存与产物',
      desc: 'restore 与 save 拆开使用，便于在作业末尾按需保存缓存，而不是运行结束自动保存。',
      usage: '- uses: actions/cache/restore@v4',
      example: '- uses: actions/cache/restore@v4\n  with:\n    path: ~/.cache\n    key: build-${{ github.sha }}\n# 分离恢复与保存',
      tags: ['cache/restore', '保存', '恢复', '缓存']
    },
    {
      cmd: 'secrets.*',
      title: '引用密钥',
      cat: '密钥与环境',
      desc: '读取仓库、组织或环境级 secret。secret 不会在日志中回显，fork PR 默认无法访问。',
      usage: '${{ secrets.<NAME> }}',
      example: 'steps:\n  - run: ./deploy.sh\n    env:\n      TOKEN: ${{ secrets.DEPLOY_TOKEN }}\n# fork PR 无法读取',
      tags: ['secrets', '密钥', '环境变量', '安全']
    },
    {
      cmd: 'secrets.GITHUB_TOKEN',
      title: '内置令牌',
      cat: '密钥与环境',
      desc: 'GitHub 自动注入的临时令牌，权限由 permissions 控制，运行结束即失效。适合操作本仓库资源。',
      usage: '${{ secrets.GITHUB_TOKEN }}',
      example: 'steps:\n  - run: gh pr list\n    env:\n      GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}\n# 内置令牌',
      tags: ['GITHUB_TOKEN', '令牌', '权限', '内置']
    },
    {
      cmd: 'environment',
      title: '关联环境',
      cat: '密钥与环境',
      desc: '把作业绑定到部署环境，从而使用该环境专属的 secrets 和 vars，并触发保护规则。',
      usage: 'environment: <name>',
      example: 'jobs:\n  deploy:\n    environment: production\n# 触发环境保护规则',
      tags: ['environment', '环境', '部署', '保护']
    },
    {
      cmd: 'environment protection',
      title: '环境展示与审批',
      cat: '密钥与环境',
      desc: '可指定部署 URL，并在仓库设置中为环境配置必需审批人、等待时间和分支限制。',
      usage: 'environment:\n  name: <name>\n  url: <url>',
      example: 'environment:\n  name: production\n  url: https://example.com\n# 需审批后才能部署',
      tags: ['environment', '审批', '保护规则', '部署']
    },
    {
      cmd: 'vars.*',
      title: '引用配置变量',
      cat: '密钥与环境',
      desc: '读取仓库、组织或环境级变量，适合存放非敏感的配置，如区域、镜像前缀。',
      usage: '${{ vars.<NAME> }}',
      example: 'env:\n  REGION: ${{ vars.AWS_REGION }}\n# 仓库/组织级变量，非敏感',
      tags: ['vars', '变量', '配置', '非敏感']
    },
    {
      cmd: 'GITHUB_ENV',
      title: '跨步骤设置变量',
      cat: '密钥与环境',
      desc: '向 GITHUB_ENV 追加 KEY=VALUE，后续步骤即可作为环境变量读取，仅对当前作业有效。',
      usage: 'echo "NAME=value" >> "$GITHUB_ENV"',
      example: '- run: echo "VERSION=1.2.3" >> "$GITHUB_ENV"\n- run: echo "$VERSION"\n# 后续步骤可用',
      tags: ['GITHUB_ENV', '变量', '步骤', '环境']
    },
    {
      cmd: 'GITHUB_OUTPUT',
      title: '设置步骤输出',
      cat: '密钥与环境',
      desc: '向 GITHUB_OUTPUT 写入输出，供同作业后续步骤通过 steps.<id>.outputs 读取。',
      usage: 'echo "name=value" >> "$GITHUB_OUTPUT"',
      example: '- id: meta\n  run: echo "tag=v1" >> "$GITHUB_OUTPUT"\n- run: echo ${{ steps.meta.outputs.tag }}\n# 步骤间传值',
      tags: ['GITHUB_OUTPUT', '输出', '步骤', '传值']
    },
    {
      cmd: 'GITHUB_PATH',
      title: '追加 PATH',
      cat: '密钥与环境',
      desc: '把目录写入 GITHUB_PATH，后续步骤的 PATH 会包含它，适合安装自定义 CLI。',
      usage: 'echo "<dir>" >> "$GITHUB_PATH"',
      example: '- run: echo "$PWD/bin" >> "$GITHUB_PATH"\n# 后续步骤 PATH 生效',
      tags: ['GITHUB_PATH', 'PATH', '命令', '步骤']
    },
    {
      cmd: 'GITHUB_STEP_SUMMARY',
      title: '写入运行摘要',
      cat: '密钥与环境',
      desc: '向 GITHUB_STEP_SUMMARY 写入 Markdown，在运行页面展示表格、结论和链接。',
      usage: 'echo "<markdown>" >> "$GITHUB_STEP_SUMMARY"',
      example: '- run: echo "### 测试通过 :white_check_mark:" >> "$GITHUB_STEP_SUMMARY"\n# 写入运行摘要页',
      tags: ['GITHUB_STEP_SUMMARY', '摘要', 'Markdown', '报告']
    },
    {
      cmd: 'permissions',
      title: '最小权限声明',
      cat: '权限与安全',
      desc: '显式声明 GITHUB_TOKEN 的权限，未列出的默认关闭。遵循最小权限可显著降低凭证滥用风险。',
      usage: 'permissions:\n  <scope>: read|write|none',
      example: 'permissions:\n  contents: read\n  pull-requests: write\n# 最小权限原则',
      tags: ['permissions', '权限', 'GITHUB_TOKEN', '安全']
    },
    {
      cmd: 'permissions: contents',
      title: '内容读写权限',
      cat: '权限与安全',
      desc: 'contents: write 允许推送代码、创建 release；只读场景应使用 read，避免令牌被用来篡改仓库。',
      usage: 'permissions:\n  contents: write',
      example: 'permissions:\n  contents: write\n# 允许创建 release 或推送',
      tags: ['contents', '权限', 'release', '写']
    },
    {
      cmd: 'permissions: id-token',
      title: 'OIDC 令牌权限',
      cat: '权限与安全',
      desc: 'id-token: write 允许工作流申请 OIDC 令牌，用于免长期密钥登录云厂商。',
      usage: 'permissions:\n  id-token: write',
      example: 'permissions:\n  id-token: write\n  contents: read\n# OIDC 换取云凭证必需',
      tags: ['id-token', 'OIDC', '权限', '云']
    },
    {
      cmd: 'configure-aws-credentials',
      title: 'OIDC 登录 AWS',
      cat: '权限与安全',
      desc: '通过 OIDC 扮演 IAM 角色获取临时凭证，无需在仓库保存 AWS 长期密钥。',
      usage: '- uses: aws-actions/configure-aws-credentials@v4\n  with:\n    role-to-assume: <role-arn>',
      example: '- uses: aws-actions/configure-aws-credentials@v4\n  with:\n    role-to-assume: arn:aws:iam::123:role/gha\n    aws-region: us-east-1\n# 无需长期密钥',
      tags: ['OIDC', 'AWS', 'role-to-assume', '临时凭证']
    },
    {
      cmd: 'pin action SHA',
      title: '固定 Action 版本',
      cat: '权限与安全',
      desc: '把第三方 action 固定到完整 commit SHA，防止标签被移动导致的供应链投毒，注释中标注版本便于升级。',
      usage: 'uses: <owner>/<repo>@<40位SHA>',
      example: '- uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683\n# 固定 commit SHA 防篡改\n# 注释标注对应 v4.2.2',
      tags: ['pin', 'SHA', '供应链', '安全']
    },
    {
      cmd: 'pull_request_target',
      title: 'PR Target 风险',
      cat: '权限与安全',
      desc: 'pull_request_target 在 base 分支上下文运行并可读取 secrets。若检出并执行 PR 代码，等同于把密钥交给不可信贡献者。',
      usage: 'on: pull_request_target',
      example: 'on: pull_request_target\n# 在 base 上下文运行且有 secrets\n# 不要 checkout 并执行 PR 代码',
      tags: ['pull_request_target', '风险', 'secrets', '安全']
    },
    {
      cmd: 'permissions: packages',
      title: '包写入权限',
      cat: '权限与安全',
      desc: 'packages: write 允许用 GITHUB_TOKEN 推送镜像或包到 GitHub Packages / ghcr.io。',
      usage: 'permissions:\n  packages: write',
      example: 'permissions:\n  packages: write\n# 推送镜像到 GHCR 需要',
      tags: ['packages', 'GHCR', '权限', '镜像']
    },
    {
      cmd: 'permissions: {}',
      title: '关闭全部权限',
      cat: '权限与安全',
      desc: '把 permissions 设为空对象可关闭 GITHUB_TOKEN 的所有权限，适合纯构建且不需要访问仓库的场景。',
      usage: 'permissions: {}',
      example: 'permissions: {}\n# 关闭所有默认权限',
      tags: ['permissions', '空', '关闭', '安全']
    },
    {
      cmd: 'workflow_call inputs',
      title: '可复用工作流输入',
      cat: '可复用工作流',
      desc: '在 workflow_call 下声明输入的名称、类型、是否必填和默认值，调用方通过 with 传入。',
      usage: 'on:\n  workflow_call:\n    inputs:\n      <name>:\n        type: string',
      example: 'on:\n  workflow_call:\n    inputs:\n      env:\n        type: string\n# 调用方需传 env',
      tags: ['workflow_call', 'inputs', '输入', '复用']
    },
    {
      cmd: 'workflow_call outputs',
      title: '可复用工作流输出',
      cat: '可复用工作流',
      desc: '声明可复用工作流的输出并映射到内部作业输出，调用方通过 needs.<job>.outputs 读取。',
      usage: 'on:\n  workflow_call:\n    outputs:\n      <name>:\n        value: ${{ jobs.<id>.outputs.<key> }}',
      example: 'on:\n  workflow_call:\n    outputs:\n      version:\n        value: ${{ jobs.build.outputs.version }}\n# 供调用方读取',
      tags: ['workflow_call', 'outputs', '输出', '复用']
    },
    {
      cmd: 'secrets: inherit',
      title: '传递全部密钥',
      cat: '可复用工作流',
      desc: '调用可复用工作流时把当前仓库的 secrets 全部传入，省去逐个声明，但扩大了密钥可见范围。',
      usage: 'uses: <workflow>\nsecrets: inherit',
      example: 'jobs:\n  call:\n    uses: ./.github/workflows/deploy.yml\n    secrets: inherit\n# 传递全部 secrets',
      tags: ['secrets', 'inherit', '复用', '传递']
    },
    {
      cmd: 'uses: 本地工作流',
      title: '调用本地工作流',
      cat: '可复用工作流',
      desc: '用相对路径调用同仓库的可复用工作流，路径基于仓库根目录，被调用文件需声明 workflow_call。',
      usage: 'uses: ./.github/workflows/<file>.yml',
      example: 'jobs:\n  lint:\n    uses: ./.github/workflows/lint.yml\n# 调用同仓库工作流',
      tags: ['uses', '本地', '复用', '工作流']
    },
    {
      cmd: 'uses: 远程工作流',
      title: '调用远程工作流',
      cat: '可复用工作流',
      desc: '跨仓库调用可复用工作流，格式为 owner/repo/.github/workflows/file.yml@ref，ref 建议固定版本。',
      usage: 'uses: <owner>/<repo>/.github/workflows/<file>.yml@<ref>',
      example: 'jobs:\n  ci:\n    uses: org/ci/.github/workflows/node.yml@v1\n# 远程可复用工作流',
      tags: ['uses', '远程', '复用', '跨仓库']
    },
    {
      cmd: 'runs: composite',
      title: '复合 Action',
      cat: '可复用工作流',
      desc: '在 action.yml 中用 runs.using: composite 组合多个步骤，必须为每个 run 步骤显式指定 shell。',
      usage: 'runs:\n  using: composite\n  steps:\n    - run: <cmd>\n      shell: bash',
      example: 'runs:\n  using: composite\n  steps:\n    - run: npm ci\n      shell: bash\n# action.yml 中的复合动作',
      tags: ['composite', 'action', '复用', '步骤']
    },
    {
      cmd: 'workflow_call secrets',
      title: '可复用工作流密钥',
      cat: '可复用工作流',
      desc: '声明可复用工作流需要的 secret 及是否必填，调用方通过 secrets 映射或 inherit 传入。',
      usage: 'on:\n  workflow_call:\n    secrets:\n      <name>:\n        required: true',
      example: 'on:\n  workflow_call:\n    secrets:\n      token:\n        required: true\n# 调用方必须传 token',
      tags: ['workflow_call', 'secrets', '复用', '契约']
    },
    {
      cmd: 'docker/login-action',
      title: '登录镜像仓库',
      cat: 'Docker 与发布',
      desc: '登录 Docker Hub、ghcr.io 等镜像仓库，后续 build-push-action 才能推送镜像。',
      usage: '- uses: docker/login-action@v3\n  with:\n    registry: <registry>',
      example: '- uses: docker/login-action@v3\n  with:\n    registry: ghcr.io\n    username: ${{ github.actor }}\n    password: ${{ secrets.GITHUB_TOKEN }}\n# 登录 GHCR',
      tags: ['docker', 'login', 'ghcr', '镜像仓库']
    },
    {
      cmd: 'docker/build-push-action',
      title: '构建并推送镜像',
      cat: 'Docker 与发布',
      desc: '基于 BuildKit 构建镜像并推送，可结合 metadata-action 生成标签，支持多平台与缓存。',
      usage: '- uses: docker/build-push-action@v6\n  with:\n    push: true\n    tags: <tag>',
      example: '- uses: docker/build-push-action@v6\n  with:\n    push: true\n    tags: ghcr.io/org/app:latest\n# 构建并推送镜像',
      tags: ['docker', 'build-push', '镜像', '发布']
    },
    {
      cmd: 'docker/metadata-action',
      title: '生成镜像标签',
      cat: 'Docker 与发布',
      desc: '根据分支、标签和提交自动生成语义化镜像标签与 OCI 标签，供 build-push-action 使用。',
      usage: '- uses: docker/metadata-action@v5\n  with:\n    images: <image>',
      example: '- uses: docker/metadata-action@v5\n  id: meta\n  with:\n    images: ghcr.io/org/app\n# 自动生成 tags',
      tags: ['docker', 'metadata', '标签', '镜像']
    },
    {
      cmd: 'ghcr.io',
      title: 'GHCR 镜像地址',
      cat: 'Docker 与发布',
      desc: 'GitHub Container Registry 的镜像前缀为 ghcr.io/<owner>/<repo>，仓库名需使用小写。',
      usage: 'ghcr.io/<owner>/<repo>:<tag>',
      example: 'env:\n  IMAGE: ghcr.io/${{ github.repository }}\n# 镜像名统一小写',
      tags: ['ghcr', '镜像', 'registry', 'GitHub']
    },
    {
      cmd: 'softprops/action-gh-release',
      title: '上传 Release 资产',
      cat: 'Docker 与发布',
      desc: '在发布时把构建产物上传到 GitHub Release，可指定文件、生成说明和草稿状态。',
      usage: '- uses: softprops/action-gh-release@v2\n  with:\n    files: <path>',
      example: '- uses: softprops/action-gh-release@v2\n  with:\n    files: dist/*.zip\n# 上传 release 资产',
      tags: ['release', '资产', '上传', '发布']
    },
    {
      cmd: 'npm publish (CI)',
      title: 'CI 发布 npm 包',
      cat: 'Docker 与发布',
      desc: '在 CI 中使用 NODE_AUTH_TOKEN 发布包，token 放在 secret 中并通过 env 注入，切勿写死。',
      usage: 'npm publish --access public',
      example: '- run: npm publish --access public\n  env:\n    NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}\n# 发布到 npm',
      tags: ['npm', 'publish', 'NODE_AUTH_TOKEN', '发布']
    },
    {
      cmd: 'actions/create-release',
      title: '创建 Release',
      cat: 'Docker 与发布',
      desc: '根据当前引用创建 GitHub Release，需 contents: write 权限；新项目也可直接用 gh release create。',
      usage: '- uses: actions/create-release@v1\n  with:\n    tag_name: <tag>',
      example: '- uses: actions/create-release@v1\n  with:\n    tag_name: ${{ github.ref }}\n    release_name: ${{ github.ref }}\n# 创建 release',
      tags: ['release', 'create', 'tag', '发布']
    },
    {
      cmd: 'docker/setup-buildx-action',
      title: '启用 Buildx',
      cat: 'Docker 与发布',
      desc: '安装并启用 BuildKit 构建器，多平台构建和高级缓存都需要先执行此步骤。',
      usage: '- uses: docker/setup-buildx-action@v3',
      example: '- uses: docker/setup-buildx-action@v3\n# 启用 BuildKit 多平台构建',
      tags: ['buildx', 'BuildKit', '多平台', 'docker']
    },
    {
      cmd: 'ACTIONS_STEP_DEBUG',
      title: '步骤调试日志',
      cat: '调试排查',
      desc: '开启后输出步骤级详细日志，便于定位命令与表达式问题。需作为 secret 或变量设为 true。',
      usage: 'ACTIONS_STEP_DEBUG = true',
      example: 'env:\n  ACTIONS_STEP_DEBUG: true\n# 或设为仓库 Secret 开启详细日志',
      tags: ['debug', '日志', '调试', '排查']
    },
    {
      cmd: 'ACTIONS_RUNNER_DEBUG',
      title: 'Runner 调试日志',
      cat: '调试排查',
      desc: '输出 runner 自身的诊断信息，适合排查环境、网络和工具安装异常。',
      usage: 'ACTIONS_RUNNER_DEBUG = true',
      example: 'env:\n  ACTIONS_RUNNER_DEBUG: true\n# 输出 runner 诊断信息',
      tags: ['debug', 'runner', '诊断', '排查']
    },
    {
      cmd: 'gh run list',
      title: '列出运行记录',
      cat: '调试排查',
      desc: '列出仓库的工作流运行，可按工作流、分支和数量过滤，快速找到失败的那次运行。',
      usage: 'gh run list [--workflow <file>] [--limit <n>]',
      example: 'gh run list\ngh run list --workflow ci.yml --limit 10\n# 查看最近运行',
      tags: ['gh', 'run', 'list', '运行']
    },
    {
      cmd: 'gh run view',
      title: '查看运行详情',
      cat: '调试排查',
      desc: '查看某次运行的作业与日志，--log-failed 只显示失败步骤日志，定位问题最快。',
      usage: 'gh run view <run-id> [--log-failed]',
      example: 'gh run view <run-id>\ngh run view <run-id> --log-failed\n# 只看失败步骤日志',
      tags: ['gh', 'run', 'view', '日志']
    },
    {
      cmd: 'gh run watch',
      title: '实时跟踪运行',
      cat: '调试排查',
      desc: '在终端实时刷新运行进度，直到结束；适合刚触发工作流后持续观察。',
      usage: 'gh run watch <run-id>',
      example: 'gh run watch <run-id>\n# 实时跟踪运行进度',
      tags: ['gh', 'run', 'watch', '跟踪']
    },
    {
      cmd: 'gh run rerun',
      title: '重新运行',
      cat: '调试排查',
      desc: '重跑整次运行或仅失败作业。--failed 在修复外部依赖后很有用，注意会复用同一提交。',
      usage: 'gh run rerun <run-id> [--failed]',
      example: 'gh run rerun <run-id>\ngh run rerun <run-id> --failed\n# 只重跑失败作业',
      tags: ['gh', 'run', 'rerun', '重跑']
    },
    {
      cmd: 'gh workflow run',
      title: '手动触发工作流',
      cat: '调试排查',
      desc: '触发带 workflow_dispatch 的工作流，用 -f 传入 inputs，可用 --ref 指定分支。',
      usage: 'gh workflow run <file> [-f key=value]',
      example: 'gh workflow run deploy.yml -f env=prod\n# 带 inputs 手动触发',
      tags: ['gh', 'workflow', 'dispatch', '手动']
    },
    {
      cmd: 'gh run download',
      title: '下载运行产物',
      cat: '调试排查',
      desc: '把指定运行的产物下载到本地，用 -n 选择产物名、-D 指定目录，便于复现构建结果。',
      usage: 'gh run download <run-id> [-n <name>] [-D <dir>]',
      example: 'gh run download <run-id> -n dist -D ./dist\n# 下载指定产物',
      tags: ['gh', 'run', 'download', '产物']
    },
    {
      cmd: 'Node CI 片段',
      title: 'Node CI',
      cat: '常用片段',
      desc: 'Node 项目最常见的 CI 骨架：签出代码、安装 Node、按锁文件安装并测试。',
      usage: 'actions/checkout + setup-node + npm ci',
      example: 'jobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n# 再接 setup-node 与 npm test',
      tags: ['node', 'CI', 'npm', '片段']
    },
    {
      cmd: 'Python CI 片段',
      title: 'Python CI',
      cat: '常用片段',
      desc: 'Python 项目安装指定版本、依赖并运行测试，可加 cache: pip 加速。',
      usage: 'setup-python + pip install + pytest',
      example: '- uses: actions/setup-python@v5\n  with:\n    python-version: "3.12"\n- run: pip install -r requirements.txt\n- run: pytest\n# Python CI 核心步骤',
      tags: ['python', 'CI', 'pip', 'pytest']
    },
    {
      cmd: 'Go CI 片段',
      title: 'Go CI',
      cat: '常用片段',
      desc: 'Go 项目设置版本后直接跑测试，go test 自带构建，可加 -race 与覆盖率。',
      usage: 'setup-go + go test ./...',
      example: '- uses: actions/setup-go@v5\n  with:\n    go-version: "1.22"\n- run: go test ./...\n# Go CI 核心步骤',
      tags: ['go', 'CI', 'test', '片段']
    },
    {
      cmd: 'Java Maven 片段',
      title: 'Java Maven CI',
      cat: '常用片段',
      desc: '用 setup-java 安装 JDK 后执行 Maven 校验，-B 关闭交互、适合 CI 输出。',
      usage: 'setup-java + mvn -B verify',
      example: '- uses: actions/setup-java@v4\n  with:\n    distribution: temurin\n    java-version: "21"\n- run: mvn -B verify\n# Maven 构建测试',
      tags: ['java', 'maven', 'CI', 'jdk']
    },
    {
      cmd: 'Docker 构建推送片段',
      title: 'Docker 构建推送',
      cat: '常用片段',
      desc: '登录仓库后接 build-push-action 完成镜像构建与推送，标签可由 metadata-action 生成。',
      usage: 'login-action + build-push-action',
      example: '- uses: docker/login-action@v3\n  with:\n    registry: ghcr.io\n    username: ${{ github.actor }}\n    password: ${{ secrets.GITHUB_TOKEN }}\n# 再接 build-push-action',
      tags: ['docker', 'build', 'push', '片段']
    },
    {
      cmd: 'GitHub Pages 片段',
      title: '部署 Pages',
      cat: '常用片段',
      desc: '使用官方 Pages 动作上传静态产物并部署，需要在仓库设置中把来源设为 GitHub Actions。',
      usage: 'configure-pages + upload-pages-artifact + deploy-pages',
      example: '- uses: actions/configure-pages@v5\n- uses: actions/upload-pages-artifact@v3\n  with:\n    path: dist\n- uses: actions/deploy-pages@v4\n# 部署 GitHub Pages',
      tags: ['pages', '部署', '静态站点', '片段']
    },
    {
      cmd: 'PR 评论片段',
      title: 'PR 中留言',
      cat: '常用片段',
      desc: '用 github-script 调用 REST API 在 PR 中发表评论，需 pull-requests: write 权限。',
      usage: 'actions/github-script + issues.createComment',
      example: '- uses: actions/github-script@v7\n  with:\n    script: |\n      github.rest.issues.createComment({issue_number: context.issue.number, body: "ok"})\n# 在 PR 中留言',
      tags: ['PR', '评论', 'github-script', '片段']
    },
    {
      cmd: '仅 main 运行',
      title: '只在 main 运行',
      cat: '常用片段',
      desc: '同时判断引用与事件名，确保只有推送到 main 时才执行部署等敏感步骤。',
      usage: 'if: github.ref == \'refs/heads/main\'',
      example: 'if: github.ref == \'refs/heads/main\' && github.event_name == \'push\'\n# 只在 main 推送时运行',
      tags: ['main', '条件', '分支', '片段']
    },
    {
      cmd: '多环境部署片段',
      title: '多环境部署',
      cat: '常用片段',
      desc: '用矩阵遍历环境并结合 environment 字段，让每个环境走各自的审批与密钥。',
      usage: 'matrix.env + environment: ${{ matrix.env }}',
      example: 'strategy:\n  matrix:\n    env: [staging, production]\n# 配合 environment: ${{ matrix.env }}',
      tags: ['多环境', 'matrix', 'environment', '部署']
    },
    {
      cmd: 'pnpm CI 片段',
      title: 'pnpm CI',
      cat: '常用片段',
      desc: '用 pnpm/action-setup 安装指定版本，再用 --frozen-lockfile 保证 CI 安装可复现。',
      usage: 'pnpm/action-setup + pnpm install --frozen-lockfile',
      example: '- uses: pnpm/action-setup@v4\n  with:\n    version: 9\n- run: pnpm install --frozen-lockfile\n- run: pnpm test\n# pnpm CI 核心',
      tags: ['pnpm', 'CI', 'lockfile', '片段']
    }
  ];

  window.GithubActionsData = { CATS: CATS, COMMANDS: COMMANDS };
})();
