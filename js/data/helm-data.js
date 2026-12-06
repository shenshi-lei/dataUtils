/* helm.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 helm.js 之前载入，挂到 window.HelmData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '仓库', '安装升级', '回滚与卸载', '查看与调试',
    '打包发布', '模板渲染', '依赖管理', '配置', '常见片段'
  ];

  var COMMANDS = [
    {
      cmd: 'helm repo add',
      title: '添加仓库',
      cat: '仓库',
      desc: '把 Helm Chart 仓库加入本地索引，之后可按名字搜索和安装其中的 Chart。',
      usage: 'helm repo add <name> <url>',
      example: 'helm repo add bitnami https://charts.bitnami.com/bitnami\nhelm repo add stable https://charts.helm.sh/stable\nhelm repo add myrepo https://charts.example.com --username user --password pass',
      tags: ['repo', 'add', '仓库', 'chart']
    },
    {
      cmd: 'helm repo list',
      title: '列出仓库',
      cat: '仓库',
      desc: '显示已配置的仓库名称与地址，确认仓库是否添加成功。',
      usage: 'helm repo list',
      example: 'helm repo list\nhelm repo list -o json',
      tags: ['repo', 'list', '仓库', '列表']
    },
    {
      cmd: 'helm repo update',
      title: '更新仓库索引',
      cat: '仓库',
      desc: '从各仓库拉取最新 Chart 索引，安装前执行可拿到最新版本。',
      usage: 'helm repo update [name]',
      example: 'helm repo update\nhelm repo update bitnami\nhelm repo update --fail-on-repo-update-fail',
      tags: ['repo', 'update', '索引', '最新版本']
    },
    {
      cmd: 'helm repo remove',
      title: '删除仓库',
      cat: '仓库',
      desc: '从本地配置中移除仓库及其索引，不影响已安装的 release。',
      usage: 'helm repo remove <name>',
      example: 'helm repo remove stable\nhelm repo remove myrepo',
      tags: ['repo', 'remove', '删除', '仓库']
    },
    {
      cmd: 'helm repo index',
      title: '生成仓库索引',
      cat: '仓库',
      desc: '为本地目录中的 Chart 包生成 index.yaml，自建静态 Chart 仓库时使用。',
      usage: 'helm repo index <dir> [--url <url>]',
      example: 'helm repo index ./charts\nhelm repo index ./charts --url https://charts.example.com\nhelm repo index ./charts --merge ./charts/index.yaml',
      tags: ['repo', 'index', 'index.yaml', '自建仓库']
    },
    {
      cmd: 'helm search repo',
      title: '搜索仓库中的 Chart',
      cat: '仓库',
      desc: '在已添加的仓库索引中按关键字搜索，--versions 可列出全部版本。',
      usage: 'helm search repo <keyword>',
      example: 'helm search repo nginx\nhelm search repo bitnami/postgresql --versions\nhelm search repo redis --version ^7.0.0',
      tags: ['search', 'repo', '搜索', 'chart']
    },
    {
      cmd: 'helm search hub',
      title: '搜索 Artifact Hub',
      cat: '仓库',
      desc: '在 Artifact Hub 上搜索公开 Chart，适合发现官方或社区维护的包。',
      usage: 'helm search hub <keyword>',
      example: 'helm search hub wordpress\nhelm search hub prometheus --max-col-width 120',
      tags: ['search', 'hub', 'ArtifactHub', '公开']
    },
    {
      cmd: 'helm install',
      title: '安装 Chart',
      cat: '安装升级',
      desc: '用指定 Chart 创建新的 release，需提供 release 名称和 Chart 引用。',
      usage: 'helm install <release> <chart>',
      example: 'helm install my-nginx bitnami/nginx\nhelm install my-app ./charts/app\nhelm install my-app ./charts/app --version 1.2.0',
      tags: ['install', '安装', 'release', 'chart']
    },
    {
      cmd: 'helm install --namespace',
      title: '安装到指定命名空间',
      cat: '安装升级',
      desc: '把 release 装到目标命名空间，配合 --create-namespace 可在不存在时自动创建。',
      usage: 'helm install <release> <chart> -n <ns> [--create-namespace]',
      example: 'helm install my-app ./charts/app -n prod\nhelm install my-app ./charts/app -n prod --create-namespace',
      tags: ['namespace', '命名空间', 'create-namespace', 'install']
    },
    {
      cmd: 'helm install -f',
      title: '用 values 文件安装',
      cat: '安装升级',
      desc: '加载自定义 values 文件覆盖 Chart 默认值，可重复传入多个文件，后者覆盖前者。',
      usage: 'helm install <release> <chart> -f <values.yaml>',
      example: 'helm install my-app ./charts/app -f values-prod.yaml\nhelm install my-app ./charts/app -f values.yaml -f values-prod.yaml',
      tags: ['-f', 'values', '覆盖', 'install']
    },
    {
      cmd: 'helm install --set',
      title: '命令行覆盖值',
      cat: '安装升级',
      desc: '用 --set 临时覆盖少量配置，嵌套键用点号，数组用花括号或索引。',
      usage: 'helm install <release> <chart> --set key=value',
      example: 'helm install my-app ./charts/app --set image.tag=1.2.0\nhelm install my-app ./charts/app --set replicaCount=3\nhelm install my-app ./charts/app --set ingress.hosts[0].host=demo.local',
      tags: ['--set', '覆盖', '参数', 'install']
    },
    {
      cmd: 'helm install --dry-run',
      title: '试运行安装',
      cat: '安装升级',
      desc: '渲染并校验资源但不真正提交，配合 --debug 可查看完整清单，提交前必做。',
      usage: 'helm install <release> <chart> --dry-run',
      example: 'helm install my-app ./charts/app --dry-run\nhelm install my-app ./charts/app --dry-run --debug\nhelm install my-app ./charts/app --dry-run=server',
      tags: ['dry-run', '试运行', '校验', 'debug']
    },
    {
      cmd: 'helm upgrade',
      title: '升级 release',
      cat: '安装升级',
      desc: '用新的 Chart 或 values 更新已有 release，生成新的 revision。',
      usage: 'helm upgrade <release> <chart>',
      example: 'helm upgrade my-app ./charts/app\nhelm upgrade my-app ./charts/app -f values-prod.yaml\nhelm upgrade my-app bitnami/nginx --version 15.0.0',
      tags: ['upgrade', '升级', 'revision', 'chart']
    },
    {
      cmd: 'helm upgrade --install',
      title: '不存在则安装',
      cat: '安装升级',
      desc: '幂等的部署方式：release 不存在时安装，存在时升级，CI/CD 中最常用的写法。',
      usage: 'helm upgrade --install <release> <chart>',
      example: 'helm upgrade --install my-app ./charts/app -n prod --create-namespace\nhelm upgrade --install my-app ./charts/app -f values-prod.yaml',
      tags: ['upgrade', 'install', '幂等', 'CI']
    },
    {
      cmd: 'helm upgrade --atomic',
      title: '失败自动回滚',
      cat: '安装升级',
      desc: '升级失败时自动回滚到上一版本，等价于 --wait 加失败回滚，生产环境建议开启。',
      usage: 'helm upgrade <release> <chart> --atomic',
      example: 'helm upgrade my-app ./charts/app --atomic --timeout 5m\nhelm upgrade --install my-app ./charts/app --atomic',
      tags: ['atomic', '回滚', '失败', '生产']
    },
    {
      cmd: 'helm upgrade --wait',
      title: '等待资源就绪',
      cat: '安装升级',
      desc: '等到 Pod、Service 等资源进入就绪状态才返回，能及时发现部署失败。',
      usage: 'helm upgrade <release> <chart> --wait',
      example: 'helm upgrade my-app ./charts/app --wait\nhelm upgrade my-app ./charts/app --wait --timeout 10m',
      tags: ['wait', '就绪', '部署', '超时']
    },
    {
      cmd: 'helm upgrade --timeout',
      title: '设置超时时间',
      cat: '安装升级',
      desc: '控制等待资源就绪的最长时间，默认 5m，大镜像或慢启动服务需适当调大。',
      usage: 'helm upgrade <release> <chart> --timeout <duration>',
      example: 'helm upgrade my-app ./charts/app --timeout 10m\nhelm install my-app ./charts/app --wait --timeout 300s',
      tags: ['timeout', '超时', 'wait', '时长']
    },
    {
      cmd: 'helm rollback',
      title: '回滚到上一版本',
      cat: '回滚与卸载',
      desc: '把 release 恢复到指定 revision，省略版本号时回到上一个版本。',
      usage: 'helm rollback <release> [revision]',
      example: 'helm rollback my-app\nhelm rollback my-app 3\nhelm rollback my-app 3 --wait --timeout 5m',
      tags: ['rollback', '回滚', 'revision', '恢复']
    },
    {
      cmd: 'helm history',
      title: '查看发布历史',
      cat: '回滚与卸载',
      desc: '列出 release 的所有 revision 及状态，回滚前先确认目标版本号。',
      usage: 'helm history <release>',
      example: 'helm history my-app\nhelm history my-app --max 20\nhelm history my-app -o json',
      tags: ['history', '历史', 'revision', '回滚']
    },
    {
      cmd: 'helm uninstall',
      title: '卸载 release',
      cat: '回滚与卸载',
      desc: '删除 release 及其创建的资源，默认同时清理历史记录。',
      usage: 'helm uninstall <release>',
      example: 'helm uninstall my-app\nhelm uninstall my-app -n prod\nhelm uninstall my-app --dry-run',
      tags: ['uninstall', '卸载', '删除', 'release']
    },
    {
      cmd: 'helm uninstall --keep-history',
      title: '卸载但保留历史',
      cat: '回滚与卸载',
      desc: '删除资源但保留 release 历史，之后可用 rollback 恢复，适合谨慎的下线流程。',
      usage: 'helm uninstall <release> --keep-history',
      example: 'helm uninstall my-app --keep-history\nhelm list --uninstalled\nhelm rollback my-app 1',
      tags: ['keep-history', '卸载', '恢复', '历史']
    },
    {
      cmd: 'helm list',
      title: '列出 release',
      cat: '回滚与卸载',
      desc: '显示当前命名空间的 release、版本、状态和 Chart 信息。',
      usage: 'helm list [flags]',
      example: 'helm list\nhelm list -n prod\nhelm list --all-namespaces\nhelm list -o json',
      tags: ['list', 'release', '列表', '状态']
    },
    {
      cmd: 'helm list -A',
      title: '列出全部命名空间',
      cat: '回滚与卸载',
      desc: '跨所有命名空间查看 release，排查资源到底装在哪个环境时很方便。',
      usage: 'helm list -A',
      example: 'helm list -A\nhelm list --all-namespaces --deployed\nhelm list -A --failed',
      tags: ['list', 'all-namespaces', '跨命名空间', '排查']
    },
    {
      cmd: 'helm list --failed',
      title: '查看失败的 release',
      cat: '回滚与卸载',
      desc: '只列出处于 failed 或 pending 状态的 release，快速定位异常部署。',
      usage: 'helm list --failed',
      example: 'helm list --failed\nhelm list -A --pending\nhelm list --superseded',
      tags: ['failed', 'pending', '异常', '状态']
    },
    {
      cmd: 'helm status',
      title: '查看 release 状态',
      cat: '查看与调试',
      desc: '显示 release 的当前状态、命名空间、修订号和资源概况。',
      usage: 'helm status <release>',
      example: 'helm status my-app\nhelm status my-app -n prod\nhelm status my-app --show-resources',
      tags: ['status', '状态', 'release', '资源']
    },
    {
      cmd: 'helm get values',
      title: '查看生效的 values',
      cat: '查看与调试',
      desc: '输出该 release 实际使用的自定义 values，排查配置是否被正确覆盖。',
      usage: 'helm get values <release>',
      example: 'helm get values my-app\nhelm get values my-app -n prod\nhelm get values my-app --all -o yaml',
      tags: ['get', 'values', '配置', '排查']
    },
    {
      cmd: 'helm get manifest',
      title: '查看渲染后的清单',
      cat: '查看与调试',
      desc: '输出该 release 实际提交给 Kubernetes 的 YAML 清单，对照配置与集群差异。',
      usage: 'helm get manifest <release>',
      example: 'helm get manifest my-app\nhelm get manifest my-app -n prod > manifest.yaml\nhelm get manifest my-app | grep image:',
      tags: ['get', 'manifest', '清单', 'yaml']
    },
    {
      cmd: 'helm get notes',
      title: '查看 Chart 说明',
      cat: '查看与调试',
      desc: '显示 Chart 作者在 NOTES.txt 中提供的安装后提示，常含访问地址和后续步骤。',
      usage: 'helm get notes <release>',
      example: 'helm get notes my-app\nhelm get notes my-app -n prod',
      tags: ['get', 'notes', '说明', 'NOTES.txt']
    },
    {
      cmd: 'helm get all',
      title: '导出全部信息',
      cat: '查看与调试',
      desc: '一次性输出 values、manifest、notes 和 hooks，便于存档或提交问题。',
      usage: 'helm get all <release>',
      example: 'helm get all my-app\nhelm get all my-app -n prod > release-dump.yaml',
      tags: ['get', 'all', '导出', '存档']
    },
    {
      cmd: 'helm get hooks',
      title: '查看 Hook 资源',
      cat: '查看与调试',
      desc: '列出 release 关联的 hook（如迁移 Job、测试 Pod）及其状态，排查初始化失败。',
      usage: 'helm get hooks <release>',
      example: 'helm get hooks my-app\nhelm get hooks my-app -n prod',
      tags: ['get', 'hooks', 'Job', '初始化']
    },
    {
      cmd: 'helm version',
      title: '查看 Helm 版本',
      cat: '查看与调试',
      desc: '输出客户端版本及可选的集群端信息，确认与团队版本是否一致。',
      usage: 'helm version',
      example: 'helm version\nhelm version --short\nhelm version --template="{{ .Version }}"',
      tags: ['version', '版本', '客户端', '集群']
    },
    {
      cmd: 'helm env',
      title: '查看环境变量',
      cat: '查看与调试',
      desc: '列出 Helm 使用的配置目录、缓存路径和仓库配置文件位置，排查环境问题。',
      usage: 'helm env',
      example: 'helm env\nhelm env HELM_REPOSITORY_CONFIG\nhelm env HELM_CACHE_HOME',
      tags: ['env', '环境变量', '配置路径', '缓存']
    },
    {
      cmd: 'helm plugin list',
      title: '查看已装插件',
      cat: '查看与调试',
      desc: '列出已安装的 Helm 插件，如 diff、secrets、cm-push 等扩展能力。',
      usage: 'helm plugin list',
      example: 'helm plugin list\nhelm plugin install https://github.com/databus23/helm-diff\nhelm plugin update diff',
      tags: ['plugin', '插件', '扩展', 'diff']
    },
    {
      cmd: 'helm package',
      title: '打包 Chart',
      cat: '打包发布',
      desc: '把 Chart 目录打成 tgz 包，输出到当前目录或指定目录，发布前必备。',
      usage: 'helm package <chart-dir>',
      example: 'helm package ./charts/app\nhelm package ./charts/app -d ./dist\nhelm package ./charts/app --sign --key my-key',
      tags: ['package', '打包', 'tgz', 'chart']
    },
    {
      cmd: 'helm package --version',
      title: '打包时指定版本',
      cat: '打包发布',
      desc: '覆盖 Chart.yaml 中的 version 字段，常用于 CI 中按流水线号生成版本。',
      usage: 'helm package <chart-dir> --version <semver>',
      example: 'helm package ./charts/app --version 1.2.3\nhelm package ./charts/app --version 0.1.0-${CI_PIPELINE_ID}',
      tags: ['package', 'version', '版本', 'CI']
    },
    {
      cmd: 'helm package --app-version',
      title: '指定应用版本',
      cat: '打包发布',
      desc: '覆盖 appVersion，通常填业务镜像或应用的版本，与 Chart 版本分开管理。',
      usage: 'helm package <chart-dir> --app-version <ver>',
      example: 'helm package ./charts/app --app-version 2.4.0\nhelm package ./charts/app --version 1.2.3 --app-version 2.4.0',
      tags: ['package', 'appVersion', '应用版本', '发布']
    },
    {
      cmd: 'helm push',
      title: '推送 Chart 到 OCI 仓库',
      cat: '打包发布',
      desc: '把 tgz 包推送到支持 OCI 的镜像仓库，如 Harbor、ACR、ECR。',
      usage: 'helm push <chart.tgz> oci://<registry>/<path>',
      example: 'helm push app-1.2.3.tgz oci://registry.example.com/charts\nhelm push app-1.2.3.tgz oci://harbor.example.com/library --plain-http',
      tags: ['push', 'OCI', '镜像仓库', '发布']
    },
    {
      cmd: 'helm registry login',
      title: '登录 OCI 仓库',
      cat: '打包发布',
      desc: '向 OCI 仓库认证，推送或拉取私有 Chart 前执行。',
      usage: 'helm registry login <registry>',
      example: 'helm registry login registry.example.com\nhelm registry login registry.example.com -u user -p pass\necho $TOKEN | helm registry login registry.example.com -u user --password-stdin',
      tags: ['registry', 'login', '认证', 'OCI']
    },
    {
      cmd: 'helm template',
      title: '本地渲染模板',
      cat: '模板渲染',
      desc: '在本地把 Chart 渲染成 YAML 输出，不连接集群，适合审阅和配合 kubectl 部署。',
      usage: 'helm template <release> <chart>',
      example: 'helm template my-app ./charts/app\nhelm template my-app ./charts/app -n prod\nhelm template my-app ./charts/app > rendered.yaml',
      tags: ['template', '渲染', 'yaml', '本地']
    },
    {
      cmd: 'helm template -f',
      title: '带 values 渲染',
      cat: '模板渲染',
      desc: '用自定义 values 文件渲染，提前验证配置改动会生成什么清单。',
      usage: 'helm template <release> <chart> -f <values.yaml>',
      example: 'helm template my-app ./charts/app -f values-prod.yaml\nhelm template my-app ./charts/app -f values.yaml --set image.tag=dev',
      tags: ['template', 'values', '渲染', '预览']
    },
    {
      cmd: 'helm template --show-only',
      title: '只渲染指定文件',
      cat: '模板渲染',
      desc: '只输出某个模板文件的结果，调试单个资源时避免输出整份清单。',
      usage: 'helm template <release> <chart> --show-only <path>',
      example: 'helm template my-app ./charts/app --show-only templates/deployment.yaml\nhelm template my-app ./charts/app --show-only templates/service.yaml',
      tags: ['show-only', 'template', '单文件', '调试']
    },
    {
      cmd: 'helm lint',
      title: '检查 Chart',
      cat: '模板渲染',
      desc: '校验 Chart 结构与模板语法，发现缺失字段、错误引用等问题。',
      usage: 'helm lint <chart-dir>',
      example: 'helm lint ./charts/app\nhelm lint ./charts/app -f values-prod.yaml\nhelm lint ./charts/app --strict',
      tags: ['lint', '检查', '语法', 'chart']
    },
    {
      cmd: 'helm lint --strict',
      title: '严格检查',
      cat: '模板渲染',
      desc: '把警告也视为失败，适合在 CI 中强制保持 Chart 质量。',
      usage: 'helm lint <chart-dir> --strict',
      example: 'helm lint ./charts/app --strict\nhelm lint ./charts/app --strict -f values-prod.yaml',
      tags: ['lint', 'strict', 'CI', '警告']
    },
    {
      cmd: 'helm upgrade --install --dry-run',
      title: '试运行升级',
      cat: '模板渲染',
      desc: '完整走一遍升级流程但不落库，配合 --debug 查看渲染结果和合并后的 values。',
      usage: 'helm upgrade --install <release> <chart> --dry-run --debug',
      example: 'helm upgrade --install my-app ./charts/app --dry-run --debug\nhelm upgrade my-app ./charts/app --dry-run=server -f values-prod.yaml',
      tags: ['dry-run', 'debug', '升级', '预览']
    },
    {
      cmd: 'helm dependency update',
      title: '更新依赖',
      cat: '依赖管理',
      desc: '根据 Chart.yaml 的 dependencies 重新解析并下载依赖到 charts 目录，同时更新 Chart.lock。',
      usage: 'helm dependency update <chart-dir>',
      example: 'helm dependency update ./charts/app\nhelm dependency update ./charts/app --skip-refresh',
      tags: ['dependency', 'update', '依赖', 'Chart.lock']
    },
    {
      cmd: 'helm dependency build',
      title: '按锁文件构建依赖',
      cat: '依赖管理',
      desc: '严格按 Chart.lock 重建依赖，保证 CI 与本地使用完全一致的版本。',
      usage: 'helm dependency build <chart-dir>',
      example: 'helm dependency build ./charts/app\nhelm dependency build ./charts/app --verify',
      tags: ['dependency', 'build', 'Chart.lock', '可重复']
    },
    {
      cmd: 'helm dependency list',
      title: '列出依赖',
      cat: '依赖管理',
      desc: '显示 Chart 声明的依赖、版本要求和当前状态，确认是否已下载。',
      usage: 'helm dependency list <chart-dir>',
      example: 'helm dependency list ./charts/app\nhelm dependency list ./charts/app -o json',
      tags: ['dependency', 'list', '依赖', '状态']
    },
    {
      cmd: 'helm show chart',
      title: '查看 Chart 元信息',
      cat: '依赖管理',
      desc: '输出 Chart.yaml 内容，了解版本、appVersion、维护者等信息。',
      usage: 'helm show chart <chart>',
      example: 'helm show chart bitnami/nginx\nhelm show chart ./charts/app',
      tags: ['show', 'chart', 'Chart.yaml', '元信息']
    },
    {
      cmd: 'helm show values',
      title: '查看默认 values',
      cat: '依赖管理',
      desc: '输出 Chart 的默认 values.yaml，是编写自定义覆盖配置的依据。',
      usage: 'helm show values <chart>',
      example: 'helm show values bitnami/postgresql > default-values.yaml\nhelm show values ./charts/app',
      tags: ['show', 'values', '默认值', '参考']
    },
    {
      cmd: 'helm show readme',
      title: '查看 Chart README',
      cat: '依赖管理',
      desc: '输出 Chart 自带的 README，通常包含参数说明和使用示例。',
      usage: 'helm show readme <chart>',
      example: 'helm show readme bitnami/redis\nhelm show readme ./charts/app',
      tags: ['show', 'readme', '文档', '参数']
    },
    {
      cmd: 'helm show crds',
      title: '查看 CRD 定义',
      cat: '依赖管理',
      desc: '输出 Chart 携带的 CustomResourceDefinition，安装 Operator 类 Chart 前可先审阅。',
      usage: 'helm show crds <chart>',
      example: 'helm show crds bitnami/prometheus-operator\nhelm show crds ./charts/operator',
      tags: ['show', 'crds', 'CRD', 'Operator']
    },
    {
      cmd: 'helm create',
      title: '创建 Chart 骨架',
      cat: '依赖管理',
      desc: '生成标准 Chart 目录结构，包含 Chart.yaml、values.yaml 和常用模板，作为自研 Chart 的起点。',
      usage: 'helm create <name>',
      example: 'helm create my-chart\nhelm create ./charts/my-app\nls my-chart/templates',
      tags: ['create', '脚手架', 'Chart.yaml', '模板']
    },
    {
      cmd: 'helm --kube-context',
      title: '指定集群上下文',
      cat: '配置',
      desc: '选择 kubeconfig 中的 context，避免在多集群环境下操作错目标。',
      usage: 'helm <command> --kube-context <context>',
      example: 'helm list --kube-context prod-cluster\nhelm upgrade my-app ./charts/app --kube-context staging',
      tags: ['kube-context', '多集群', 'context', 'kubeconfig']
    },
    {
      cmd: 'helm --kubeconfig',
      title: '指定 kubeconfig 文件',
      cat: '配置',
      desc: '使用非默认位置的 kubeconfig，适合临时切换凭据或在 CI 中挂载配置。',
      usage: 'helm <command> --kubeconfig <path>',
      example: 'helm list --kubeconfig ~/.kube/prod.yaml\nhelm install my-app ./charts/app --kubeconfig ./ci-kubeconfig',
      tags: ['kubeconfig', '凭据', 'CI', '集群']
    },
    {
      cmd: 'helm --namespace',
      title: '全局指定命名空间',
      cat: '配置',
      desc: '多数子命令都支持 -n 指定命名空间，也可用 HELM_NAMESPACE 环境变量统一设置。',
      usage: 'helm <command> -n <namespace>',
      example: 'helm list -n prod\nhelm status my-app -n prod\nexport HELM_NAMESPACE=prod\nhelm list',
      tags: ['namespace', 'HELM_NAMESPACE', '命名空间', '全局']
    },
    {
      cmd: 'helm --set-string',
      title: '强制字符串类型',
      cat: '配置',
      desc: '把值按字符串处理，避免版本号、端口等被解析成数字或布尔值。',
      usage: 'helm install <release> <chart> --set-string key=value',
      example: 'helm install my-app ./charts/app --set-string image.tag=1.20\nhelm upgrade my-app ./charts/app --set-string app.version=01',
      tags: ['set-string', '字符串', '类型', '版本号']
    },
    {
      cmd: 'helm --set-file',
      title: '从文件读取值',
      cat: '配置',
      desc: '把文件内容作为某个配置项的值，常用于注入证书、脚本或大段文本。',
      usage: 'helm install <release> <chart> --set-file key=path',
      example: 'helm install my-app ./charts/app --set-file tls.crt=./server.crt\nhelm upgrade my-app ./charts/app --set-file config=./app.conf',
      tags: ['set-file', '文件', '证书', '注入']
    },
    {
      cmd: 'helm upgrade -f',
      title: '升级时加载 values',
      cat: '配置',
      desc: '升级使用新的 values 文件，多个文件按顺序合并，后者优先。',
      usage: 'helm upgrade <release> <chart> -f <file>',
      example: 'helm upgrade my-app ./charts/app -f values-prod.yaml\nhelm upgrade my-app ./charts/app -f values.yaml -f values-prod.yaml',
      tags: ['upgrade', '-f', 'values', '合并']
    },
    {
      cmd: 'values.yaml 覆盖片段',
      title: '常用 values 覆盖',
      cat: '常见片段',
      desc: '典型的自定义 values 写法，覆盖镜像、副本数、资源限制和 ingress，按需删减。',
      usage: '# values-prod.yaml',
      example: 'image:\n  repository: registry.example.com/app\n  tag: "1.2.3"\n  pullPolicy: IfNotPresent\n\nreplicaCount: 3\n\nresources:\n  requests:\n    cpu: 100m\n    memory: 128Mi\n  limits:\n    cpu: 500m\n    memory: 512Mi\n\ningress:\n  enabled: true\n  hosts:\n    - host: app.example.com\n      paths:\n        - path: /\n          pathType: Prefix',
      tags: ['values', '覆盖', 'image', 'resources', 'ingress']
    },
    {
      cmd: 'Chart.yaml 片段',
      title: 'Chart 元数据模板',
      cat: '常见片段',
      desc: 'Chart.yaml 的核心字段，包含 apiVersion、版本、应用版本和依赖声明。',
      usage: '# Chart.yaml',
      example: 'apiVersion: v2\nname: my-app\ndescription: A demo application\nversion: 1.2.3\nappVersion: "2.4.0"\ntype: application\n\ndependencies:\n  - name: postgresql\n    version: 15.x.x\n    repository: https://charts.bitnami.com/bitnami\n    condition: postgresql.enabled',
      tags: ['Chart.yaml', 'apiVersion', 'dependencies', '元数据']
    },
    {
      cmd: 'helm upgrade --install --atomic --wait',
      title: '生产部署组合',
      cat: '常见片段',
      desc: '幂等安装、等待就绪、失败自动回滚，生产 CI/CD 中推荐的完整部署命令。',
      usage: 'helm upgrade --install <release> <chart> --atomic --wait',
      example: 'helm upgrade --install my-app ./charts/app \\\n  -n prod --create-namespace \\\n  -f values-prod.yaml \\\n  --atomic --wait --timeout 10m',
      tags: ['atomic', 'wait', '生产', 'CI', '部署']
    },
    {
      cmd: 'helm template | kubectl apply',
      title: '渲染后交给 kubectl',
      cat: '常见片段',
      desc: '用 Helm 只做模板渲染，再由 kubectl 应用，适合 GitOps 或需要额外处理的场景。',
      usage: 'helm template <release> <chart> | kubectl apply -f -',
      example: 'helm template my-app ./charts/app -n prod | kubectl apply -f -\n\n# 先看差异\nhelm template my-app ./charts/app | kubectl diff -f -',
      tags: ['template', 'kubectl', 'GitOps', 'apply']
    },
    {
      cmd: 'helm get values --all',
      title: '导出完整 values',
      cat: '常见片段',
      desc: '导出包含默认值在内的全部 values，便于复制成新的覆盖文件或做配置对比。',
      usage: 'helm get values <release> --all',
      example: 'helm get values my-app --all -o yaml > all-values.yaml\nhelm get values my-app --all | yq ".image.tag"',
      tags: ['get', 'values', 'all', '导出', '对比']
    },
    {
      cmd: 'helm rollback 0',
      title: '回到初始版本',
      cat: '常见片段',
      desc: '把 release 回滚到第一个 revision，用于彻底撤销后续所有变更。',
      usage: 'helm rollback <release> 0',
      example: 'helm rollback my-app 0\nhelm history my-app\nhelm rollback my-app 1 --wait',
      tags: ['rollback', '初始版本', '撤销', 'revision']
    },
    {
      cmd: 'helm search repo --versions',
      title: '搜索所有可用版本',
      cat: '仓库',
      desc: '默认只显示最新版本，--versions 列出仓库中该 Chart 的全部版本，便于回退或锁定版本。',
      usage: 'helm search repo <keyword> --versions',
      example: 'helm repo update\nhelm search repo nginx --versions\nhelm search repo bitnami/redis --versions | head\n\n# 只看某个大版本\nhelm search repo nginx --versions | grep 1.2',
      tags: ['search', 'versions', '版本', '仓库']
    },
    {
      cmd: 'helm install --generate-name',
      title: '自动生成 release 名',
      cat: '安装升级',
      desc: '省略 release 名让 Helm 自动生成（chart 名加时间戳），适合临时测试环境。',
      usage: 'helm install <chart> --generate-name',
      example: 'helm install bitnami/nginx --generate-name\nhelm install ./charts/app --generate-name --namespace dev\nhelm list --short',
      tags: ['generate-name', 'release', '临时', 'install']
    },
    {
      cmd: 'helm install --wait',
      title: '等待资源就绪',
      cat: '安装升级',
      desc: '等所有 Pod、Service 等进入 Ready 才返回，失败会超时；适合脚本中串行部署。',
      usage: 'helm install <release> <chart> --wait',
      example: 'helm install my-app ./charts/app --wait\nhelm install my-app ./charts/app --wait --timeout 10m\nhelm status my-app',
      tags: ['wait', '就绪', 'install', '部署']
    },
    {
      cmd: 'helm install --atomic',
      title: '失败自动回滚安装',
      cat: '安装升级',
      desc: '隐含 --wait，安装失败时自动卸载本次 release，避免留下半成品；常与 --timeout 搭配。',
      usage: 'helm install <release> <chart> --atomic',
      example: 'helm install my-app ./charts/app --atomic\nhelm install my-app ./charts/app --atomic --timeout 10m\nhelm list --all',
      tags: ['atomic', '回滚', 'install', '失败']
    },
    {
      cmd: 'helm install --timeout',
      title: '设置安装超时',
      cat: '安装升级',
      desc: '控制等待 Kubernetes 资源就绪的最长时间，默认 5m；大镜像或慢集群要调大。',
      usage: 'helm install <release> <chart> --timeout <duration>',
      example: 'helm install my-app ./charts/app --wait --timeout 10m\nhelm install my-app ./charts/app --atomic --timeout 15m',
      tags: ['timeout', '超时', 'install', 'wait']
    },
    {
      cmd: 'helm install --version',
      title: '安装指定 Chart 版本',
      cat: '安装升级',
      desc: '锁定 Chart 版本，避免仓库更新后安装到不兼容的新版本；版本号来自 helm search repo --versions。',
      usage: 'helm install <release> <chart> --version <ver>',
      example: 'helm search repo bitnami/nginx --versions\nhelm install web bitnami/nginx --version 15.4.2\nhelm install web bitnami/nginx --version "^15.0.0"',
      tags: ['version', '版本', 'install', '锁定']
    },
    {
      cmd: 'helm upgrade --reuse-values',
      title: '复用上次的 values',
      cat: '安装升级',
      desc: '以现有 release 的 values 为基线，只合并本次 --set/-f 的改动；不传它会用 Chart 默认值重算。',
      usage: 'helm upgrade <release> <chart> --reuse-values',
      example: 'helm upgrade my-app ./charts/app --reuse-values\nhelm upgrade my-app ./charts/app --reuse-values --set image.tag=1.3.0\nhelm get values my-app',
      tags: ['reuse-values', 'values', 'upgrade', '合并']
    },
    {
      cmd: 'helm upgrade --reset-values',
      title: '重置为 Chart 默认值',
      cat: '安装升级',
      desc: '丢弃历史 values，改为 Chart 默认值加本次传入值，用于清理误加的配置残留。',
      usage: 'helm upgrade <release> <chart> --reset-values',
      example: 'helm upgrade my-app ./charts/app --reset-values\nhelm upgrade my-app ./charts/app --reset-values -f values-prod.yaml\nhelm get values my-app',
      tags: ['reset-values', 'values', 'upgrade', '重置']
    },
    {
      cmd: 'helm upgrade --set',
      title: '升级时覆盖值',
      cat: '安装升级',
      desc: '升级时临时覆盖配置，嵌套键用点号、数组用索引；需要保留旧值请加 --reuse-values。',
      usage: 'helm upgrade <release> <chart> --set key=value',
      example: 'helm upgrade my-app ./charts/app --set image.tag=1.3.0\nhelm upgrade my-app ./charts/app --reuse-values --set replicaCount=4\nhelm upgrade my-app ./charts/app --set ingress.hosts[0].host=demo.local',
      tags: ['--set', '覆盖', 'upgrade', 'values']
    },
    {
      cmd: 'helm get metadata',
      title: '查看 release 元数据',
      cat: '查看与调试',
      desc: '输出 name、chart、version、appVersion、revision、状态等结构化信息，比 helm status 更精简。',
      usage: 'helm get metadata <release>',
      example: 'helm get metadata my-app\nhelm get metadata my-app -o json\nhelm list --all --output json',
      tags: ['metadata', '元数据', 'release', 'revision']
    },
    {
      cmd: 'helm template --debug',
      title: '调试模板渲染',
      cat: '模板渲染',
      desc: '输出渲染后的 YAML 并打印模板错误详情，找不到变量或渲染失败时定位问题最快。',
      usage: 'helm template <release> <chart> --debug',
      example: 'helm template my-app ./charts/app --debug\nhelm template my-app ./charts/app --debug --show-only templates/deployment.yaml\nhelm template my-app ./charts/app --debug -f values-dev.yaml',
      tags: ['template', 'debug', '渲染', '排查']
    },
    {
      cmd: 'helm pull',
      title: '下载 Chart 包',
      cat: '打包发布',
      desc: '从仓库把 .tgz 拉到本地，可解包审阅；--untar 直接展开，--version 指定版本。',
      usage: 'helm pull <chart> [--untar]',
      example: 'helm pull bitnami/nginx\nhelm pull bitnami/nginx --version 15.4.2 --untar\nhelm pull ./charts/app --untardir ./tmp',
      tags: ['pull', '下载', 'chart', 'tgz']
    },
    {
      cmd: 'helm verify',
      title: '校验 Chart 签名',
      cat: '打包发布',
      desc: '用 provenance 文件校验 Chart 来源与完整性，需要 .tgz 与 .prov 同名同目录，且已导入签名者公钥。',
      usage: 'helm verify <chart.tgz>',
      example: 'helm verify ./charts/app-1.0.0.tgz\nhelm verify ./charts/app-1.0.0.tgz --keyring ~/.gnupg/pubring.gpg\nhelm pull bitnami/nginx --prov',
      tags: ['verify', '签名', 'provenance', '安全']
    },
    {
      cmd: 'helm test',
      title: '运行 Chart 测试',
      cat: '查看与调试',
      desc: '执行 Chart 中 templates/tests 下的测试 Pod（如连通性检查），--logs 输出其日志，--cleanup 结束后删除。',
      usage: 'helm test <release> [--logs]',
      example: 'helm test my-app\nhelm test my-app --logs\nhelm test my-app --cleanup\nhelm test my-app --timeout 5m',
      tags: ['test', '测试', 'release', '日志']
    },
    {
      cmd: 'helm show all',
      title: '查看 Chart 全部信息',
      cat: '依赖管理',
      desc: '一次输出 chart、values、readme、crds 等全部内容，快速了解一个陌生 Chart。',
      usage: 'helm show all <chart>',
      example: 'helm show all bitnami/nginx\nhelm show all ./charts/app\nhelm show all bitnami/nginx | head -100',
      tags: ['show', 'all', 'chart', '信息']
    },
    {
      cmd: 'helm registry logout',
      title: 'OCI 仓库登出',
      cat: '打包发布',
      desc: '清除 helm registry login 保存的 OCI 仓库凭据，共享机器或切换账号时使用。',
      usage: 'helm registry logout <host>',
      example: 'helm registry logout ghcr.io\nhelm registry logout registry.example.com\nhelm registry login ghcr.io -u user',
      tags: ['registry', 'logout', 'oci', '凭据']
    },
    {
      cmd: 'helm --create-namespace',
      title: '自动创建命名空间',
      cat: '配置',
      desc: 'install/upgrade 时若目标 namespace 不存在则自动创建，避免先手动 kubectl create namespace。',
      usage: 'helm install <release> <chart> -n <ns> --create-namespace',
      example: 'helm install my-app ./charts/app -n demo --create-namespace\nhelm upgrade --install my-app ./charts/app -n demo --create-namespace\nkubectl get ns demo',
      tags: ['create-namespace', 'namespace', 'install', '命名空间']
    },
    {
      cmd: 'helm --debug',
      title: '输出调试日志',
      cat: '配置',
      desc: '全局参数，打印与集群交互的详细请求和模板渲染信息，排查安装失败原因时最先加它。',
      usage: 'helm <command> --debug',
      example: 'helm install my-app ./charts/app --debug\nhelm upgrade my-app ./charts/app --debug --dry-run\nhelm status my-app --debug',
      tags: ['debug', '日志', '排查', '全局']
    },
    {
      cmd: 'helm --dry-run',
      title: '全局试运行参数',
      cat: '配置',
      desc: '全局 dry-run 开关，配合 install/upgrade/template 预览结果；=server 走服务端校验但仍不落库。',
      usage: 'helm <command> --dry-run',
      example: 'helm install my-app ./charts/app --dry-run\nhelm upgrade my-app ./charts/app --dry-run=server\nhelm uninstall my-app --dry-run',
      tags: ['dry-run', '试运行', '预览', '全局']
    }
  ];

  window.HelmData = { CATS: CATS, COMMANDS: COMMANDS };
})();
