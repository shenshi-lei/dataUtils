/* gradle.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 gradle.js 之前载入，挂到 window.GradleData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '基础构建', '任务', '依赖管理', '多项目', '测试',
    '发布', 'Wrapper', '配置调试', '性能优化', '常见问题'
  ];

  var COMMANDS = [
    {
      cmd: 'gradle build',
      title: '完整构建',
      cat: '基础构建',
      desc: '执行 build 生命周期任务，等价于 assemble 加 check，产出构件并运行测试。日常最常用的入口命令。',
      usage: 'gradle build [--options]',
      example: 'gradle build\n\n# 跳过测试\ngradle build -x test\n\n# 查看耗时\ngradle build --profile',
      tags: ['build', '构建', '生命周期', 'assemble', 'check']
    },
    {
      cmd: 'gradle clean',
      title: '清理构建产物',
      cat: '基础构建',
      desc: '删除 build 目录下的编译输出、缓存和打包结果，回到干净状态。常与 build 组合使用。',
      usage: 'gradle clean',
      example: 'gradle clean\ngradle clean build\n\n# 多模块一起清理\ngradle clean --parallel',
      tags: ['clean', '清理', 'build目录', '重新构建']
    },
    {
      cmd: 'gradle assemble',
      title: '仅打包不测试',
      cat: '基础构建',
      desc: '只执行到打包阶段，生成 jar、war、aar 等产物，不运行测试。适合快速验证能否编译通过。',
      usage: 'gradle assemble',
      example: 'gradle assemble\ngradle assembleDebug\ngradle :app:assembleRelease',
      tags: ['assemble', '打包', 'jar', 'war', '跳过测试']
    },
    {
      cmd: 'gradle help',
      title: '查看帮助',
      cat: '基础构建',
      desc: '输出 Gradle 用法概览和内置命令行选项，排查参数问题时先看这里。',
      usage: 'gradle help',
      example: 'gradle help\ngradle -h\ngradle help --task build',
      tags: ['help', '帮助', '参数', '用法']
    },
    {
      cmd: 'gradle init',
      title: '初始化项目',
      cat: '基础构建',
      desc: '交互式生成新的 Gradle 项目骨架，支持 application、library、多模块等类型，并自动创建 Wrapper。',
      usage: 'gradle init [--type <type>]',
      example: 'gradle init\n\n# 非交互生成 Java 应用\ngradle init --type java-application --dsl kotlin\n\n# 生成多模块工程\ngradle init --type java-application --project-name demo',
      tags: ['init', '初始化', '脚手架', '新项目']
    },
    {
      cmd: 'gradle build --dry-run',
      title: '试运行构建',
      cat: '基础构建',
      desc: '只打印将要执行的任务顺序，不真正运行，用于确认任务图是否符合预期。',
      usage: 'gradle build --dry-run',
      example: 'gradle build --dry-run\ngradle clean build -m\n\n# -m 是 --dry-run 的简写',
      tags: ['dry-run', '试运行', '任务图', '预览']
    },
    {
      cmd: 'gradle -q build',
      title: '静默构建',
      cat: '基础构建',
      desc: '只输出错误和必要信息，隐藏进度与日志，适合 CI 或脚本中减少噪音。',
      usage: 'gradle -q <task>',
      example: 'gradle -q build\ngradle -q dependencies --configuration runtimeClasspath\ngradle --quiet test',
      tags: ['quiet', '静默', 'CI', '日志']
    },
    {
      cmd: 'gradle tasks',
      title: '列出可用任务',
      cat: '任务',
      desc: '按任务组展示当前项目可执行的任务及描述，是探索项目能力的第一步。',
      usage: 'gradle tasks',
      example: 'gradle tasks\ngradle tasks --group build\ngradle tasks --all',
      tags: ['tasks', '任务', '列表', '任务组']
    },
    {
      cmd: 'gradle tasks --all',
      title: '列出全部任务',
      cat: '任务',
      desc: '显示所有任务，包括未分组任务和依赖任务，便于查找隐藏的辅助任务。',
      usage: 'gradle tasks --all',
      example: 'gradle tasks --all\ngradle tasks --all | grep -i publish',
      tags: ['tasks', 'all', '全部任务', '依赖任务']
    },
    {
      cmd: 'gradle help --task',
      title: '查看任务详情',
      cat: '任务',
      desc: '显示指定任务的类型、分组、描述和可用选项，确认任务参数时很有用。',
      usage: 'gradle help --task <taskName>',
      example: 'gradle help --task test\ngradle help --task dependencies\ngradle help --task publish',
      tags: ['help', 'task', '任务详情', '选项']
    },
    {
      cmd: 'gradle properties',
      title: '查看项目属性',
      cat: '任务',
      desc: '列出项目、系统和 Gradle 自身属性，用于确认版本、路径和自定义属性是否生效。',
      usage: 'gradle properties',
      example: 'gradle properties\ngradle properties | grep version\ngradle -q properties --property version',
      tags: ['properties', '属性', 'version', '配置']
    },
    {
      cmd: 'gradle run',
      title: '运行应用',
      cat: '任务',
      desc: 'application 插件提供的任务，编译并启动主类。可用 --args 传入程序参数。',
      usage: 'gradle run [--args="..."]',
      example: 'gradle run\ngradle run --args="--env=dev"\ngradle -q run',
      tags: ['run', '运行', 'application', 'main']
    },
    {
      cmd: 'gradle -x test',
      title: '排除任务',
      cat: '任务',
      desc: '用 -x 排除指定任务及其依赖链，例如构建时跳过测试。可重复使用排除多个任务。',
      usage: 'gradle <task> -x <excludedTask>',
      example: 'gradle build -x test\ngradle build -x test -x checkstyleMain\ngradle assemble -x lint',
      tags: ['-x', 'exclude', '排除', '跳过测试']
    },
    {
      cmd: 'gradle dependencies',
      title: '查看依赖树',
      cat: '依赖管理',
      desc: '打印各配置下的依赖树，显示直接与传递依赖及版本冲突的解析结果。',
      usage: 'gradle dependencies [--configuration <name>]',
      example: 'gradle dependencies\ngradle dependencies --configuration runtimeClasspath\ngradle :app:dependencies --configuration testRuntimeClasspath',
      tags: ['dependencies', '依赖树', '传递依赖', '冲突']
    },
    {
      cmd: 'gradle dependencies --configuration',
      title: '查看指定配置依赖',
      cat: '依赖管理',
      desc: '只展开某个配置的依赖，避免输出过长。常见配置有 implementation、runtimeClasspath、compileClasspath。',
      usage: 'gradle dependencies --configuration <name>',
      example: 'gradle dependencies --configuration compileClasspath\ngradle dependencies --configuration runtimeClasspath\ngradle dependencies -q --configuration implementation',
      tags: ['configuration', 'compileClasspath', 'runtimeClasspath', '依赖']
    },
    {
      cmd: 'gradle dependencyInsight',
      title: '追踪单个依赖来源',
      cat: '依赖管理',
      desc: '解释某个依赖为何被引入、最终解析到哪个版本，是排查版本冲突的利器。',
      usage: 'gradle dependencyInsight --dependency <name> --configuration <name>',
      example: 'gradle dependencyInsight --dependency guava --configuration runtimeClasspath\ngradle dependencyInsight --dependency log4j --configuration compileClasspath',
      tags: ['dependencyInsight', '冲突', '版本', '来源']
    },
    {
      cmd: 'gradle dependencyUpdates',
      title: '检查依赖更新',
      cat: '依赖管理',
      desc: '由 ben-manes versions 插件提供，列出可升级的依赖版本。需先在构建脚本中应用该插件。',
      usage: 'gradle dependencyUpdates [-Drevision=release]',
      example: 'gradle dependencyUpdates\ngradle dependencyUpdates -Drevision=release\ngradle dependencyUpdates -DoutputFormatter=json',
      tags: ['dependencyUpdates', '升级', '版本', '插件']
    },
    {
      cmd: 'gradle buildEnvironment',
      title: '查看构建脚本依赖',
      cat: '依赖管理',
      desc: '展示 buildscript 和插件 classpath 的依赖树，排查插件版本冲突时使用。',
      usage: 'gradle buildEnvironment',
      example: 'gradle buildEnvironment\ngradle buildEnvironment --configuration classpath',
      tags: ['buildEnvironment', 'buildscript', '插件', 'classpath']
    },
    {
      cmd: 'gradle outgoingVariants',
      title: '查看对外暴露的变体',
      cat: '依赖管理',
      desc: '列出本模块对外发布的变体及其属性，排查跨模块或跨项目依赖解析问题时很有用。',
      usage: 'gradle outgoingVariants',
      example: 'gradle outgoingVariants\ngradle outgoingVariants --variant releaseRuntimeElements',
      tags: ['outgoingVariants', '变体', 'variant', '发布']
    },
    {
      cmd: 'gradle projects',
      title: '列出子项目',
      cat: '多项目',
      desc: '显示根项目与所有子项目结构，确认 settings.gradle 中的 include 是否正确。',
      usage: 'gradle projects',
      example: 'gradle projects\ngradle -q projects',
      tags: ['projects', '多模块', '子项目', 'settings']
    },
    {
      cmd: 'gradle :sub:build',
      title: '构建指定子项目',
      cat: '多项目',
      desc: '用冒号路径定位子项目，只执行该模块的任务，避免全量构建。',
      usage: 'gradle :<subproject>:<task>',
      example: 'gradle :app:build\ngradle :core:test\ngradle :app:assembleDebug :core:assemble',
      tags: ['子项目', '多模块', '冒号', '路径']
    },
    {
      cmd: 'gradle -p',
      title: '指定项目目录',
      cat: '多项目',
      desc: '在指定目录下查找构建脚本并执行，无需先 cd 进入项目。适合脚本调用。',
      usage: 'gradle -p <dir> <task>',
      example: 'gradle -p ./backend build\ngradle --project-dir ./android assembleDebug',
      tags: ['-p', 'project-dir', '目录', '脚本']
    },
    {
      cmd: 'gradle :app:dependencies',
      title: '查看子项目依赖',
      cat: '多项目',
      desc: '对单个子项目执行依赖分析，快速定位某个模块的依赖问题。',
      usage: 'gradle :<subproject>:dependencies',
      example: 'gradle :app:dependencies\ngradle :core:dependencies --configuration runtimeClasspath',
      tags: ['子项目', 'dependencies', '模块', '依赖']
    },
    {
      cmd: 'gradle --include-build',
      title: '组合构建',
      cat: '多项目',
      desc: '把另一个独立构建作为组合构建引入，用本地源码替换已发布依赖，便于联调。',
      usage: 'gradle --include-build <dir> <task>',
      example: 'gradle --include-build ../shared build\ngradle --include-build ../lib test',
      tags: ['include-build', '组合构建', '本地依赖', '联调']
    },
    {
      cmd: 'gradle test',
      title: '运行单元测试',
      cat: '测试',
      desc: '执行 test 源集下的测试并生成报告，默认在 build/reports/tests 下输出 HTML。',
      usage: 'gradle test',
      example: 'gradle test\ngradle test --info\ngradle test --tests "com.example.*Test"',
      tags: ['test', '测试', '单元测试', '报告']
    },
    {
      cmd: 'gradle check',
      title: '运行全部检查',
      cat: '测试',
      desc: '执行测试以及静态检查任务（如 lint、checkstyle、spotbugs），是 build 的一部分。',
      usage: 'gradle check',
      example: 'gradle check\ngradle check -x test\ngradle :app:check',
      tags: ['check', '检查', 'lint', '静态分析']
    },
    {
      cmd: 'gradle test --tests',
      title: '按名称筛选测试',
      cat: '测试',
      desc: '只运行匹配的测试类或方法，支持通配符，调试单个用例时非常高效。',
      usage: 'gradle test --tests <pattern>',
      example: 'gradle test --tests "com.example.UserServiceTest"\ngradle test --tests "*UserService*"\ngradle test --tests "*.UserServiceTest.shouldLogin"',
      tags: ['--tests', '筛选', '单个测试', '调试']
    },
    {
      cmd: 'gradle test --rerun-tasks',
      title: '强制重跑测试',
      cat: '测试',
      desc: '忽略增量与缓存，强制重新执行测试任务，排除 UP-TO-DATE 导致的漏跑。',
      usage: 'gradle test --rerun-tasks',
      example: 'gradle test --rerun-tasks\ngradle cleanTest test',
      tags: ['rerun-tasks', '重跑', '缓存', 'UP-TO-DATE']
    },
    {
      cmd: 'gradle test --continue',
      title: '失败后继续执行',
      cat: '测试',
      desc: '某个任务失败后仍继续执行其余任务，一次性看到全部失败项，适合多模块 CI。',
      usage: 'gradle <task> --continue',
      example: 'gradle test --continue\ngradle build --continue',
      tags: ['continue', '继续', '多模块', 'CI']
    },
    {
      cmd: 'gradle publish',
      title: '发布构件',
      cat: '发布',
      desc: 'maven-publish 插件的总入口，把所有配置好的 publication 发布到目标仓库。',
      usage: 'gradle publish',
      example: 'gradle publish\ngradle publish --dry-run\ngradle publishAllPublicationsToMyRepoRepository',
      tags: ['publish', '发布', 'maven-publish', '仓库']
    },
    {
      cmd: 'gradle publishToMavenLocal',
      title: '发布到本地仓库',
      cat: '发布',
      desc: '把构件安装到 ~/.m2/repository，供本机其他项目以普通依赖方式引用。',
      usage: 'gradle publishToMavenLocal',
      example: 'gradle publishToMavenLocal\ngradle publishToMavenLocal -Pversion=1.0.0-SNAPSHOT',
      tags: ['publishToMavenLocal', '本地仓库', 'm2', '联调']
    },
    {
      cmd: 'gradle jar',
      title: '生成 jar 包',
      cat: '发布',
      desc: '打包主源集为 jar，输出在 build/libs。可配合 manifest 配置主类。',
      usage: 'gradle jar',
      example: 'gradle jar\nls build/libs\ngradle shadowJar',
      tags: ['jar', '打包', 'libs', 'manifest']
    },
    {
      cmd: 'gradle uploadArchives',
      title: '旧版上传构件',
      cat: '发布',
      desc: '旧 maven 插件的上传任务，已废弃。新项目应迁移到 maven-publish 的 publish 任务。',
      usage: 'gradle uploadArchives',
      example: 'gradle uploadArchives\n\n# 新写法\ngradle publish',
      tags: ['uploadArchives', '废弃', 'maven', '迁移']
    },
    {
      cmd: 'gradle wrapper',
      title: '生成 Wrapper',
      cat: 'Wrapper',
      desc: '生成 gradlew、gradlew.bat 和 gradle-wrapper.properties，把构建锁定到指定 Gradle 版本。',
      usage: 'gradle wrapper [--gradle-version <ver>]',
      example: 'gradle wrapper\ngradle wrapper --gradle-version 8.7\ngradle wrapper --gradle-version 8.7 --distribution-type all',
      tags: ['wrapper', 'gradlew', '版本锁定', '生成']
    },
    {
      cmd: './gradlew build',
      title: '使用 Wrapper 构建',
      cat: 'Wrapper',
      desc: '通过项目自带的 Wrapper 执行构建，保证团队成员和 CI 使用同一 Gradle 版本。',
      usage: './gradlew <task>',
      example: './gradlew build\n./gradlew clean test\n./gradlew :app:assembleDebug',
      tags: ['gradlew', 'wrapper', '构建', '版本一致']
    },
    {
      cmd: 'gradle wrapper --gradle-version',
      title: '升级 Gradle 版本',
      cat: 'Wrapper',
      desc: '修改 Wrapper 指向的发行版版本，提交更新后的 properties 文件即可全团队生效。',
      usage: 'gradle wrapper --gradle-version <version>',
      example: 'gradle wrapper --gradle-version 8.10.2\ngradle wrapper --gradle-version 7.6.4 --distribution-type bin',
      tags: ['wrapper', '升级', '版本', 'distributionUrl']
    },
    {
      cmd: 'gradle wrapper --distribution-type all',
      title: '下载完整发行版',
      cat: 'Wrapper',
      desc: 'distribution-type 设为 all 会同时下载源码和文档，便于离线查看源码；bin 体积更小。',
      usage: 'gradle wrapper --distribution-type <bin|all>',
      example: 'gradle wrapper --distribution-type all\ngradle wrapper --distribution-type bin',
      tags: ['distribution-type', 'all', 'bin', '离线']
    },
    {
      cmd: './gradlew --version',
      title: '查看 Wrapper 版本',
      cat: 'Wrapper',
      desc: '输出当前 Wrapper 使用的 Gradle、JVM 和系统信息，确认版本是否与预期一致。',
      usage: './gradlew --version',
      example: './gradlew --version\n./gradlew -v',
      tags: ['version', '版本', 'JVM', 'wrapper']
    },
    {
      cmd: 'gradle --stacktrace',
      title: '输出完整堆栈',
      cat: '配置调试',
      desc: '构建失败时打印完整异常堆栈，定位插件或脚本错误的第一手信息。',
      usage: 'gradle <task> --stacktrace',
      example: 'gradle build --stacktrace\ngradle build --full-stacktrace',
      tags: ['stacktrace', '堆栈', '报错', '异常']
    },
    {
      cmd: 'gradle --info',
      title: '详细日志',
      cat: '配置调试',
      desc: '输出任务执行、依赖解析等详细信息，比默认日志多但比 debug 轻量。',
      usage: 'gradle <task> --info',
      example: 'gradle build --info\ngradle test --info | tee build.log',
      tags: ['info', '日志', '详细', '排查']
    },
    {
      cmd: 'gradle --debug',
      title: '调试日志',
      cat: '配置调试',
      desc: '输出最详细的调试日志，包含类加载与配置过程，日志量很大，建议重定向到文件。',
      usage: 'gradle <task> --debug',
      example: 'gradle build --debug > debug.log 2>&1\ngradle build -d',
      tags: ['debug', '调试', '日志', '类加载']
    },
    {
      cmd: 'gradle -P',
      title: '传入项目属性',
      cat: '配置调试',
      desc: '以 -Pkey=value 注入项目属性，构建脚本中通过 project.property 或直接引用读取。',
      usage: 'gradle <task> -P<key>=<value>',
      example: 'gradle build -Pversion=1.2.0\ngradle build -Penv=prod -PskipTests=true',
      tags: ['-P', '属性', '参数', 'project property']
    },
    {
      cmd: 'gradle -D',
      title: '传入系统属性',
      cat: '配置调试',
      desc: '设置 JVM 系统属性，测试和插件常通过 System.getProperty 读取，也可用于配置代理。',
      usage: 'gradle <task> -D<key>=<value>',
      example: 'gradle test -Dspring.profiles.active=test\ngradle build -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=7890',
      tags: ['-D', '系统属性', 'JVM', '代理']
    },
    {
      cmd: 'gradle --console=plain',
      title: '纯文本输出',
      cat: '配置调试',
      desc: '关闭彩色与动态进度输出，日志更适合重定向、CI 和复制粘贴。',
      usage: 'gradle <task> --console=plain',
      example: 'gradle build --console=plain\ngradle build --console=rich',
      tags: ['console', 'plain', 'CI', '日志']
    },
    {
      cmd: 'gradle --warning-mode all',
      title: '显示全部警告',
      cat: '配置调试',
      desc: '展示所有弃用与兼容性警告，为升级 Gradle 大版本提前发现问题。',
      usage: 'gradle <task> --warning-mode all',
      example: 'gradle build --warning-mode all\ngradle help --warning-mode all',
      tags: ['warning-mode', '警告', '弃用', '升级']
    },
    {
      cmd: 'gradle --offline',
      title: '离线构建',
      cat: '配置调试',
      desc: '禁止访问网络，只使用本地缓存。缓存缺失时会直接失败，适合无网环境验证。',
      usage: 'gradle <task> --offline',
      example: 'gradle build --offline\ngradle test --offline',
      tags: ['offline', '离线', '缓存', '无网']
    },
    {
      cmd: 'gradle --parallel',
      title: '并行构建',
      cat: '性能优化',
      desc: '让不同子项目中的任务并行执行，显著缩短多模块构建时间。可在 gradle.properties 中默认开启。',
      usage: 'gradle <task> --parallel',
      example: 'gradle build --parallel\ngradle build --parallel --max-workers=4\n\n# gradle.properties\n# org.gradle.parallel=true',
      tags: ['parallel', '并行', '多模块', '加速']
    },
    {
      cmd: 'gradle --build-cache',
      title: '启用构建缓存',
      cat: '性能优化',
      desc: '复用之前构建的任务输出，跨分支和 CI 也能命中缓存，减少重复编译。',
      usage: 'gradle <task> --build-cache',
      example: 'gradle build --build-cache\n\n# gradle.properties\n# org.gradle.caching=true',
      tags: ['build-cache', '缓存', '加速', 'CI']
    },
    {
      cmd: 'gradle --configuration-cache',
      title: '启用配置缓存',
      cat: '性能优化',
      desc: '缓存配置阶段结果，第二次执行可跳过整个配置过程，大幅缩短启动时间。',
      usage: 'gradle <task> --configuration-cache',
      example: 'gradle build --configuration-cache\ngradle build --configuration-cache-problems=warn\n\n# gradle.properties\n# org.gradle.configuration-cache=true',
      tags: ['configuration-cache', '配置缓存', '启动速度', 'Gradle8']
    },
    {
      cmd: 'gradle --scan',
      title: '生成构建扫描',
      cat: '性能优化',
      desc: '上传构建数据到 scans.gradle.com 并生成可视化报告，分析耗时与失败原因。需同意服务条款。',
      usage: 'gradle <task> --scan',
      example: 'gradle build --scan\ngradle build --scan --no-scan',
      tags: ['scan', '构建扫描', '性能', '报告']
    },
    {
      cmd: 'gradle --max-workers',
      title: '限制并行度',
      cat: '性能优化',
      desc: '控制同时执行的任务或工作线程数，内存紧张或 CI 容器有 CPU 限额时很有用。',
      usage: 'gradle <task> --max-workers=<n>',
      example: 'gradle build --max-workers=2\ngradle build --parallel --max-workers=4',
      tags: ['max-workers', '线程', '内存', 'CI']
    },
    {
      cmd: 'gradle --profile',
      title: '生成性能报告',
      cat: '性能优化',
      desc: '记录各阶段耗时并输出 HTML/CSV 报告到 build/reports/profile，定位慢任务。',
      usage: 'gradle <task> --profile',
      example: 'gradle build --profile\nls build/reports/profile',
      tags: ['profile', '性能', '耗时', '报告']
    },
    {
      cmd: 'gradle --no-daemon',
      title: '禁用守护进程',
      cat: '性能优化',
      desc: '本次构建不启动或复用后台守护进程，便于排查内存泄漏或环境不一致问题。',
      usage: 'gradle <task> --no-daemon',
      example: 'gradle build --no-daemon\ngradle --stop',
      tags: ['no-daemon', '守护进程', '内存', '排查']
    },
    {
      cmd: 'gradle --refresh-dependencies',
      title: '强制刷新依赖',
      cat: '常见问题',
      desc: '忽略本地缓存的依赖元数据，重新向仓库校验并下载，解决缓存损坏或版本不更新。',
      usage: 'gradle <task> --refresh-dependencies',
      example: 'gradle build --refresh-dependencies\ngradle dependencies --refresh-dependencies',
      tags: ['refresh-dependencies', '缓存', '依赖', '更新']
    },
    {
      cmd: 'gradle --stop',
      title: '停止守护进程',
      cat: '常见问题',
      desc: '停止所有 Gradle 守护进程，释放内存或让新的 JVM 参数生效。',
      usage: 'gradle --stop',
      example: 'gradle --stop\n./gradlew --stop\ngradle --status',
      tags: ['--stop', 'daemon', '内存', '重启']
    },
    {
      cmd: 'gradle clean build --no-build-cache',
      title: '彻底重建',
      cat: '常见问题',
      desc: '清理产物并禁用缓存重新构建，用于排除增量编译或缓存导致的诡异问题。',
      usage: 'gradle clean build --no-build-cache',
      example: 'gradle clean build --no-build-cache\ngradle clean build --no-build-cache --no-daemon',
      tags: ['clean', 'no-build-cache', '重建', '排错']
    },
    {
      cmd: 'configurations.all { resolutionStrategy }',
      title: '强制统一依赖版本',
      cat: '常见问题',
      desc: '在构建脚本中用 resolutionStrategy 强制指定版本或让冲突直接失败，解决传递依赖版本不一致。',
      usage: 'configurations.all { resolutionStrategy { ... } }',
      example: 'configurations.all {\n  resolutionStrategy {\n    force "com.google.guava:guava:33.2.1-jre"\n    failOnVersionConflict()\n  }\n}',
      tags: ['resolutionStrategy', 'force', '版本冲突', '依赖']
    },
    {
      cmd: 'gradle --write-verification-metadata',
      title: '生成依赖校验元数据',
      cat: '常见问题',
      desc: '为依赖生成 SHA-256 校验清单，配合依赖验证防止供应链篡改。',
      usage: 'gradle --write-verification-metadata sha256 <task>',
      example: 'gradle --write-verification-metadata sha256 build\ngradle --write-verification-metadata sha256 help',
      tags: ['verification-metadata', 'sha256', '安全', '供应链']
    },
    {
      cmd: 'gradle --version',
      title: '查看 Gradle 版本',
      cat: '配置调试',
      desc: '输出 Gradle、Kotlin、Groovy、JVM 和操作系统信息；与 ./gradlew --version 的区别是它使用本机安装的 Gradle。',
      usage: 'gradle --version',
      example: 'gradle --version\ngradle -v\n\n# 对比 Wrapper 使用的版本\n./gradlew --version',
      tags: ['version', '版本', 'JVM', 'gradle']
    },
    {
      cmd: 'gradle --continuous',
      title: '持续构建',
      cat: '基础构建',
      desc: '监听输入文件变化，改动后自动重新执行任务，适合开发期快速反馈；等价于 -t，Ctrl+C 退出。',
      usage: 'gradle <task> --continuous',
      example: 'gradle compileJava --continuous\ngradle test -t\n\n# 只关注某个模块\ngradle :app:classes --continuous',
      tags: ['continuous', '-t', '持续构建', '热重载']
    },
    {
      cmd: 'gradle javadoc',
      title: '生成 Javadoc',
      cat: '发布',
      desc: '根据源码注释生成 HTML API 文档，输出在 build/docs/javadoc；可用 -x 跳过失败检查。',
      usage: 'gradle javadoc',
      example: 'gradle javadoc\ngradle :lib:javadoc\n\n# 打开生成的文档\nstart build/docs/javadoc/index.html',
      tags: ['javadoc', '文档', 'api', 'html']
    },
    {
      cmd: 'gradle sourcesJar',
      title: '打包源码 jar',
      cat: '发布',
      desc: 'Java 插件自带的 sourcesJar 任务，产出 -sources.jar，发布到仓库时便于使用者查看源码。',
      usage: 'gradle sourcesJar',
      example: 'gradle sourcesJar\nls build/libs/*-sources.jar\n\n# 与编译产物一起发布\ngradle build sourcesJar publish',
      tags: ['sourcesJar', '源码', 'jar', '发布']
    },
    {
      cmd: 'gradle installDist',
      title: '安装到本地目录',
      cat: '发布',
      desc: 'application 插件任务，把可执行脚本和依赖库展开到 build/install/<name>，无需打包即可试运行。',
      usage: 'gradle installDist',
      example: 'gradle installDist\nls build/install/myapp/bin\n\n# 直接启动生成的脚本\n./build/install/myapp/bin/myapp',
      tags: ['installDist', 'application', '分发包', '启动脚本']
    },
    {
      cmd: 'gradle distZip',
      title: '生成 zip 分发包',
      cat: '发布',
      desc: 'application 插件任务，把启动脚本、依赖和资源打成 build/distributions/*.zip，方便分发。',
      usage: 'gradle distZip',
      example: 'gradle distZip\nls build/distributions\n\n# 解压后即可运行\nunzip build/distributions/myapp.zip -d /tmp/demo',
      tags: ['distZip', 'zip', '分发包', 'application']
    },
    {
      cmd: 'gradle assembleDist',
      title: '生成所有分发包',
      cat: '发布',
      desc: '同时执行 distZip 和 distTar，输出 zip 与 tar 两种格式的完整分发包。',
      usage: 'gradle assembleDist',
      example: 'gradle assembleDist\nls build/distributions\n\n# 只生成 tar\ngradle distTar',
      tags: ['assembleDist', 'distZip', 'distTar', '分发包']
    },
    {
      cmd: 'gradle --dry-run',
      title: '通用试运行',
      cat: '基础构建',
      desc: '任意任务都可加 --dry-run（简写 -m），只输出将执行的任务顺序而不真正运行，用于确认任务图。',
      usage: 'gradle <task> --dry-run',
      example: 'gradle --dry-run build\ngradle clean --dry-run\n\n# -m 为简写\ngradle publish -m',
      tags: ['dry-run', '-m', '试运行', '任务图']
    }
  ];

  window.GradleData = { CATS: CATS, COMMANDS: COMMANDS };
})();
