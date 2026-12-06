/* maven.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 maven.js 之前载入，挂到 window.MavenData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '项目创建', '生命周期', '常用插件', '依赖分析', '多模块',
    '版本发布', '配置调试', '常见问题', '构建部署', '排错'
  ];

  var COMMANDS = [
    {
      cmd: 'mvn archetype:generate',
      title: '从模板创建项目',
      cat: '项目创建',
      desc: '使用 Maven Archetype 生成项目骨架。交互式选择模板；也可用 -D 参数非交互创建。',
      usage: 'mvn archetype:generate -DgroupId=... -DartifactId=...',
      example: 'mvn archetype:generate\n\nmvn archetype:generate \\\n  -DgroupId=com.example \\\n  -DartifactId=demo \\\n  -Dversion=1.0.0-SNAPSHOT \\\n  -Dpackage=com.example.demo \\\n  -DarchetypeArtifactId=maven-archetype-quickstart \\\n  -DinteractiveMode=false',
      tags: ['archetype', '脚手架', '创建', '项目']
    },
    {
      cmd: 'mvn clean',
      title: '清理构建产物',
      cat: '生命周期',
      desc: '删除 target 目录，清理上次构建输出。常与其他阶段组合，如 clean package。',
      usage: 'mvn clean',
      example: 'mvn clean\nmvn clean package\nmvn clean install -DskipTests',
      tags: ['clean', '清理', 'target', '生命周期']
    },
    {
      cmd: 'mvn validate',
      title: '校验项目',
      cat: '生命周期',
      desc: '生命周期第一阶段，校验项目配置和依赖是否完整。通常不单独使用。',
      usage: 'mvn validate',
      example: 'mvn validate\nmvn validate -q',
      tags: ['validate', '校验', '生命周期']
    },
    {
      cmd: 'mvn compile',
      title: '编译主代码',
      cat: '生命周期',
      desc: '编译 src/main/java 到 target/classes。只编译，不运行测试、不打包。',
      usage: 'mvn compile',
      example: 'mvn compile\nmvn compile -DskipTests\nmvn compile -X',
      tags: ['compile', '编译', '主代码', '生命周期']
    },
    {
      cmd: 'mvn test',
      title: '运行单元测试',
      cat: '生命周期',
      desc: '编译并运行 src/test 下的单元测试（Surefire）。失败时默认终止构建。',
      usage: 'mvn test',
      example: 'mvn test\nmvn test -Dtest=UserServiceTest\nmvn test -DfailIfNoTests=false\nmvn test -DskipTests',
      tags: ['test', '测试', 'surefire', '生命周期']
    },
    {
      cmd: 'mvn package',
      title: '打包',
      cat: '生命周期',
      desc: '编译、测试并打包为 jar/war（取决于 packaging）。输出在 target 目录。',
      usage: 'mvn package',
      example: 'mvn package\nmvn package -DskipTests\nmvn clean package\nmvn package -Pprod',
      tags: ['package', '打包', 'jar', 'war']
    },
    {
      cmd: 'mvn verify',
      title: '验证构建',
      cat: '生命周期',
      desc: '执行集成测试和构建后检查，确保包可用。比 package 更严格。',
      usage: 'mvn verify',
      example: 'mvn verify\nmvn clean verify\nmvn verify -DskipITs',
      tags: ['verify', '集成测试', '验证', '生命周期']
    },
    {
      cmd: 'mvn install',
      title: '安装到本地仓库',
      cat: '生命周期',
      desc: '打包并安装到 ~/.m2/repository，供本机其他项目依赖。不部署到远程仓库。',
      usage: 'mvn install',
      example: 'mvn install\nmvn clean install\nmvn install -DskipTests\nmvn install -pl module-a -am',
      tags: ['install', '本地仓库', 'm2', '生命周期']
    },
    {
      cmd: 'mvn deploy',
      title: '部署到远程仓库',
      cat: '生命周期',
      desc: '把构建产物发布到 distributionManagement 配置的远程仓库，通常用于发布版本。',
      usage: 'mvn deploy',
      example: 'mvn deploy\nmvn clean deploy -P release\nmvn deploy -DskipTests',
      tags: ['deploy', '远程仓库', '发布', '生命周期']
    },
    {
      cmd: 'mvn -DskipTests',
      title: '跳过测试执行',
      cat: '常见问题',
      desc: '-DskipTests 跳过测试运行但仍编译测试代码；-Dmaven.test.skip=true 连测试编译也跳过。',
      usage: 'mvn package -DskipTests',
      example: 'mvn package -DskipTests\nmvn clean install -Dmaven.test.skip=true\nmvn test -DskipTests=false',
      tags: ['skipTests', '跳过测试', '构建', '加速']
    },
    {
      cmd: 'mvn dependency:tree',
      title: '查看依赖树',
      cat: '依赖分析',
      desc: '展示依赖层级与版本冲突。-Dincludes/-Dexcludes 过滤；-Dverbose 显示冲突详情。',
      usage: 'mvn dependency:tree [-Dincludes=group:artifact]',
      example: 'mvn dependency:tree\nmvn dependency:tree -Dincludes=org.slf4j\nmvn dependency:tree -Dverbose\nmvn dependency:tree -DoutputFile=deps.txt',
      tags: ['dependency', 'tree', '依赖树', '冲突']
    },
    {
      cmd: 'mvn dependency:analyze',
      title: '分析依赖使用情况',
      cat: '依赖分析',
      desc: '找出未声明但使用的依赖、声明但未使用的依赖，帮助精简 pom。',
      usage: 'mvn dependency:analyze',
      example: 'mvn dependency:analyze\nmvn dependency:analyze-only\nmvn dependency:analyze -DignoreNonCompile=true',
      tags: ['dependency', 'analyze', '未使用', '精简']
    },
    {
      cmd: 'mvn dependency:list',
      title: '列出依赖',
      cat: '依赖分析',
      desc: '列出项目解析后的依赖坐标。可配合 outputFile 保存。',
      usage: 'mvn dependency:list',
      example: 'mvn dependency:list\nmvn dependency:list -DoutputFile=deps.txt\nmvn dependency:list -DincludeScope=runtime',
      tags: ['dependency', 'list', '依赖', '坐标']
    },
    {
      cmd: 'mvn dependency:get',
      title: '下载指定依赖',
      cat: '依赖分析',
      desc: '从远程仓库下载单个依赖到本地仓库，不修改项目 pom。',
      usage: 'mvn dependency:get -Dartifact=group:artifact:version',
      example: 'mvn dependency:get -Dartifact=org.springframework:spring-core:6.1.0\nmvn dependency:get -Dartifact=com.mysql:mysql-connector-j:8.3.0 -Dtransitive=false',
      tags: ['dependency', 'get', '下载', '本地仓库']
    },
    {
      cmd: 'mvn dependency:copy-dependencies',
      title: '复制依赖到目录',
      cat: '依赖分析',
      desc: '把依赖 jar 复制到 target/dependency，便于独立运行或制作镜像。',
      usage: 'mvn dependency:copy-dependencies',
      example: 'mvn dependency:copy-dependencies\nmvn dependency:copy-dependencies -DoutputDirectory=lib\nmvn dependency:copy-dependencies -DincludeScope=runtime',
      tags: ['dependency', 'copy', 'jar', '运行时']
    },
    {
      cmd: 'mvn versions:display-dependency-updates',
      title: '检查依赖更新',
      cat: '依赖分析',
      desc: '列出有新版本的依赖和插件，不会自动修改 pom。',
      usage: 'mvn versions:display-dependency-updates',
      example: 'mvn versions:display-dependency-updates\nmvn versions:display-plugin-updates\nmvn versions:display-property-updates',
      tags: ['versions', '更新', '依赖', '插件']
    },
    {
      cmd: 'mvn versions:set',
      title: '批量修改版本号',
      cat: '版本发布',
      desc: '修改项目及子模块版本。确认后用 versions:commit 提交，versions:revert 回滚。',
      usage: 'mvn versions:set -DnewVersion=x.y.z',
      example: 'mvn versions:set -DnewVersion=1.2.0\nmvn versions:commit\nmvn versions:revert\nmvn versions:set -DnewVersion=1.3.0-SNAPSHOT -DgenerateBackupPoms=false',
      tags: ['versions', 'set', '版本', '多模块']
    },
    {
      cmd: 'mvn help:effective-pom',
      title: '查看生效的 POM',
      cat: '配置调试',
      desc: '合并父 POM、profile、默认值后的最终配置，排查继承和属性问题非常有用。',
      usage: 'mvn help:effective-pom',
      example: 'mvn help:effective-pom\nmvn help:effective-pom -Doutput=effective.xml\nmvn help:effective-settings',
      tags: ['help', 'effective-pom', '继承', '排查']
    },
    {
      cmd: 'mvn help:describe',
      title: '查看插件帮助',
      cat: '配置调试',
      desc: '列出插件目标、参数和用法。-Ddetail=true 显示详细参数。',
      usage: 'mvn help:describe -Dplugin=...',
      example: 'mvn help:describe -Dplugin=org.apache.maven.plugins:maven-surefire-plugin\nmvn help:describe -Dplugin=compiler -Dgoal=compile -Ddetail=true',
      tags: ['help', 'describe', '插件', '参数']
    },
    {
      cmd: 'mvn help:evaluate',
      title: '计算表达式值',
      cat: '配置调试',
      desc: '在 Maven 上下文中计算属性或表达式，确认变量最终值。',
      usage: 'mvn help:evaluate -Dexpression=...',
      example: 'mvn help:evaluate -Dexpression=project.version -q -DforceStdout\nmvn help:evaluate -Dexpression=settings.localRepository -q -DforceStdout',
      tags: ['help', 'evaluate', '属性', '表达式']
    },
    {
      cmd: 'mvn -pl / -am / -amd',
      title: '多模块按需构建',
      cat: '多模块',
      desc: '-pl 指定模块；-am 同时构建依赖模块；-amd 同时构建依赖它的模块。多个模块用逗号分隔。',
      usage: 'mvn -pl module-a -am package',
      example: 'mvn -pl user-service -am package\nmvn -pl user-service,order-service -am install\nmvn -pl user-service -amd test\nmvn -pl !docs package',
      tags: ['多模块', 'pl', 'am', 'reactor']
    },
    {
      cmd: 'mvn -T',
      title: '并行构建',
      cat: '多模块',
      desc: '多线程构建，加快多模块项目。参数为线程数或 1C（每核一个线程）。',
      usage: 'mvn -T 4 clean install',
      example: 'mvn -T 4 clean install\nmvn -T 1C clean package\nmvn -T 2 -pl module-a,module-b -am install',
      tags: ['并行', '多线程', '构建', '加速']
    },
    {
      cmd: 'mvn -o',
      title: '离线构建',
      cat: '配置调试',
      desc: '只使用本地仓库，不访问远程。依赖齐全时可加速并避免网络问题。',
      usage: 'mvn -o package',
      example: 'mvn -o package\nmvn -o clean install\nmvn -o dependency:tree',
      tags: ['离线', 'offline', '本地仓库', '构建']
    },
    {
      cmd: 'mvn -U',
      title: '强制更新快照',
      cat: '配置调试',
      desc: '强制检查远程仓库的 SNAPSHOT 更新，避免使用过期的本地快照。',
      usage: 'mvn -U package',
      example: 'mvn -U clean install\nmvn -U dependency:resolve\nmvn -U -o package',
      tags: ['快照', 'snapshot', '更新', '依赖']
    },
    {
      cmd: 'mvn -X / -e',
      title: '调试构建',
      cat: '配置调试',
      desc: '-X 输出 debug 级日志（非常详细）；-e 显示完整异常堆栈；-q 只输出错误。',
      usage: 'mvn -X package',
      example: 'mvn -X package\nmvn -e clean install\nmvn -q test\nmvn -X -Dmaven.compiler.verbose=true compile',
      tags: ['debug', '异常', '日志', '排查']
    },
    {
      cmd: 'mvn -P',
      title: '激活 Profile',
      cat: '配置调试',
      desc: '激活 pom 中定义的 profile，切换环境配置、依赖或插件。多个 profile 用逗号分隔。',
      usage: 'mvn -Pprofile package',
      example: 'mvn -Pprod package\nmvn -Pdev,test compile\nmvn -P!prod package\nmvn help:active-profiles',
      tags: ['profile', '环境', '配置', '激活']
    },
    {
      cmd: 'mvn -s',
      title: '指定 settings.xml',
      cat: '配置调试',
      desc: '使用自定义 settings 文件，常用于 CI 或切换私有仓库认证。',
      usage: 'mvn -s /path/settings.xml package',
      example: 'mvn -s ./ci/settings.xml clean deploy\nmvn -s ~/.m2/settings-company.xml install\nmvn -gs global-settings.xml package',
      tags: ['settings', '配置', 'CI', '认证']
    },
    {
      cmd: 'mvn spring-boot:run',
      title: '运行 Spring Boot',
      cat: '常用插件',
      desc: '直接启动 Spring Boot 应用，适合本地开发。可传 profile、JVM 参数和程序参数。',
      usage: 'mvn spring-boot:run',
      example: 'mvn spring-boot:run\nmvn spring-boot:run -Dspring-boot.run.profiles=dev\nmvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx512m"\nmvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"',
      tags: ['spring-boot', '运行', '开发', 'profile']
    },
    {
      cmd: 'mvn exec:java',
      title: '运行 Java 主类',
      cat: '常用插件',
      desc: '使用 exec 插件运行指定 main class，适合脚本化调用或快速验证。',
      usage: 'mvn exec:java -Dexec.mainClass=...',
      example: 'mvn exec:java -Dexec.mainClass=com.example.Main\nmvn exec:java -Dexec.mainClass=com.example.Main -Dexec.args="a b"\nmvn exec:exec -Dexec.executable=java -Dexec.args="-cp %classpath com.example.Main"',
      tags: ['exec', 'main', '运行', '插件']
    },
    {
      cmd: 'mvn surefire:test',
      title: '单独运行单元测试',
      cat: '常用插件',
      desc: '直接调用 Surefire，可配合 -Dtest 指定类/方法，适合快速回归。',
      usage: 'mvn surefire:test -Dtest=...',
      example: 'mvn surefire:test -Dtest=UserServiceTest\nmvn surefire:test -Dtest=UserServiceTest#login\nmvn surefire:test -Dtest="*Test,!SlowTest"',
      tags: ['surefire', '单元测试', 'test', '插件']
    },
    {
      cmd: 'mvn failsafe:integration-test',
      title: '运行集成测试',
      cat: '常用插件',
      desc: 'Failsafe 运行 *IT 集成测试，失败不会立即中断，配合 verify 使用。',
      usage: 'mvn failsafe:integration-test failsafe:verify',
      example: 'mvn verify -DskipUnitTests\nmvn failsafe:integration-test failsafe:verify\nmvn failsafe:integration-test -Dit.test=OrderIT',
      tags: ['failsafe', '集成测试', 'IT', 'verify']
    },
    {
      cmd: 'mvn assembly:single',
      title: '打可执行胖包',
      cat: '常用插件',
      desc: 'Assembly 插件把依赖一起打进 zip/tar/jar，适合分发。需在 pom 中配置 descriptor。',
      usage: 'mvn assembly:single',
      example: 'mvn clean package assembly:single\nmvn assembly:single -DdescriptorId=jar-with-dependencies',
      tags: ['assembly', '胖包', '分发', '插件']
    },
    {
      cmd: 'mvn shade:shade',
      title: '重定位并合并依赖',
      cat: '常用插件',
      desc: 'Shade 插件生成包含依赖的 uber-jar，并可重定位包名避免冲突。常绑定到 package 阶段。',
      usage: 'mvn shade:shade',
      example: 'mvn clean package shade:shade\n\n# pom 中配置\n# <relocations><relocation><pattern>com.google</pattern>...</relocation></relocations>',
      tags: ['shade', 'uber-jar', '重定位', '插件']
    },
    {
      cmd: 'mvn javadoc:javadoc',
      title: '生成 Javadoc',
      cat: '常用插件',
      desc: '根据源码注释生成 HTML 文档，输出到 target/site/apidocs。',
      usage: 'mvn javadoc:javadoc',
      example: 'mvn javadoc:javadoc\nmvn javadoc:jar\nmvn javadoc:javadoc -Dshow=private',
      tags: ['javadoc', '文档', '注释', '插件']
    },
    {
      cmd: 'mvn source:jar',
      title: '生成源码包',
      cat: '常用插件',
      desc: '打包源码 jar，发布到仓库后 IDE 可自动下载查看源码。',
      usage: 'mvn source:jar',
      example: 'mvn source:jar\nmvn source:jar-no-fork\nmvn clean source:jar javadoc:jar package',
      tags: ['source', '源码', 'jar', '发布']
    },
    {
      cmd: 'mvn release:prepare',
      title: '准备发布',
      cat: '版本发布',
      desc: 'Release 插件：修改版本、提交、打 tag、准备下一开发版本。需配置 SCM。',
      usage: 'mvn release:prepare',
      example: 'mvn release:prepare\nmvn release:prepare -DreleaseVersion=1.2.0 -DdevelopmentVersion=1.3.0-SNAPSHOT\nmvn release:rollback',
      tags: ['release', '发布', 'tag', '版本']
    },
    {
      cmd: 'mvn release:perform',
      title: '执行发布',
      cat: '版本发布',
      desc: '检出 release tag 并执行 deploy，把产物发布到远程仓库。',
      usage: 'mvn release:perform',
      example: 'mvn release:perform\nmvn release:perform -Darguments="-DskipTests"\nmvn release:clean',
      tags: ['release', 'deploy', '发布', 'tag']
    },
    {
      cmd: 'mvn deploy:deploy-file',
      title: '手动部署单个文件',
      cat: '版本发布',
      desc: '把已有 jar 及其 pom 上传到远程仓库，适合发布第三方或历史产物。',
      usage: 'mvn deploy:deploy-file -Dfile=... -DgroupId=...',
      example: 'mvn deploy:deploy-file \\\n  -Dfile=lib.jar \\\n  -DgroupId=com.example \\\n  -DartifactId=lib \\\n  -Dversion=1.0.0 \\\n  -Dpackaging=jar \\\n  -DrepositoryId=releases \\\n  -Durl=https://repo.example.com/releases',
      tags: ['deploy', 'deploy-file', '上传', '仓库']
    },
    {
      cmd: 'mvn wrapper:wrapper',
      title: '生成 Maven Wrapper',
      cat: '配置调试',
      desc: '生成 mvnw/mvnw.cmd，固定 Maven 版本，团队成员无需预装指定版本。',
      usage: 'mvn wrapper:wrapper',
      example: 'mvn wrapper:wrapper\nmvn wrapper:wrapper -Dmaven=3.9.9\n./mvnw clean install\nmvnw.cmd clean package',
      tags: ['wrapper', 'mvnw', '版本', '团队']
    },
    {
      cmd: 'mvn enforcer:enforce',
      title: '强制规则检查',
      cat: '配置调试',
      desc: 'Enforcer 插件检查 Java/Maven 版本、依赖冲突、禁止依赖等，适合团队规范。',
      usage: 'mvn enforcer:enforce',
      example: 'mvn enforcer:enforce\nmvn validate\n\n# pom 中配置 requireJavaVersion、bannedDependencies 等规则',
      tags: ['enforcer', '规则', '版本', '依赖']
    },
    {
      cmd: 'mvn spotless:apply',
      title: '统一代码格式',
      cat: '常用插件',
      desc: 'Spotless 插件按配置格式化代码；check 用于 CI 校验，apply 直接修改文件。',
      usage: 'mvn spotless:apply',
      example: 'mvn spotless:apply\nmvn spotless:check\nmvn spotless:apply -DspotlessFiles=src/main/java/**/*.java',
      tags: ['spotless', '格式化', '代码风格', 'CI']
    },
    {
      cmd: 'mvn -Dmaven.repo.local',
      title: '指定本地仓库',
      cat: '配置调试',
      desc: '临时使用其他本地仓库目录，便于隔离依赖或 CI 缓存。',
      usage: 'mvn -Dmaven.repo.local=/path/repo package',
      example: 'mvn -Dmaven.repo.local=./.m2 package\nmvn -Dmaven.repo.local=/tmp/m2 -o install',
      tags: ['repo.local', '本地仓库', '隔离', 'CI']
    },
    {
      cmd: 'mvn -Dspring.profiles.active',
      title: '激活 Spring 配置',
      cat: '常见问题',
      desc: '运行测试或打包时指定 Spring profile。运行应用更常用 spring-boot:run 的 profiles 参数。',
      usage: 'mvn test -Dspring.profiles.active=test',
      example: 'mvn test -Dspring.profiles.active=test\nmvn spring-boot:run -Dspring-boot.run.profiles=dev\njava -jar app.jar --spring.profiles.active=prod',
      tags: ['spring', 'profile', '测试', '环境']
    },
    {
      cmd: 'mvn clean package -DskipTests',
      title: '常用构建组合',
      cat: '常见问题',
      desc: '最常用的快速构建：清理、编译、打包并跳过测试执行。发布前仍应跑完整测试。',
      usage: 'mvn clean package -DskipTests',
      example: 'mvn clean package -DskipTests\nmvn clean install -DskipTests -T 1C\nmvn clean verify -Pprod',
      tags: ['构建', '打包', 'skipTests', '常用']
    },
    {
      cmd: 'mvn dependency:resolve',
      title: '解析并下载依赖',
      cat: '依赖分析',
      desc: '解析项目依赖并下载缺失项，常用于预热本地仓库或排查下载失败。',
      usage: 'mvn dependency:resolve',
      example: 'mvn dependency:resolve\nmvn dependency:resolve -U\nmvn dependency:go-offline',
      tags: ['dependency', 'resolve', '下载', '预热']
    },
    {
      cmd: 'mvn archetype:generate -DgroupId=... -DartifactId=...',
      title: '非交互创建项目',
      cat: '项目创建',
      desc: '用 -D 参数一次给出坐标，跳过交互问答，适合脚本和 CI 初始化项目。',
      usage: 'mvn archetype:generate -DgroupId=... -DartifactId=... -DinteractiveMode=false',
      example: 'mvn archetype:generate -DgroupId=com.example -DartifactId=demo -Dversion=1.0.0-SNAPSHOT -Dpackage=com.example.demo -DinteractiveMode=false\nmvn archetype:generate -DgroupId=com.example -DartifactId=api -DinteractiveMode=false -DarchetypeArtifactId=maven-archetype-webapp',
      tags: ['archetype', 'generate', 'groupId', '非交互']
    },
    {
      cmd: 'mvn archetype:generate -DarchetypeArtifactId=...',
      title: '指定项目模板',
      cat: '项目创建',
      desc: '通过 -DarchetypeArtifactId 选择具体骨架，如 quickstart、webapp 或自定义模板。',
      usage: 'mvn archetype:generate -DarchetypeArtifactId=... -DgroupId=... -DartifactId=...',
      example: 'mvn archetype:generate -DarchetypeArtifactId=maven-archetype-quickstart -DgroupId=com.example -DartifactId=demo -DinteractiveMode=false\nmvn archetype:generate -DarchetypeArtifactId=maven-archetype-webapp -DgroupId=com.example -DartifactId=web -DinteractiveMode=false',
      tags: ['archetype', '模板', 'webapp', 'quickstart']
    },
    {
      cmd: 'mvn archetype:crawl',
      title: '扫描本地模板',
      cat: '项目创建',
      desc: '扫描本地仓库中已安装的 archetype 并生成目录，便于离线挑选模板。',
      usage: 'mvn archetype:crawl',
      example: 'mvn archetype:crawl\nmvn archetype:crawl -Drepository=~/.m2/repository\nmvn archetype:generate -DarchetypeCatalog=local',
      tags: ['archetype', 'crawl', '模板', '本地仓库']
    },
    {
      cmd: 'mvn site',
      title: '生成项目站点',
      cat: '生命周期',
      desc: '根据 POM 生成 HTML 项目报告站点，输出在 target/site，可包含依赖、测试和插件报告。',
      usage: 'mvn site',
      example: 'mvn site\nmvn site -DgenerateReports=false\nmvn site:stage -DstagingDirectory=target/stage',
      tags: ['site', '站点', '报告', '文档']
    },
    {
      cmd: 'mvn resources:resources',
      title: '处理主资源文件',
      cat: '生命周期',
      desc: '把 src/main/resources 复制并做变量替换到 target/classes，不编译 Java。',
      usage: 'mvn resources:resources',
      example: 'mvn resources:resources\nmvn resources:resources -Dresources.directory=src/main/resources\nmvn process-resources',
      tags: ['resources', '资源', '复制', '变量替换']
    },
    {
      cmd: 'mvn compiler:compile',
      title: '单独编译主代码',
      cat: '生命周期',
      desc: '直接调用编译插件编译 src/main/java，不触发完整生命周期，适合快速验证。',
      usage: 'mvn compiler:compile',
      example: 'mvn compiler:compile\nmvn compiler:compile -Dmaven.compiler.showWarnings=true\nmvn compiler:testCompile',
      tags: ['compiler', 'compile', '编译', '插件']
    },
    {
      cmd: 'mvn clean install -U',
      title: '强制更新后安装',
      cat: '生命周期',
      desc: '清理并重新构建安装，同时强制检查 SNAPSHOT 更新，适合联调多模块快照依赖。',
      usage: 'mvn clean install -U',
      example: 'mvn clean install -U\nmvn clean install -U -DskipTests\nmvn clean install -U -T 1C',
      tags: ['clean', 'install', '快照', '更新']
    },
    {
      cmd: 'mvn dependency:sources',
      title: '下载依赖源码',
      cat: '依赖分析',
      desc: '尝试下载项目依赖的 sources jar，方便 IDE 查看第三方源码。',
      usage: 'mvn dependency:sources',
      example: 'mvn dependency:sources\nmvn dependency:sources -DincludeGroupIds=org.springframework\nmvn dependency:sources -Dclassifier=javadoc',
      tags: ['dependency', 'sources', '源码', 'IDE']
    },
    {
      cmd: 'mvn dependency:resolve-plugins',
      title: '解析插件依赖',
      cat: '依赖分析',
      desc: '解析并列出构建所用插件的依赖，排查插件下载失败或版本冲突。',
      usage: 'mvn dependency:resolve-plugins',
      example: 'mvn dependency:resolve-plugins\nmvn dependency:resolve-plugins -DoutputFile=plugins.txt\nmvn dependency:resolve-plugins -U',
      tags: ['dependency', '插件', 'resolve', '排查']
    },
    {
      cmd: 'mvn dependency:purge-local-repository',
      title: '清理本地依赖缓存',
      cat: '依赖分析',
      desc: '删除并重新解析项目依赖，修复本地仓库中损坏或过期的构件。',
      usage: 'mvn dependency:purge-local-repository',
      example: 'mvn dependency:purge-local-repository\nmvn dependency:purge-local-repository -DreResolve=false\nmvn dependency:purge-local-repository -DactTransitively=false',
      tags: ['dependency', 'purge', '本地仓库', '缓存']
    },
    {
      cmd: 'mvn dependency:build-classpath',
      title: '导出依赖 classpath',
      cat: '依赖分析',
      desc: '把项目依赖的完整 classpath 输出到文件或控制台，便于手工运行 Java 程序。',
      usage: 'mvn dependency:build-classpath -Dmdep.outputFile=cp.txt',
      example: 'mvn dependency:build-classpath -Dmdep.outputFile=cp.txt\nmvn dependency:build-classpath -Dmdep.outputFile=cp.txt -Dmdep.includeScope=runtime\njava -cp target/classes:$(cat cp.txt) com.example.Main',
      tags: ['dependency', 'classpath', '运行时', '导出']
    },
    {
      cmd: 'mvn versions:use-latest-versions',
      title: '升级到最新版本',
      cat: '版本发布',
      desc: '把 pom 中的依赖批量改为最新版本，先 dryRun 预览，确认后 commit。',
      usage: 'mvn versions:use-latest-versions -DdryRun=true',
      example: 'mvn versions:use-latest-versions -DdryRun=true\nmvn versions:use-latest-versions\nmvn versions:use-latest-versions -Dexcludes=org.slf4j:*\nmvn versions:commit',
      tags: ['versions', 'latest', '升级', '依赖']
    },
    {
      cmd: 'mvn versions:display-plugin-updates',
      title: '检查插件更新',
      cat: '版本发布',
      desc: '列出构建插件可用的新版本，评估升级风险后再修改 pom。',
      usage: 'mvn versions:display-plugin-updates',
      example: 'mvn versions:display-plugin-updates\nmvn versions:display-property-updates\nmvn versions:display-dependency-updates',
      tags: ['versions', '插件', '更新', '升级']
    },
    {
      cmd: 'mvn versions:commit',
      title: '提交版本修改',
      cat: '版本发布',
      desc: '确认 versions 插件生成的修改并删除备份 pom，配合 versions:set 使用。',
      usage: 'mvn versions:commit',
      example: 'mvn versions:set -DnewVersion=1.2.0\nmvn versions:commit\nmvn versions:set -DnewVersion=1.2.0 -DgenerateBackupPoms=false',
      tags: ['versions', 'commit', '确认', '版本']
    },
    {
      cmd: 'mvn versions:revert',
      title: '回滚版本修改',
      cat: '版本发布',
      desc: '撤销 versions 插件尚未提交的改动，恢复备份的 pom 文件。',
      usage: 'mvn versions:revert',
      example: 'mvn versions:set -DnewVersion=2.0.0\nmvn versions:revert\nmvn versions:revert -DprocessAllModules=true',
      tags: ['versions', 'revert', '回滚', '备份']
    },
    {
      cmd: 'mvn release:clean',
      title: '清理发布中间文件',
      cat: '版本发布',
      desc: '删除 release:prepare 失败后留下的 release.properties 等临时文件，便于重新发布。',
      usage: 'mvn release:clean',
      example: 'mvn release:clean\nmvn release:prepare -Dresume=false\nmvn release:clean release:prepare',
      tags: ['release', 'clean', '发布', '临时文件']
    },
    {
      cmd: 'mvn release:rollback',
      title: '回滚发布准备',
      cat: '版本发布',
      desc: '撤销 release:prepare 对版本号和 SCM 的修改，回到发布前状态。',
      usage: 'mvn release:rollback',
      example: 'mvn release:rollback\nmvn release:rollback -Dresume=false\nmvn release:clean',
      tags: ['release', 'rollback', '回滚', 'SCM']
    },
    {
      cmd: 'mvn -q',
      title: '静默输出',
      cat: '配置调试',
      desc: '只输出错误信息，隐藏 INFO 日志，适合 CI 或脚本中减少噪音。',
      usage: 'mvn -q package',
      example: 'mvn -q package\nmvn -q test\nmvn -q -DforceStdout help:evaluate -Dexpression=project.version',
      tags: ['quiet', '静默', '日志', 'CI']
    },
    {
      cmd: 'mvn -B',
      title: '批处理模式',
      cat: '配置调试',
      desc: '关闭交互和彩色输出，使用固定日志格式，适合 CI 与非交互终端。',
      usage: 'mvn -B clean install',
      example: 'mvn -B clean install\nmvn -B -q package\nmvn --batch-mode deploy',
      tags: ['batch', 'CI', '非交互', '日志']
    },
    {
      cmd: 'mvn --no-transfer-progress',
      title: '隐藏下载进度',
      cat: '配置调试',
      desc: '不打印依赖下载进度条，让 CI 日志更干净；可用 -ntp 简写。',
      usage: 'mvn --no-transfer-progress clean install',
      example: 'mvn --no-transfer-progress clean install\nmvn -ntp package\nmvn -B -ntp deploy',
      tags: ['ntp', '下载', '进度', 'CI']
    },
    {
      cmd: 'mvn -T 1C',
      title: '每核一线程构建',
      cat: '配置调试',
      desc: '按 CPU 核数并行构建多模块项目，1C 表示每个核心一个线程。',
      usage: 'mvn -T 1C clean install',
      example: 'mvn -T 1C clean install\nmvn -T 1C -DskipTests package\nmvn -T 2C clean verify',
      tags: ['并行', '线程', '1C', '加速']
    },
    {
      cmd: 'mvn -rf',
      title: '从失败模块继续',
      cat: '配置调试',
      desc: '从上次失败的模块恢复构建，跳过已成功的模块，节省多模块重跑时间。',
      usage: 'mvn -rf :<module> package',
      example: 'mvn -rf :user-service package\nmvn -rf :user-service -am install\nmvn -rf :order-service test',
      tags: ['resume-from', '恢复', '多模块', '失败']
    },
    {
      cmd: 'mvn -Dmaven.test.skip=true',
      title: '完全跳过测试编译',
      cat: '配置调试',
      desc: '跳过测试代码编译与执行，比 -DskipTests 更彻底，仅建议本地快速构建使用。',
      usage: 'mvn package -Dmaven.test.skip=true',
      example: 'mvn package -Dmaven.test.skip=true\nmvn clean install -Dmaven.test.skip=true\nmvn -Dmaven.test.skip.exec=true test',
      tags: ['maven.test.skip', '跳过测试', '编译', '加速']
    },
    {
      cmd: 'mvn -N',
      title: '只构建当前模块',
      cat: '多模块',
      desc: '非递归模式，只处理当前目录的 pom，不进入子模块，常用于只安装父 POM。',
      usage: 'mvn -N install',
      example: 'mvn -N install\nmvn -N clean deploy\nmvn -N help:effective-pom',
      tags: ['非递归', '父pom', 'N', '多模块']
    },
    {
      cmd: 'mvn -am',
      title: '同时构建上游模块',
      cat: '多模块',
      desc: 'also-make：构建指定模块及其依赖的上游模块，常与 -pl 搭配。',
      usage: 'mvn -pl <module> -am package',
      example: 'mvn -pl user-service -am package\nmvn -pl user-service -am -DskipTests install\nmvn -pl user-service,order-service -am verify',
      tags: ['also-make', 'am', '上游', '多模块']
    },
    {
      cmd: 'mvn -amd',
      title: '同时构建下游模块',
      cat: '多模块',
      desc: 'also-make-dependents：构建指定模块及依赖它的下游模块，改动公共模块后回归很有用。',
      usage: 'mvn -pl <module> -amd test',
      example: 'mvn -pl common -amd test\nmvn -pl common -amd -DskipTests install\nmvn -pl common -amd -T 1C package',
      tags: ['also-make-dependents', 'amd', '下游', '回归']
    },
    {
      cmd: 'mvn tomcat7:run',
      title: 'Tomcat7 运行 Web 应用',
      cat: '常用插件',
      desc: '用 tomcat7-maven-plugin 直接启动内嵌 Tomcat，适合传统 war 项目本地调试。',
      usage: 'mvn tomcat7:run',
      example: 'mvn tomcat7:run\nmvn tomcat7:run -Dmaven.tomcat.port=8081\nmvn tomcat7:run-war',
      tags: ['tomcat7', 'web', 'war', '运行']
    },
    {
      cmd: 'mvn jetty:run',
      title: 'Jetty 运行 Web 应用',
      cat: '常用插件',
      desc: '用 Jetty 插件启动 Web 应用，支持热加载，适合快速调试 Servlet/JSP。',
      usage: 'mvn jetty:run',
      example: 'mvn jetty:run\nmvn jetty:run -Djetty.http.port=8081\nmvn jetty:run -Djetty.scanIntervalSeconds=1',
      tags: ['jetty', 'web', '热加载', '运行']
    },
    {
      cmd: 'mvn docker:build',
      title: '构建 Docker 镜像',
      cat: '常用插件',
      desc: '使用 docker-maven-plugin 按配置构建镜像，可推送至镜像仓库。',
      usage: 'mvn docker:build',
      example: 'mvn docker:build\nmvn docker:build -DpushImage\nmvn docker:build -DdockerImageTags=1.0.0',
      tags: ['docker', '镜像', '构建', '插件']
    },
    {
      cmd: 'mvn jib:build',
      title: 'Jib 构建并推送镜像',
      cat: '常用插件',
      desc: 'Jib 无需 Dockerfile 即可构建镜像并推送到仓库，分层缓存让构建更快。',
      usage: 'mvn jib:build',
      example: 'mvn jib:build\nmvn jib:dockerBuild\nmvn jib:build -Dimage=registry.example.com/demo:1.0.0',
      tags: ['jib', '镜像', '推送', '容器']
    },
    {
      cmd: 'mvn sonar:sonar',
      title: '代码质量扫描',
      cat: '常用插件',
      desc: '把代码和测试覆盖率提交到 SonarQube 分析，需配置 sonar.host.url 和令牌。',
      usage: 'mvn sonar:sonar -Dsonar.host.url=...',
      example: 'mvn sonar:sonar -Dsonar.host.url=http://localhost:9000\nmvn clean verify sonar:sonar\nmvn sonar:sonar -Dsonar.token=$SONAR_TOKEN',
      tags: ['sonar', '质量', '扫描', '覆盖率']
    },
    {
      cmd: 'mvn checkstyle:check',
      title: 'Checkstyle 风格检查',
      cat: '常用插件',
      desc: '按规则检查代码风格，违规时构建失败，适合在 CI 中约束团队规范。',
      usage: 'mvn checkstyle:check',
      example: 'mvn checkstyle:check\nmvn checkstyle:check -Dcheckstyle.config.location=checkstyle.xml\nmvn checkstyle:checkstyle',
      tags: ['checkstyle', '风格', '规范', 'CI']
    },
    {
      cmd: 'mvn pmd:check',
      title: 'PMD 静态检查',
      cat: '常用插件',
      desc: '用 PMD 检查潜在缺陷和坏味道，发现问题时可使构建失败。',
      usage: 'mvn pmd:check',
      example: 'mvn pmd:check\nmvn pmd:pmd\nmvn pmd:check -Dpmd.failOnViolation=false',
      tags: ['pmd', '静态检查', '缺陷', 'CI']
    },
    {
      cmd: 'mvn spotbugs:check',
      title: 'SpotBugs 缺陷检查',
      cat: '常用插件',
      desc: '基于字节码分析潜在 bug，如空指针、资源泄漏，可配置阈值让构建失败。',
      usage: 'mvn spotbugs:check',
      example: 'mvn spotbugs:check\nmvn compile spotbugs:check\nmvn spotbugs:gui',
      tags: ['spotbugs', '字节码', '缺陷', '检查']
    },
    {
      cmd: 'mvn jacoco:report',
      title: '生成覆盖率报告',
      cat: '常用插件',
      desc: '根据 JaCoCo 采集的执行数据生成 HTML 覆盖率报告，输出在 target/site/jacoco。',
      usage: 'mvn jacoco:report',
      example: 'mvn test jacoco:report\nmvn clean verify jacoco:report\nmvn jacoco:report -Djacoco.skip=false',
      tags: ['jacoco', '覆盖率', '报告', '测试']
    },
    {
      cmd: 'mvn test -Dtest=...',
      title: '运行指定测试',
      cat: '常用插件',
      desc: '用 -Dtest 选择测试类或方法，支持通配和排除，多个用逗号分隔。',
      usage: 'mvn test -Dtest=ClassName#method',
      example: 'mvn test -Dtest=UserServiceTest\nmvn test -Dtest=UserServiceTest#login\nmvn test -Dtest="*Test,!SlowTest"\nmvn test -Dtest=UserServiceTest -DfailIfNoTests=false',
      tags: ['test', '指定测试', 'surefire', '方法']
    },
    {
      cmd: 'settings.xml mirror 配置',
      title: '配置仓库镜像',
      cat: '常见问题',
      desc: '在 settings.xml 的 mirrors 中把中央仓库指向内网镜像，加速依赖下载。',
      usage: '<mirror><id>...</id><mirrorOf>*</mirrorOf><url>...</url></mirror>',
      example: '<mirrors>\n  <mirror>\n    <id>aliyun</id>\n    <mirrorOf>central</mirrorOf>\n    <name>Aliyun Central</name>\n    <url>https://maven.aliyun.com/repository/central</url>\n  </mirror>\n</mirrors>',
      tags: ['mirror', '镜像', 'settings.xml', '加速']
    },
    {
      cmd: 'rm -rf ~/.m2/repository',
      title: '清理本地仓库',
      cat: '常见问题',
      desc: '删除本地仓库缓存解决构件损坏、校验失败等问题；建议先备份或只删相关目录。',
      usage: 'rm -rf ~/.m2/repository/<groupPath>',
      example: 'rm -rf ~/.m2/repository/com/example\nmvn -U clean install\nmvn dependency:purge-local-repository',
      tags: ['本地仓库', '清理', '缓存', '损坏']
    },
    {
      cmd: 'mvn dependency:tree -Dverbose',
      title: '依赖冲突排查',
      cat: '常见问题',
      desc: 'verbose 模式显示被省略和冲突的依赖版本，定位 NoSuchMethodError 等问题根源。',
      usage: 'mvn dependency:tree -Dverbose',
      example: 'mvn dependency:tree -Dverbose\nmvn dependency:tree -Dverbose -Dincludes=org.slf4j\nmvn dependency:tree -Dverbose -DoutputFile=tree.txt',
      tags: ['dependency', 'verbose', '冲突', '排查']
    },
    {
      cmd: 'mvn clean deploy -P release',
      title: '发布构建部署',
      cat: '构建部署',
      desc: '清理后按 release profile 构建并部署到远程仓库，发布前确认版本与签名配置。',
      usage: 'mvn clean deploy -P release',
      example: 'mvn clean deploy -P release\nmvn clean deploy -P release -DskipTests\nmvn clean deploy -P release -Darguments="-DskipTests"',
      tags: ['deploy', 'release', '发布', '构建']
    },
    {
      cmd: 'mvn spring-boot:build-image',
      title: '构建 OCI 镜像',
      cat: '构建部署',
      desc: '用 Spring Boot 的 Buildpacks 支持直接构建容器镜像，无需编写 Dockerfile。',
      usage: 'mvn spring-boot:build-image',
      example: 'mvn spring-boot:build-image\nmvn spring-boot:build-image -Dspring-boot.build-image.imageName=demo:1.0.0\nmvn spring-boot:build-image -DskipTests',
      tags: ['spring-boot', 'build-image', '容器', 'buildpacks']
    },
    {
      cmd: 'mvn deploy -DaltDeploymentRepository=...',
      title: '部署到指定仓库',
      cat: '构建部署',
      desc: '临时覆盖 distributionManagement，把产物部署到指定的仓库地址。',
      usage: 'mvn deploy -DaltDeploymentRepository=id::default::url',
      example: 'mvn deploy -DaltDeploymentRepository=snapshots::default::https://repo.example.com/snapshots\nmvn deploy -DaltDeploymentRepository=releases::default::file:///tmp/repo',
      tags: ['deploy', 'altDeploymentRepository', '仓库', '覆盖']
    },
    {
      cmd: 'mvn package -Dmaven.javadoc.skip=true',
      title: '打包跳过文档',
      cat: '构建部署',
      desc: '打包时跳过 Javadoc 生成，避免文档错误阻塞构建，适合快速出包。',
      usage: 'mvn package -Dmaven.javadoc.skip=true',
      example: 'mvn package -Dmaven.javadoc.skip=true\nmvn clean install -Dmaven.javadoc.skip=true\nmvn deploy -Dmaven.javadoc.skip=true',
      tags: ['javadoc', 'skip', '打包', '加速']
    },
    {
      cmd: 'mvn -Dmaven.wagon.http.retryHandler.count=3',
      title: '下载失败重试',
      cat: '排错',
      desc: '网络不稳定导致依赖下载中断时，增加 Wagon 的 HTTP 重试次数。',
      usage: 'mvn -Dmaven.wagon.http.retryHandler.count=3 clean install',
      example: 'mvn -Dmaven.wagon.http.retryHandler.count=3 clean install\nmvn -Dmaven.wagon.http.retryHandler.count=3 -U package\nmvn -Dmaven.wagon.rto=60000 dependency:resolve',
      tags: ['wagon', '重试', '网络', '下载']
    },
    {
      cmd: 'mvn help:effective-settings',
      title: '查看生效的 settings',
      cat: '排错',
      desc: '输出合并全局与用户 settings 后的最终配置，排查镜像、认证和本地仓库路径。',
      usage: 'mvn help:effective-settings',
      example: 'mvn help:effective-settings\nmvn help:effective-settings -Doutput=settings-effective.xml\nmvn help:effective-settings -DshowPasswords=true',
      tags: ['help', 'settings', '生效', '排查']
    },
    {
      cmd: 'mvn -Dmaven.artifact.threads=1',
      title: '串行下载依赖',
      cat: '排错',
      desc: '限制依赖下载并发数，解决私有仓库并发限流或偶发校验失败。',
      usage: 'mvn -Dmaven.artifact.threads=1 clean install',
      example: 'mvn -Dmaven.artifact.threads=1 clean install\nmvn -Dmaven.artifact.threads=1 -U package\nmvn -Dmaven.artifact.threads=4 dependency:resolve',
      tags: ['artifact', 'threads', '并发', '下载']
    },
    {
      cmd: 'mvn -Dmaven.wagon.rto=60000',
      title: '延长下载超时',
      cat: '排错',
      desc: '增大 Wagon 读取超时时间，避免大构件或慢网络下的 read timed out。',
      usage: 'mvn -Dmaven.wagon.rto=60000 clean install',
      example: 'mvn -Dmaven.wagon.rto=60000 clean install\nmvn -Dmaven.wagon.http.connectionTimeout=60000 package\nmvn -Dmaven.wagon.rto=120000 dependency:resolve',
      tags: ['wagon', '超时', 'rto', '网络']
    },
    {
      cmd: 'mvn -e',
      title: '显示完整异常栈',
      cat: '配置调试',
      desc: '单独开启 -e（--errors）输出完整错误堆栈和 caused by 链，定位插件或依赖异常根因；比 -X 更聚焦。',
      usage: 'mvn -e <goal>',
      example: 'mvn -e clean package\nmvn -e test -Dtest=UserServiceTest\nmvn -e -DskipTests install',
      tags: ['-e', 'errors', '异常', '堆栈']
    }
  ];

  window.MavenData = { CATS: CATS, COMMANDS: COMMANDS };
})();
