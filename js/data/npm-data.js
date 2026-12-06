/* npm.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 npm.js 之前载入，挂到 window.NpmData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '项目初始化', '依赖安装', '依赖维护', '脚本运行', '信息查询',
    '发布', '配置', '缓存', '审计与安全', '工作区', 'npx', '其他'
  ];

  var COMMANDS = [
    {
      cmd: 'npm init',
      title: '初始化项目',
      cat: '项目初始化',
      desc: '交互式生成 package.json。-y 使用默认值快速生成；-w 在指定 workspace 中初始化。',
      usage: 'npm init [-y]',
      example: 'mkdir demo && cd demo\nnpm init -y\n\n# 交互式填写\nnpm init\n\n# 指定初始版本\nnpm init -y --scope=@myorg',
      tags: ['init', 'package.json', '初始化', '项目']
    },
    {
      cmd: 'npm install',
      title: '安装全部依赖',
      cat: '依赖安装',
      desc: '读取 package.json 安装 dependencies 和 devDependencies。有 lock 文件时按锁定版本安装；CI 环境更推荐 npm ci。',
      usage: 'npm install [pkg...]',
      example: 'npm install\n\n# 只装生产依赖\nnpm install --omit=dev\n\n# 安装并保存到 dependencies\nnpm install lodash\n\n# 安装到 devDependencies\nnpm install -D vitest',
      tags: ['install', '依赖', '安装', 'node_modules']
    },
    {
      cmd: 'npm i <pkg>',
      title: '安装指定包',
      cat: '依赖安装',
      desc: 'npm install 的简写。默认写入 dependencies；-D 写入 devDependencies；-O 写入 optionalDependencies；-g 全局安装。',
      usage: 'npm i <pkg> [-D|-g]',
      example: 'npm i axios\nnpm i -D typescript\nnpm i -g pnpm\nnpm i lodash@4.17.21\nnpm i github:user/repo',
      tags: ['install', '包', '依赖', '简写']
    },
    {
      cmd: 'npm i -D',
      title: '安装开发依赖',
      cat: '依赖安装',
      desc: '写入 devDependencies，只在开发/构建时需要，不会随生产包安装。等价于 --save-dev。',
      usage: 'npm i -D <pkg>',
      example: 'npm i -D eslint prettier\nnpm i -D @types/node\nnpm i -D --save-exact vitest',
      tags: ['devDependencies', '开发依赖', 'save-dev', '构建']
    },
    {
      cmd: 'npm i -g',
      title: '全局安装',
      cat: '依赖安装',
      desc: '安装到全局目录，命令行可直接使用。注意全局包不进入项目依赖；团队项目更推荐 npx 或本地安装。',
      usage: 'npm i -g <pkg>',
      example: 'npm i -g @angular/cli\nnpm ls -g --depth=0\nnpm root -g\nnpm uninstall -g @angular/cli',
      tags: ['全局', 'global', 'CLI', '命令']
    },
    {
      cmd: 'npm ci',
      title: '按锁文件干净安装',
      cat: '依赖安装',
      desc: '删除 node_modules 后严格按 package-lock.json 安装，速度更快、结果可复现，适合 CI。要求 lock 文件与 package.json 一致。',
      usage: 'npm ci',
      example: 'npm ci\nnpm ci --omit=dev\n\n# CI 中常用\nnpm ci && npm test',
      tags: ['ci', 'lock', '可复现', 'CI']
    },
    {
      cmd: 'npm uninstall',
      title: '卸载依赖',
      cat: '依赖维护',
      desc: '从 node_modules 和 package.json 中移除。别名 remove、rm、un。',
      usage: 'npm uninstall <pkg>',
      example: 'npm uninstall lodash\nnpm uninstall -D vitest\nnpm uninstall -g pnpm\nnpm rm axios',
      tags: ['uninstall', '卸载', 'remove', '依赖']
    },
    {
      cmd: 'npm update',
      title: '更新依赖',
      cat: '依赖维护',
      desc: '在 package.json 允许的 semver 范围内更新到最新版本，并更新 lock 文件。跨大版本需手动改 package.json。',
      usage: 'npm update [pkg...]',
      example: 'npm update\nnpm update lodash\nnpm outdated\nnpm i lodash@latest',
      tags: ['update', '升级', 'semver', '依赖']
    },
    {
      cmd: 'npm outdated',
      title: '检查过期依赖',
      cat: '信息查询',
      desc: '列出当前、期望和最新版本。红色通常表示超出 package.json 范围，需要手动升级。',
      usage: 'npm outdated',
      example: 'npm outdated\nnpm outdated --long\nnpm outdated --json',
      tags: ['outdated', '过期', '版本', '升级']
    },
    {
      cmd: 'npm ls',
      title: '查看依赖树',
      cat: '信息查询',
      desc: '列出已安装依赖及层级。--depth=0 只看顶层；--all 看全部；可加包名定位。',
      usage: 'npm ls [pkg] [--depth=N]',
      example: 'npm ls --depth=0\nnpm ls lodash\nnpm ls --all\nnpm ls -g --depth=0',
      tags: ['ls', 'list', '依赖树', '版本']
    },
    {
      cmd: 'npm view',
      title: '查看包信息',
      cat: '信息查询',
      desc: '查询 registry 上的包元数据。别名 info、show。可指定字段，如 versions、dist-tags、repository。',
      usage: 'npm view <pkg> [field]',
      example: 'npm view react version\nnpm view react versions --json\nnpm view react dist-tags\nnpm view react repository.url\nnpm info lodash',
      tags: ['view', 'info', 'registry', '版本']
    },
    {
      cmd: 'npm search',
      title: '搜索包',
      cat: '信息查询',
      desc: '在 registry 中按关键词搜索包。输出包含描述、作者、日期等信息。',
      usage: 'npm search <term>',
      example: 'npm search eslint plugin\nnpm search --json "vite plugin"',
      tags: ['search', '搜索', '包', 'registry']
    },
    {
      cmd: 'npm explain',
      title: '解释依赖来源',
      cat: '信息查询',
      desc: '说明某个包为什么被安装、由谁依赖。别名 why。排查重复版本和幽灵依赖很有用。',
      usage: 'npm explain <pkg>',
      example: 'npm explain lodash\nnpm why semver\nnpm explain @types/node --json',
      tags: ['explain', 'why', '依赖来源', '排查']
    },
    {
      cmd: 'npm run',
      title: '运行 package.json 脚本',
      cat: '脚本运行',
      desc: '执行 scripts 中定义的命令。npm run 不带参数列出所有脚本；-- 之后的参数会传给脚本。',
      usage: 'npm run <script> [-- args]',
      example: 'npm run\nnpm run build\nnpm run dev\nnpm run build -- --mode production\nnpm run test -- --watch',
      tags: ['run', 'scripts', '脚本', 'npm']
    },
    {
      cmd: 'npm start',
      title: '启动项目',
      cat: '脚本运行',
      desc: 'npm run start 的简写。若未定义 start，npm 会尝试运行 server.js。',
      usage: 'npm start',
      example: 'npm start\nnpm start -- --port 3000',
      tags: ['start', '启动', '服务', 'scripts']
    },
    {
      cmd: 'npm test',
      title: '运行测试',
      cat: '脚本运行',
      desc: 'npm run test 的简写。默认执行 package.json 中的 test 脚本；未定义时会报错。',
      usage: 'npm test [-- args]',
      example: 'npm test\nnpm test -- --coverage\nnpm t',
      tags: ['test', '测试', 'scripts', 'coverage']
    },
    {
      cmd: 'npm exec',
      title: '执行本地或远程命令',
      cat: 'npx',
      desc: '在项目上下文中执行命令，等价于 npx。优先使用本地 node_modules/.bin，找不到时从 registry 临时安装。',
      usage: 'npm exec -- <cmd>',
      example: 'npm exec -- vite --version\nnpm exec --yes create-vite@latest my-app\nnpx eslint .',
      tags: ['exec', 'npx', '临时', 'CLI']
    },
    {
      cmd: 'npx',
      title: '临时运行包命令',
      cat: 'npx',
      desc: '优先使用本地依赖的可执行文件；不存在时下载临时包运行，不污染全局。--yes 跳过安装确认。',
      usage: 'npx [--yes] <pkg> [args]',
      example: 'npx vite\nnpx --yes create-vite@latest my-app\nnpx tsc --noEmit\nnpx --package=typescript tsc -v',
      tags: ['npx', '临时', 'CLI', '执行']
    },
    {
      cmd: 'npm pkg get / set',
      title: '读写 package.json 字段',
      cat: '配置',
      desc: '不打开编辑器直接读写 package.json 字段，支持点路径。set 会写回文件。',
      usage: 'npm pkg get <field> / npm pkg set <field>=<value>',
      example: 'npm pkg get version\nnpm pkg get scripts.build\nnpm pkg set scripts.lint="eslint ."\nnpm pkg set engines.node=">=18"\nnpm pkg delete scripts.tmp',
      tags: ['pkg', 'package.json', '字段', '配置']
    },
    {
      cmd: 'npm version',
      title: '升级版本号',
      cat: '发布',
      desc: '按 semver 升级版本并创建对应 git tag（默认）。premajor/preminor/prepatch 生成预发布版本。',
      usage: 'npm version <patch|minor|major|prerelease>',
      example: 'npm version patch\nnpm version minor\nnpm version major\nnpm version prerelease --preid=beta\nnpm version 1.2.3',
      tags: ['version', 'semver', '版本', 'tag']
    },
    {
      cmd: 'npm publish',
      title: '发布包',
      cat: '发布',
      desc: '把当前包发布到 registry。--access public 用于 scoped 公共包；--tag 指定 dist-tag；--dry-run 预演。',
      usage: 'npm publish [--access public] [--tag next]',
      example: 'npm publish --dry-run\nnpm publish --access public\nnpm publish --tag beta\nnpm publish --otp=123456',
      tags: ['publish', '发布', 'registry', 'npm']
    },
    {
      cmd: 'npm pack',
      title: '打包 tarball',
      cat: '发布',
      desc: '生成将要发布的 .tgz 文件，可用于检查包内容或离线安装。--dry-run 只列出文件。',
      usage: 'npm pack [--dry-run]',
      example: 'npm pack --dry-run\nnpm pack\nnpm i ./my-pkg-1.0.0.tgz',
      tags: ['pack', 'tarball', '打包', '发布']
    },
    {
      cmd: 'npm unpublish',
      title: '撤回发布',
      cat: '发布',
      desc: '从 registry 删除已发布版本。受 registry 策略限制（如 72 小时内、无依赖），慎用。',
      usage: 'npm unpublish <pkg>@<version>',
      example: 'npm unpublish my-pkg@1.0.1\nnpm unpublish my-pkg --force\n\n# 更推荐废弃而不是删除\nnpm deprecate my-pkg@1.0.1 "use 1.1.0"',
      tags: ['unpublish', '撤回', '发布', 'deprecate']
    },
    {
      cmd: 'npm dist-tag',
      title: '管理发布标签',
      cat: '发布',
      desc: '给版本打标签，如 latest、next、beta。安装时可指定 npm i pkg@next。',
      usage: 'npm dist-tag add <pkg>@<version> <tag>',
      example: 'npm dist-tag ls my-pkg\nnpm dist-tag add my-pkg@1.2.0 next\nnpm dist-tag rm my-pkg next\nnpm i my-pkg@next',
      tags: ['dist-tag', '标签', 'next', '发布']
    },
    {
      cmd: 'npm login / whoami',
      title: '登录与身份',
      cat: '发布',
      desc: '登录 registry；whoami 查看当前用户；logout 退出。CI 中通常用 NODE_AUTH_TOKEN。',
      usage: 'npm login / npm whoami',
      example: 'npm login\nnpm whoami\nnpm logout\n\n# CI 中使用 token\n# //registry.npmjs.org/:_authToken=${NPM_TOKEN}',
      tags: ['login', 'whoami', '认证', 'token']
    },
    {
      cmd: 'npm config',
      title: '读取与设置配置',
      cat: '配置',
      desc: 'get/set/list/delete 管理 npm 配置。set 默认写用户级 ~/.npmrc；--location=project 写项目 .npmrc。',
      usage: 'npm config get|set|list|delete KEY [VALUE]',
      example: 'npm config get registry\nnpm config set registry https://registry.npmmirror.com\nnpm config list\nnpm config set save-exact true --location=project\nnpm config delete registry',
      tags: ['config', 'registry', 'npmrc', '配置']
    },
    {
      cmd: 'npm cache',
      title: '缓存管理',
      cat: '缓存',
      desc: 'verify 校验缓存；clean --force 清空缓存。安装异常时可先 verify，仍失败再清理。',
      usage: 'npm cache verify / npm cache clean --force',
      example: 'npm cache verify\nnpm cache clean --force\nnpm config get cache',
      tags: ['cache', '缓存', '清理', 'verify']
    },
    {
      cmd: 'npm audit',
      title: '安全审计',
      cat: '审计与安全',
      desc: '检查依赖中的已知漏洞。--json 输出机器可读结果；--omit=dev 只看生产依赖。',
      usage: 'npm audit [--json]',
      example: 'npm audit\nnpm audit --omit=dev\nnpm audit --json\nnpm audit --audit-level=high',
      tags: ['audit', '安全', '漏洞', '依赖']
    },
    {
      cmd: 'npm audit fix',
      title: '自动修复漏洞',
      cat: '审计与安全',
      desc: '在 semver 范围内升级有漏洞的依赖。--force 允许跨大版本升级（可能破坏兼容），需谨慎并回归测试。',
      usage: 'npm audit fix [--force]',
      example: 'npm audit fix\nnpm audit fix --force\nnpm audit fix --dry-run\nnpm audit fix --only=prod',
      tags: ['audit', 'fix', '漏洞', '升级']
    },
    {
      cmd: 'npm dedupe',
      title: '去重依赖',
      cat: '依赖维护',
      desc: '尝试把重复依赖提升到更高层级，减少 node_modules 体积。别名 ddp。',
      usage: 'npm dedupe',
      example: 'npm dedupe\nnpm ls lodash\nnpm dedupe --prefer-offline',
      tags: ['dedupe', '去重', '依赖', '体积']
    },
    {
      cmd: 'npm prune',
      title: '清理多余依赖',
      cat: '依赖维护',
      desc: '删除 package.json 中未声明但存在于 node_modules 的包。--omit=dev 同时清理开发依赖。',
      usage: 'npm prune [--omit=dev]',
      example: 'npm prune\nnpm prune --omit=dev\nnpm prune --production',
      tags: ['prune', '清理', 'node_modules', '依赖']
    },
    {
      cmd: 'npm rebuild',
      title: '重建原生模块',
      cat: '依赖维护',
      desc: '重新编译原生模块（如 node-gyp）。切换 Node 版本或平台后常需要执行。',
      usage: 'npm rebuild [pkg]',
      example: 'npm rebuild\nnpm rebuild bcrypt\nnpm rebuild --verbose',
      tags: ['rebuild', '原生模块', 'node-gyp', '编译']
    },
    {
      cmd: 'npm link',
      title: '本地包链接',
      cat: '依赖维护',
      desc: '把本地包链接到全局，或在项目中链接全局包，便于调试本地依赖。',
      usage: 'npm link [pkg]',
      example: 'cd my-lib && npm link\ncd ../my-app && npm link my-lib\n\n# 调试完解除\nnpm unlink my-lib',
      tags: ['link', '本地调试', '软链接', '依赖']
    },
    {
      cmd: 'npm workspaces',
      title: '工作区',
      cat: '工作区',
      desc: '在根 package.json 的 workspaces 中声明子包，统一安装与运行。-w 指定 workspace，--workspaces 全部。',
      usage: 'npm <cmd> -w <name>',
      example: '# 根 package.json\n# "workspaces": ["packages/*"]\n\nnpm i -w packages/a lodash\nnpm run build --workspaces\nnpm run test -w packages/a\nnpm ls --workspaces',
      tags: ['workspaces', 'monorepo', '子包', '工作区']
    },
    {
      cmd: 'npm fund',
      title: '查看依赖赞助信息',
      cat: '信息查询',
      desc: '列出依赖包的赞助/资助信息。--json 输出结构化结果。',
      usage: 'npm fund',
      example: 'npm fund\nnpm fund --json',
      tags: ['fund', '赞助', '依赖', '信息']
    },
    {
      cmd: 'npm doctor',
      title: '环境体检',
      cat: '信息查询',
      desc: '检查 npm 环境、registry 连通性、缓存、权限等，排查安装问题。',
      usage: 'npm doctor',
      example: 'npm doctor\nnpm doctor --registry=https://registry.npmjs.org',
      tags: ['doctor', '诊断', '环境', '排查']
    },
    {
      cmd: 'npm repo / home',
      title: '打开仓库或主页',
      cat: '信息查询',
      desc: '在浏览器打开包的仓库或主页；--browser 指定浏览器。',
      usage: 'npm repo <pkg> / npm home <pkg>',
      example: 'npm repo react\nnpm home react\nnpm docs react',
      tags: ['repo', 'home', '文档', '浏览器']
    },
    {
      cmd: 'npm overrides',
      title: '强制覆盖依赖版本',
      cat: '依赖维护',
      desc: '在 package.json 的 overrides 中强制指定传递依赖版本，解决冲突或安全修复。',
      usage: '"overrides": { "pkg": "version" }',
      example: '# package.json\n# "overrides": {\n#   "lodash": "4.17.21",\n#   "foo": { "bar": "2.0.0" }\n# }\n\nnpm install',
      tags: ['overrides', '覆盖', '版本冲突', '依赖']
    },
    {
      cmd: 'npm alias',
      title: '安装包别名',
      cat: '依赖安装',
      desc: '用 alias@version 语法安装不同版本或改名，适合并行使用多个版本。',
      usage: 'npm i <alias>@npm:<pkg>@<version>',
      example: 'npm i lodash4@npm:lodash@4\nnpm i lodash3@npm:lodash@3\n\n# import _4 from "lodash4"',
      tags: ['alias', '别名', '多版本', '依赖']
    },
    {
      cmd: 'npm config set registry',
      title: '切换镜像源',
      cat: '配置',
      desc: '网络慢时可切换 registry。企业私有源需同时配置 scope 与认证。',
      usage: 'npm config set registry <url>',
      example: 'npm config set registry https://registry.npmmirror.com\nnpm config get registry\n\n# 私有 scope\nnpm config set @myorg:registry https://npm.mycompany.com/',
      tags: ['registry', '镜像', '淘宝', '私有源']
    },
    {
      cmd: 'npm ci --omit=dev',
      title: 'CI 只装生产依赖',
      cat: '依赖安装',
      desc: '在 CI/生产镜像中按 lock 文件安装，跳过 devDependencies，减小体积、加快部署。',
      usage: 'npm ci --omit=dev',
      example: 'npm ci --omit=dev\nnpm ci --omit=dev --ignore-scripts\n\n# 旧版 npm\nnpm ci --production',
      tags: ['ci', '生产', 'omit', '部署']
    },
    {
      cmd: 'npm run build -- --mode',
      title: '向脚本传参',
      cat: '脚本运行',
      desc: '-- 之后的参数原样传给底层命令。常用于切换构建模式、端口、配置等。',
      usage: 'npm run <script> -- <args>',
      example: 'npm run build -- --mode production\nnpm run dev -- --port 5173\nnpm test -- --runInBand',
      tags: ['参数', 'scripts', 'build', 'mode']
    },
    {
      cmd: 'npm init <initializer>',
      title: '使用模板初始化',
      cat: '项目初始化',
      desc: 'npm init vite / create-react-app 等会调用 create-xxx 初始化器，快速生成项目脚手架。',
      usage: 'npm init <initializer>',
      example: 'npm init vite@latest my-app\nnpm init react-app my-app\nnpm create vue@latest\nnpx create-next-app@latest',
      tags: ['init', '脚手架', 'vite', 'create']
    },
    {
      cmd: 'npm install --ignore-scripts',
      title: '跳过安装脚本',
      cat: '依赖安装',
      desc: '禁止依赖执行 preinstall/install/postinstall 脚本，降低供应链风险，但部分原生包可能无法正常工作。',
      usage: 'npm i --ignore-scripts',
      example: 'npm ci --ignore-scripts\nnpm i --ignore-scripts\n\n# 需要时再单独重建\nnpm rebuild',
      tags: ['ignore-scripts', '安全', '供应链', '安装']
    },
    {
      cmd: 'npm pack --dry-run',
      title: '检查发布内容',
      cat: '发布',
      desc: '列出将被打包的文件，确认没有把测试、密钥、构建缓存发出去。配合 .npmignore 或 files 字段。',
      usage: 'npm pack --dry-run',
      example: 'npm pack --dry-run\nnpm pack --json\n\n# package.json 中白名单\n# "files": ["dist", "README.md"]',
      tags: ['pack', 'dry-run', '发布', 'files']
    },
    {
      cmd: 'npm init --scope',
      title: '初始化 scoped 包',
      cat: '项目初始化',
      desc: '生成带 @scope/ 前缀的 package.json，适合组织内私有包。',
      usage: 'npm init --scope=@myorg -y',
      example: 'npm init --scope=@myorg -y\nnpm init --scope=@myorg\nnpm pkg get name',
      tags: ['init', 'scope', '私有包', '初始化']
    },
    {
      cmd: 'npm i --save-exact',
      title: '精确版本安装',
      cat: '依赖安装',
      desc: '写入确切版本号而不加 ^ 或 ~，保证团队与 CI 安装一致。',
      usage: 'npm i --save-exact <pkg>',
      example: 'npm i --save-exact lodash\nnpm i -D --save-exact vitest\nnpm config set save-exact true',
      tags: ['save-exact', '精确版本', '依赖', '可复现']
    },
    {
      cmd: 'npm i --no-save',
      title: '安装但不写入依赖',
      cat: '依赖安装',
      desc: '只安装到 node_modules，不修改 package.json 和 lock，适合临时验证。',
      usage: 'npm i --no-save <pkg>',
      example: 'npm i --no-save lodash\nnpm i --no-save --no-package-lock axios',
      tags: ['no-save', '临时', '依赖', '验证']
    },
    {
      cmd: 'npm i pkg@latest',
      title: '安装最新版本',
      cat: '依赖安装',
      desc: '忽略 package.json 范围直接安装 latest 标签版本，跨大版本时注意破坏性变更。',
      usage: 'npm i <pkg>@latest',
      example: 'npm i react@latest\nnpm i vite@latest -D\nnpm view react dist-tags',
      tags: ['latest', '最新', '升级', '版本']
    },
    {
      cmd: 'npm i --legacy-peer-deps',
      title: '忽略 peer 依赖冲突',
      cat: '依赖安装',
      desc: '按 npm 6 行为跳过 peerDependencies 自动安装，解决升级后的 ERESOLVE 报错。',
      usage: 'npm i --legacy-peer-deps',
      example: 'npm i --legacy-peer-deps\nnpm i react-dom --legacy-peer-deps\nnpm config set legacy-peer-deps true',
      tags: ['legacy-peer-deps', 'peer', 'ERESOLVE', '冲突']
    },
    {
      cmd: 'npm i --force',
      title: '强制安装',
      cat: '依赖安装',
      desc: '忽略部分冲突和缓存校验强制安装，可能产生不一致依赖，仅作最后手段。',
      usage: 'npm i --force',
      example: 'npm i --force\nnpm i some-pkg --force\nnpm cache verify',
      tags: ['force', '强制', '冲突', '安装']
    },
    {
      cmd: 'npm i --omit=optional',
      title: '跳过可选依赖',
      cat: '依赖安装',
      desc: '不安装 optionalDependencies，减小体积并避开平台相关的可选包。',
      usage: 'npm i --omit=optional',
      example: 'npm i --omit=optional\nnpm ci --omit=optional\nnpm i --no-optional',
      tags: ['omit', 'optional', '可选依赖', '体积']
    },
    {
      cmd: 'npm uninstall -g',
      title: '卸载全局包',
      cat: '依赖维护',
      desc: '移除全局安装的 CLI；权限不足时加 sudo 或调整 prefix。',
      usage: 'npm uninstall -g <pkg>',
      example: 'npm uninstall -g @angular/cli\nnpm rm -g pnpm\nnpm ls -g --depth=0',
      tags: ['uninstall', '全局', 'CLI', '卸载']
    },
    {
      cmd: 'npm update -g',
      title: '更新全局包',
      cat: '依赖维护',
      desc: '把全局包更新到允许的最新版本；跨大版本可逐个 npm i -g pkg@latest。',
      usage: 'npm update -g [pkg]',
      example: 'npm update -g\nnpm update -g npm\nnpm outdated -g --depth=0',
      tags: ['update', '全局', '升级', 'CLI']
    },
    {
      cmd: 'npm outdated -g',
      title: '检查全局过期包',
      cat: '依赖维护',
      desc: '列出全局安装包的当前与最新版本，便于统一升级 CLI 工具。',
      usage: 'npm outdated -g --depth=0',
      example: 'npm outdated -g --depth=0\nnpm outdated -g --json',
      tags: ['outdated', '全局', '版本', '升级']
    },
    {
      cmd: 'npm ls --depth=0',
      title: '只看顶层依赖',
      cat: '信息查询',
      desc: '只列直接依赖，输出简洁，快速确认项目安装了哪些包和版本。',
      usage: 'npm ls --depth=0',
      example: 'npm ls --depth=0\nnpm ls --depth=0 --json\nnpm ls -g --depth=0',
      tags: ['ls', '顶层', '依赖', '版本']
    },
    {
      cmd: 'npm view pkg versions',
      title: '查看全部版本',
      cat: '信息查询',
      desc: '列出 registry 上该包发布过的所有版本，配合 --json 便于筛选。',
      usage: 'npm view <pkg> versions',
      example: 'npm view react versions\nnpm view react versions --json\nnpm view vite versions --json | tail -n 5',
      tags: ['view', 'versions', '版本', '查询']
    },
    {
      cmd: 'npm view pkg dist-tags',
      title: '查看发布标签',
      cat: '信息查询',
      desc: '显示 latest、next、beta 等 dist-tag 指向的版本，决定安装哪个通道。',
      usage: 'npm view <pkg> dist-tags',
      example: 'npm view react dist-tags\nnpm view next dist-tags\nnpm i react@next',
      tags: ['dist-tags', '标签', '版本', '通道']
    },
    {
      cmd: 'npm docs',
      title: '打开官方文档',
      cat: '信息查询',
      desc: '在浏览器打开包主页或 README；可同时传多个包名。',
      usage: 'npm docs [pkg]',
      example: 'npm docs\nnpm docs react\nnpm docs react vue',
      tags: ['docs', '文档', '浏览器', '帮助']
    },
    {
      cmd: 'npm bugs',
      title: '打开问题跟踪页',
      cat: '信息查询',
      desc: '跳转到包的 issues 页面，提交 bug 或查找已知问题。',
      usage: 'npm bugs [pkg]',
      example: 'npm bugs\nnpm bugs react\nnpm bugs ./my-pkg',
      tags: ['bugs', 'issues', '反馈', '浏览器']
    },
    {
      cmd: 'npm run-script',
      title: 'run 的完整写法',
      cat: '脚本运行',
      desc: '与 npm run 等价，脚本名后可跟 -- 传参；不带脚本名列出可用脚本。',
      usage: 'npm run-script <script> [-- args]',
      example: 'npm run-script build\nnpm run-script test -- --watch\nnpm run-script',
      tags: ['run-script', 'scripts', '脚本', '参数']
    },
    {
      cmd: 'pre/post 钩子',
      title: '生命周期钩子',
      cat: '脚本运行',
      desc: '在脚本前后自动执行 pre<script> 与 post<script>，可用于清理和收尾。',
      usage: '"prebuild": "...", "postbuild": "..."',
      example: '# package.json\n# "scripts": {\n#   "prebuild": "rimraf dist",\n#   "build": "vite build",\n#   "postbuild": "node scripts/report.js"\n# }\n\nnpm run build',
      tags: ['pre', 'post', '钩子', '生命周期']
    },
    {
      cmd: 'npx -p',
      title: '指定临时包',
      cat: 'npx',
      desc: '一次安装多个包并提供其可执行文件，适合组合工具链。',
      usage: 'npx -p <pkg> <cmd>',
      example: 'npx -p typescript tsc --version\nnpx -p @vue/cli vue create app\nnpx --yes -p create-vite create-vite my-app',
      tags: ['npx', '-p', '临时', '工具链']
    },
    {
      cmd: 'npm config get',
      title: '读取单项配置',
      cat: '配置',
      desc: '查看某个配置项的生效值及来源，排查 registry、proxy、prefix 问题。',
      usage: 'npm config get <key>',
      example: 'npm config get registry\nnpm config get prefix\nnpm config get cache\nnpm config get proxy',
      tags: ['config', 'get', 'registry', '排查']
    },
    {
      cmd: 'npm config delete',
      title: '删除配置项',
      cat: '配置',
      desc: '移除用户或项目级配置，恢复默认值；可配合 --location 指定范围。',
      usage: 'npm config delete <key>',
      example: 'npm config delete registry\nnpm config delete proxy\nnpm config delete //registry.npmjs.org/:_authToken',
      tags: ['config', 'delete', '删除', '配置']
    },
    {
      cmd: 'npm config list',
      title: '列出全部配置',
      cat: '配置',
      desc: '显示当前生效配置及来源文件；-l 同时显示默认值。',
      usage: 'npm config list [-l]',
      example: 'npm config list\nnpm config list -l\nnpm config list --json',
      tags: ['config', 'list', '配置', '来源']
    },
    {
      cmd: '.npmrc',
      title: '项目级配置文件',
      cat: '配置',
      desc: '在项目根目录放 .npmrc 固定 registry、认证和安装行为；不要提交 token。',
      usage: '项目根目录 .npmrc',
      example: '# .npmrc\nregistry=https://registry.npmmirror.com\nsave-exact=true\nengine-strict=true\n# //registry.npmjs.org/:_authToken=${NPM_TOKEN}',
      tags: ['.npmrc', '配置', 'registry', '项目']
    },
    {
      cmd: 'npm config set //registry/:_authToken',
      title: '配置私有源认证',
      cat: '配置',
      desc: '为私有 registry 写入认证 token；优先用环境变量避免明文入库。',
      usage: 'npm config set //registry.example.com/:_authToken <token>',
      example: 'npm config set //npm.mycompany.com/:_authToken=${NPM_TOKEN}\nnpm config set @myorg:registry https://npm.mycompany.com/\nnpm whoami --registry=https://npm.mycompany.com/',
      tags: ['authToken', '私有源', '认证', 'npmrc']
    },
    {
      cmd: 'npm publish --tag beta',
      title: '发布预发布标签',
      cat: '发布',
      desc: '发布到指定 dist-tag 而不覆盖 latest，用户需 npm i pkg@beta 安装。',
      usage: 'npm publish --tag beta',
      example: 'npm version prerelease --preid=beta\nnpm publish --tag beta\nnpm dist-tag ls my-pkg\nnpm i my-pkg@beta',
      tags: ['publish', 'beta', 'tag', '预发布']
    },
    {
      cmd: 'npm unpublish --force',
      title: '强制撤回版本',
      cat: '发布',
      desc: '强制删除已发布版本，受 registry 时间窗限制；优先使用 deprecate 而非删除。',
      usage: 'npm unpublish <pkg>@<version> --force',
      example: 'npm unpublish my-pkg@1.0.1 --force\nnpm deprecate my-pkg@1.0.1 "请升级到 1.1.0"\nnpm view my-pkg versions',
      tags: ['unpublish', 'force', '撤回', 'deprecate']
    },
    {
      cmd: 'npm owner',
      title: '管理包维护者',
      cat: '发布',
      desc: '查看、添加或移除包的所有者，所有者可发布新版本。',
      usage: 'npm owner add|rm|ls <user> <pkg>',
      example: 'npm owner ls my-pkg\nnpm owner add alice my-pkg\nnpm owner rm bob my-pkg',
      tags: ['owner', '维护者', '权限', '发布']
    },
    {
      cmd: 'npm access',
      title: '管理包访问权限',
      cat: '发布',
      desc: '设置 scoped 包公开或受限，并授权团队读写；需要相应组织权限。',
      usage: 'npm access public|restricted|grant <pkg>',
      example: 'npm access public @myorg/pkg\nnpm access restricted @myorg/pkg\nnpm access grant read-write @myorg:dev @myorg/pkg\nnpm access ls-packages @myorg:dev',
      tags: ['access', '权限', 'scoped', '团队']
    },
    {
      cmd: 'npm cache clean --force',
      title: '清空缓存',
      cat: '缓存',
      desc: '删除全部 npm 缓存；仅在缓存损坏且 verify 无效时使用，之后首次安装会变慢。',
      usage: 'npm cache clean --force',
      example: 'npm cache clean --force\nnpm cache verify\nnpm config get cache',
      tags: ['cache', 'clean', '清理', 'force']
    },
    {
      cmd: 'npm cache verify',
      title: '校验缓存',
      cat: '缓存',
      desc: '检查缓存完整性并回收垃圾数据，比直接 clean 更安全。',
      usage: 'npm cache verify',
      example: 'npm cache verify\nnpm cache verify --json',
      tags: ['cache', 'verify', '校验', '缓存']
    },
    {
      cmd: 'npm cache ls',
      title: '列出缓存条目',
      cat: '缓存',
      desc: '查看缓存中包含哪些包和 URL，排查命中与损坏情况。',
      usage: 'npm cache ls [pattern]',
      example: 'npm cache ls\nnpm cache ls react\nnpm cache ls --json',
      tags: ['cache', 'ls', '缓存', '排查']
    },
    {
      cmd: 'npm audit --production',
      title: '只审计生产依赖',
      cat: '审计与安全',
      desc: '跳过 devDependencies，聚焦会随生产包发布的漏洞，减少噪音。',
      usage: 'npm audit --production',
      example: 'npm audit --production\nnpm audit --omit=dev\nnpm audit --production --json',
      tags: ['audit', 'production', '生产', '漏洞']
    },
    {
      cmd: 'npm audit signatures',
      title: '校验包签名',
      cat: '审计与安全',
      desc: '验证 registry 签名与来源证明，检测供应链篡改；需要 npm 9+ 和支持的源。',
      usage: 'npm audit signatures',
      example: 'npm audit signatures\nnpm audit signatures --json\nnpm config get registry',
      tags: ['audit', 'signatures', '签名', '供应链']
    },
    {
      cmd: 'npm init -w',
      title: '初始化工作区包',
      cat: '工作区',
      desc: '在指定 workspace 目录生成 package.json，并加入根 workspaces 配置。',
      usage: 'npm init -w <path> -y',
      example: 'npm init -w packages/a -y\nnpm init -w packages/b -y\nnpm ls --workspaces',
      tags: ['init', 'workspace', '子包', 'monorepo']
    },
    {
      cmd: 'npm run script -w',
      title: '在指定工作区运行脚本',
      cat: '工作区',
      desc: '只运行某个子包的 scripts；--workspaces 可对所有子包执行。',
      usage: 'npm run <script> -w <workspace>',
      example: 'npm run build -w packages/a\nnpm run test --workspaces\nnpm run dev -w @myorg/web',
      tags: ['run', 'workspace', '子包', '脚本']
    },
    {
      cmd: 'npm ping',
      title: '测试 registry 连通性',
      cat: '其他',
      desc: '向 registry 发送 ping，检查网络、代理和认证是否正常。',
      usage: 'npm ping',
      example: 'npm ping\nnpm ping --registry=https://registry.npmmirror.com\nnpm config get registry',
      tags: ['ping', 'registry', '网络', '排查']
    },
    {
      cmd: 'npm whoami',
      title: '查看当前登录用户',
      cat: '其他',
      desc: '确认当前 registry 下登录的账号；未登录会报 ENEEDAUTH。',
      usage: 'npm whoami',
      example: 'npm whoami\nnpm whoami --registry=https://npm.mycompany.com/\nnpm login',
      tags: ['whoami', '登录', '用户', '认证']
    },
    {
      cmd: 'npm token',
      title: '管理访问令牌',
      cat: '其他',
      desc: '创建、列出和撤销 CI/自动化用 token；撤销后立即失效。',
      usage: 'npm token list|create|revoke',
      example: 'npm token list\nnpm token create --read-only\nnpm token revoke <token-id>',
      tags: ['token', '令牌', 'CI', '认证']
    },
    {
      cmd: 'npm team',
      title: '管理组织团队',
      cat: '其他',
      desc: '在 npm 组织中创建团队并增删成员，配合 access 授权包。',
      usage: 'npm team create|add|ls <org:team>',
      example: 'npm team create @myorg:dev\nnpm team add @myorg:dev alice\nnpm team ls @myorg:dev\nnpm team rm @myorg:dev bob',
      tags: ['team', '团队', '组织', '权限']
    },
    {
      cmd: 'npm org',
      title: '管理组织成员',
      cat: '其他',
      desc: '查看组织成员、添加或移除用户，需要组织管理员权限。',
      usage: 'npm org ls|add|rm <org> [user]',
      example: 'npm org ls myorg\nnpm org add myorg alice\nnpm org rm myorg bob\nnpm org ls myorg --json',
      tags: ['org', '组织', '成员', '权限']
    },
    {
      cmd: 'npm sbom',
      title: '生成软件物料清单',
      cat: '审计与安全',
      desc: '基于依赖树生成 SBOM（SPDX 或 CycloneDX），用于合规、漏洞追踪与供应链管理。',
      usage: 'npm sbom --sbom-format <spdx|cyclonedx>',
      example: 'npm sbom --sbom-format cyclonedx > sbom.json\n# 生成 CycloneDX JSON\n\nnpm sbom --sbom-format spdx --omit=dev > sbom.spdx.json\n# 只包含生产依赖\n\nnpm sbom --sbom-format cyclonedx --sbom-type application',
      tags: ['sbom', 'SPDX', 'CycloneDX', '供应链']
    },
    {
      cmd: 'npm query',
      title: '按选择器查询依赖',
      cat: '信息查询',
      desc: '用 CSS 风格选择器查询依赖树，如 :outdated、[name=react]；输出 JSON，便于脚本筛选与审计。',
      usage: 'npm query "<选择器>"',
      example: 'npm query ":outdated" | jq -r ".[].name"\n# 列出过期依赖\n\nnpm query "[name=react]" | jq ".[0].version"\n# 查询指定包版本\n\nnpm query ":root > .prod" | jq "length"',
      tags: ['query', '选择器', '依赖树', 'JSON']
    },
    {
      cmd: 'npm install -w',
      title: '向工作区安装依赖',
      cat: '工作区',
      desc: '把依赖安装到指定 workspace 的 package.json，而不是根项目；-w 可用目录或包名。',
      usage: 'npm install <pkg> -w <workspace>',
      example: 'npm install lodash -w packages/a\n# 安装到 packages/a\n\nnpm install -D vitest -w @myorg/web\n# 用包名指定 workspace\n\nnpm ls lodash -w packages/a',
      tags: ['install', 'workspace', '子包', 'monorepo']
    },
    {
      cmd: 'npm run -w',
      title: '在工作区运行脚本',
      cat: '工作区',
      desc: '只在指定 workspace 中运行 scripts；配合 --workspaces 可对所有子包执行，--if-present 跳过没有该脚本的子包。',
      usage: 'npm run <script> -w <workspace>',
      example: 'npm run build -w packages/a\n# 只构建 packages/a\n\nnpm run test --workspaces --if-present\n# 所有子包跑测试，缺少脚本则跳过\n\nnpm run lint -w @myorg/web',
      tags: ['run', 'workspace', '脚本', 'monorepo']
    },
    {
      cmd: 'npm i pkg@version',
      title: '安装指定版本',
      cat: '依赖安装',
      desc: '把包锁定到某个具体版本或版本范围，如 1.2.3、^1.2.0、~1.2.0；精确版本可避免意外升级。',
      usage: 'npm i <pkg>@<version>',
      example: 'npm i lodash@4.17.21\n# 安装精确版本\n\nnpm i react@^18.2.0\n# 安装满足范围的最新版\n\nnpm i typescript@5.4.5 -D --save-exact\n# 开发依赖并去掉 ^',
      tags: ['版本', '安装', '锁定', 'semver']
    },
    {
      cmd: 'npm i --omit=dev',
      title: '只安装生产依赖',
      cat: '依赖安装',
      desc: '跳过 devDependencies，只安装运行时依赖；适合部署产物或构建精简的生产镜像。',
      usage: 'npm i --omit=dev',
      example: 'npm i --omit=dev\n# 不安装开发依赖\n\nnpm i --omit=dev --ignore-scripts\n# 同时禁止生命周期脚本\n\n# 旧版本 npm 使用\nnpm i --production',
      tags: ['omit', '生产', 'devDependencies', '部署']
    }
  ];

  window.NpmData = { CATS: CATS, COMMANDS: COMMANDS };
})();
