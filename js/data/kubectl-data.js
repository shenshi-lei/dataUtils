/* kubectl.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 kubectl.js 之前载入，挂到 window.KubectlData。 */
(function () {
  'use strict';

  var CATS = [
    '全部', '集群与上下文', '资源查看', '创建与修改', '删除', '日志与排查',
    '扩缩容与滚动', '配置与密钥', '网络与服务', '存储', '调试与执行',
    '命名空间与权限', '常用片段'
  ];

  var COMMANDS = [
    {
      cmd: 'kubectl config get-contexts',
      title: '查看所有上下文',
      cat: '集群与上下文',
      desc: '列出 kubeconfig 中的集群、用户和命名空间上下文，带 * 的是当前上下文。',
      usage: 'kubectl config get-contexts',
      example: 'kubectl config get-contexts\nkubectl config get-contexts -o name\nkubectl config current-context',
      tags: ['context', '上下文', 'kubeconfig', '集群']
    },
    {
      cmd: 'kubectl config use-context',
      title: '切换上下文',
      cat: '集群与上下文',
      desc: '切换当前使用的集群/用户上下文。切换前务必确认目标环境，避免误操作生产。',
      usage: 'kubectl config use-context <name>',
      example: 'kubectl config use-context dev\nkubectl config use-context prod\nkubectl config current-context',
      tags: ['context', '切换', '环境', 'kubeconfig']
    },
    {
      cmd: 'kubectl config set-context',
      title: '修改上下文默认命名空间',
      cat: '集群与上下文',
      desc: '给当前上下文设置默认 namespace，之后命令可省略 -n。--current 表示修改当前上下文。',
      usage: 'kubectl config set-context --current --namespace=<ns>',
      example: 'kubectl config set-context --current --namespace=dev\nkubectl config view --minify --output "jsonpath={..namespace}"\nkubectl get pods',
      tags: ['namespace', 'context', '默认', '命名空间']
    },
    {
      cmd: 'kubectl config view',
      title: '查看 kubeconfig',
      cat: '集群与上下文',
      desc: '查看合并后的 kubeconfig。--minify 只看当前上下文；--raw 显示原始内容（含证书/令牌，注意安全）。',
      usage: 'kubectl config view [--minify]',
      example: 'kubectl config view\nkubectl config view --minify\nkubectl config view --minify -o jsonpath="{.clusters[0].cluster.server}"\nkubectl config view --raw',
      tags: ['kubeconfig', '配置', 'cluster', 'minify']
    },
    {
      cmd: 'kubectl cluster-info',
      title: '查看集群信息',
      cat: '集群与上下文',
      desc: '显示 API Server、DNS 等组件地址，验证当前是否能连上集群。',
      usage: 'kubectl cluster-info',
      example: 'kubectl cluster-info\nkubectl cluster-info dump\nkubectl version --short',
      tags: ['cluster', '集群', '连通性', '版本']
    },
    {
      cmd: 'kubectl get nodes',
      title: '查看节点',
      cat: '资源查看',
      desc: '列出集群节点及状态、角色、版本。节点 NotReady 时先看 describe 和 kubelet 日志。',
      usage: 'kubectl get nodes [-o wide]',
      example: 'kubectl get nodes\nkubectl get nodes -o wide\nkubectl describe node <node>\nkubectl top node',
      tags: ['node', '节点', '状态', '集群']
    },
    {
      cmd: 'kubectl get pods',
      title: '查看 Pod',
      cat: '资源查看',
      desc: '最常用命令。-o wide 看 IP/节点；-A 所有命名空间；-w 持续观察；-l 按标签筛选。',
      usage: 'kubectl get pods [-A] [-o wide] [-w] [-l app=x]',
      example: 'kubectl get pods\nkubectl get pods -A\nkubectl get pods -o wide\nkubectl get pods -l app=web\nkubectl get pods -w',
      tags: ['pod', '查看', '状态', '标签']
    },
    {
      cmd: 'kubectl get all',
      title: '查看常用资源',
      cat: '资源查看',
      desc: '列出当前命名空间下 Pod、Service、Deployment、ReplicaSet 等常用资源。',
      usage: 'kubectl get all [-n ns]',
      example: 'kubectl get all\nkubectl get all -n kube-system\nkubectl get all -A',
      tags: ['all', '资源', '概览', '命名空间']
    },
    {
      cmd: 'kubectl get <res> -o yaml',
      title: '输出 YAML/JSON',
      cat: '资源查看',
      desc: '查看资源完整定义，便于复制、修改或排查。可配合 jsonpath 精确取值。',
      usage: 'kubectl get <res> <name> -o yaml',
      example: 'kubectl get deploy web -o yaml\nkubectl get pod web-abc -o json\nkubectl get pod web-abc -o jsonpath="{.status.podIP}"\nkubectl get svc web -o yaml',
      tags: ['yaml', 'json', 'jsonpath', '定义']
    },
    {
      cmd: 'kubectl describe',
      title: '查看资源详情与事件',
      cat: '日志与排查',
      desc: '显示资源状态、配置和最近事件。Pod 启动失败时优先看 Events 和 Conditions。',
      usage: 'kubectl describe <res> <name>',
      example: 'kubectl describe pod web-abc\nkubectl describe deploy web\nkubectl describe node <node>\nkubectl describe svc web',
      tags: ['describe', '事件', '排查', '详情']
    },
    {
      cmd: 'kubectl logs',
      title: '查看 Pod 日志',
      cat: '日志与排查',
      desc: '-f 跟踪；--tail 只看末尾；-c 指定容器；--previous 看上次崩溃实例；--since 按时间过滤。',
      usage: 'kubectl logs <pod> [-f] [--tail=N] [-c container]',
      example: 'kubectl logs web-abc\nkubectl logs -f web-abc\nkubectl logs web-abc --tail=100\nkubectl logs web-abc -c sidecar\nkubectl logs web-abc --previous',
      tags: ['logs', '日志', '跟踪', '容器']
    },
    {
      cmd: 'kubectl logs -l',
      title: '按标签聚合日志',
      cat: '日志与排查',
      desc: '一次查看多个 Pod 的日志，--prefix 加 Pod 名前缀，--max-log-requests 控制并发。',
      usage: 'kubectl logs -l app=web --all-containers',
      example: 'kubectl logs -l app=web --tail=50\nkubectl logs -l app=web --prefix --all-containers\nkubectl logs -l app=web -f --max-log-requests=10',
      tags: ['logs', '标签', '聚合', '多Pod']
    },
    {
      cmd: 'kubectl exec -it',
      title: '进入容器',
      cat: '调试与执行',
      desc: '在 Pod 内执行命令或打开 shell。-- 后为容器内命令；-c 指定容器；-- sh 兼容无 bash 镜像。',
      usage: 'kubectl exec -it <pod> -- sh',
      example: 'kubectl exec -it web-abc -- sh\nkubectl exec -it web-abc -- bash\nkubectl exec -it web-abc -c sidecar -- sh\nkubectl exec web-abc -- env',
      tags: ['exec', 'shell', '容器', '调试']
    },
    {
      cmd: 'kubectl port-forward',
      title: '端口转发',
      cat: '网络与服务',
      desc: '把本地端口转发到 Pod 或 Service，便于本地调试。默认只监听 127.0.0.1。',
      usage: 'kubectl port-forward <pod|svc/name> LOCAL:REMOTE',
      example: 'kubectl port-forward pod/web-abc 8080:80\nkubectl port-forward svc/web 8080:80\nkubectl port-forward deploy/web 8080:80\nkubectl port-forward svc/web 8080:80 --address 0.0.0.0',
      tags: ['port-forward', '端口', '本地调试', 'service']
    },
    {
      cmd: 'kubectl cp',
      title: '在本地与容器间复制文件',
      cat: '调试与执行',
      desc: '类似 scp。容器需有 tar；-c 指定容器；路径含冒号时注意转义。',
      usage: 'kubectl cp <src> <pod>:<dst> [-c container]',
      example: 'kubectl cp ./config.yaml web-abc:/tmp/config.yaml\nkubectl cp web-abc:/var/log/app.log ./app.log\nkubectl cp ./data web-abc:/tmp/data -c sidecar',
      tags: ['cp', '复制', '文件', '容器']
    },
    {
      cmd: 'kubectl apply -f',
      title: '声明式创建/更新',
      cat: '创建与修改',
      desc: '按 YAML 声明式应用资源，存在则更新、不存在则创建。生产推荐配合 GitOps 使用。',
      usage: 'kubectl apply -f file.yaml',
      example: 'kubectl apply -f deploy.yaml\nkubectl apply -f ./manifests/\nkubectl apply -f https://example.com/app.yaml\nkubectl apply -f deploy.yaml --dry-run=server',
      tags: ['apply', '声明式', 'yaml', '更新']
    },
    {
      cmd: 'kubectl create -f',
      title: '命令式创建',
      cat: '创建与修改',
      desc: '只创建资源，已存在会报错。适合首次创建或生成模板。',
      usage: 'kubectl create -f file.yaml',
      example: 'kubectl create -f deploy.yaml\nkubectl create deployment web --image=nginx\nkubectl create namespace dev',
      tags: ['create', '创建', 'yaml', '命令式']
    },
    {
      cmd: 'kubectl replace -f',
      title: '替换资源',
      cat: '创建与修改',
      desc: '用文件整体替换现有资源，要求资源已存在。--force 可删除重建。',
      usage: 'kubectl replace -f file.yaml',
      example: 'kubectl replace -f deploy.yaml\nkubectl replace --force -f deploy.yaml',
      tags: ['replace', '替换', '更新', '强制']
    },
    {
      cmd: 'kubectl delete',
      title: '删除资源',
      cat: '删除',
      desc: '按名称或 -f 删除。--grace-period=0 --force 强制删除（可能残留），仅在卡住时使用。',
      usage: 'kubectl delete <res> <name> / -f file.yaml',
      example: 'kubectl delete pod web-abc\nkubectl delete -f deploy.yaml\nkubectl delete pods -l app=web\nkubectl delete pod web-abc --grace-period=0 --force',
      tags: ['delete', '删除', '资源', '强制']
    },
    {
      cmd: 'kubectl edit',
      title: '在线编辑资源',
      cat: '创建与修改',
      desc: '用编辑器直接修改资源，保存后立即生效。适合临时调整，长期变更应回写 YAML。',
      usage: 'kubectl edit <res> <name>',
      example: 'kubectl edit deploy web\nkubectl edit svc web\nEDITOR=vim kubectl edit deploy web',
      tags: ['edit', '编辑', '在线', '临时']
    },
    {
      cmd: 'kubectl patch',
      title: '局部修改资源',
      cat: '创建与修改',
      desc: '用 JSON Merge Patch、Strategic Merge Patch 或 JSON Patch 局部更新，适合脚本化修改。',
      usage: 'kubectl patch <res> <name> -p \'<json>\'',
      example: 'kubectl patch deploy web -p \'{"spec":{"replicas":3}}\'\nkubectl patch deploy web --type=merge -p \'{"spec":{"template":{"metadata":{"labels":{"v":"2"}}}}}\'\nkubectl patch deploy web --type=json -p \'[{"op":"replace","path":"/spec/replicas","value":2}]\'',
      tags: ['patch', '局部修改', 'json', 'merge']
    },
    {
      cmd: 'kubectl scale',
      title: '扩缩容',
      cat: '扩缩容与滚动',
      desc: '调整 Deployment/ReplicaSet/StatefulSet 副本数；--replicas=0 可临时停服。',
      usage: 'kubectl scale deploy <name> --replicas=N',
      example: 'kubectl scale deploy web --replicas=5\nkubectl scale deploy web --replicas=0\nkubectl scale --current-replicas=2 --replicas=4 deploy/web',
      tags: ['scale', '扩缩容', '副本', 'replicas']
    },
    {
      cmd: 'kubectl rollout status',
      title: '查看滚动发布状态',
      cat: '扩缩容与滚动',
      desc: '等待并显示 Deployment/DaemonSet/StatefulSet 发布进度，CI/CD 中常用。',
      usage: 'kubectl rollout status deploy/<name>',
      example: 'kubectl rollout status deploy/web\nkubectl rollout status deploy/web --timeout=120s\nkubectl rollout status ds/agent -n kube-system',
      tags: ['rollout', '发布', '状态', '部署']
    },
    {
      cmd: 'kubectl rollout restart',
      title: '滚动重启',
      cat: '扩缩容与滚动',
      desc: '触发一次滚动重启（更新 Pod 模板注解），不改变镜像和配置。',
      usage: 'kubectl rollout restart deploy/<name>',
      example: 'kubectl rollout restart deploy/web\nkubectl rollout restart deploy/web -n prod\nkubectl rollout status deploy/web',
      tags: ['rollout', '重启', '滚动', 'deploy']
    },
    {
      cmd: 'kubectl rollout undo',
      title: '回滚发布',
      cat: '扩缩容与滚动',
      desc: '回滚到上一个或指定修订版本；history 查看修订记录。',
      usage: 'kubectl rollout undo deploy/<name> [--to-revision=N]',
      example: 'kubectl rollout undo deploy/web\nkubectl rollout undo deploy/web --to-revision=2\nkubectl rollout history deploy/web',
      tags: ['rollout', '回滚', 'undo', '版本']
    },
    {
      cmd: 'kubectl set image',
      title: '更新镜像',
      cat: '扩缩容与滚动',
      desc: '直接更新容器镜像，触发滚动发布。--record 已弃用，可用 annotate 记录变更原因。',
      usage: 'kubectl set image deploy/<name> <container>=<image>',
      example: 'kubectl set image deploy/web web=nginx:1.25\nkubectl set image deploy/web web=registry.example.com/web:1.2.3\nkubectl annotate deploy/web kubernetes.io/change-cause="update image"',
      tags: ['set', 'image', '镜像', '发布']
    },
    {
      cmd: 'kubectl create namespace',
      title: '创建命名空间',
      cat: '命名空间与权限',
      desc: '创建命名空间用于环境或团队隔离。也可用 kubectl create ns 简写。',
      usage: 'kubectl create namespace <name>',
      example: 'kubectl create namespace dev\nkubectl create ns prod\nkubectl get ns\nkubectl delete ns dev',
      tags: ['namespace', '命名空间', '隔离', '创建']
    },
    {
      cmd: 'kubectl get ns',
      title: '查看命名空间',
      cat: '命名空间与权限',
      desc: '列出命名空间及状态。Terminating 卡住时需检查 finalizer 和残留资源。',
      usage: 'kubectl get namespaces',
      example: 'kubectl get ns\nkubectl get ns -o wide\nkubectl describe ns dev',
      tags: ['namespace', '命名空间', '状态', '查看']
    },
    {
      cmd: 'kubectl auth can-i',
      title: '检查权限',
      cat: '命名空间与权限',
      desc: '判断当前用户或指定 ServiceAccount 是否有某操作权限，排查 RBAC 很方便。',
      usage: 'kubectl auth can-i <verb> <resource> [-n ns]',
      example: 'kubectl auth can-i get pods\nkubectl auth can-i create deployments -n dev\nkubectl auth can-i "*" "*" --as=system:serviceaccount:dev:app\nkubectl auth can-i list secrets --as=alice',
      tags: ['auth', 'RBAC', '权限', 'can-i']
    },
    {
      cmd: 'kubectl create secret generic',
      title: '创建 Secret',
      cat: '配置与密钥',
      desc: '从字面值或文件创建 Secret。--dry-run=client -o yaml 可生成模板。注意 Secret 只是 base64，不是加密。',
      usage: 'kubectl create secret generic <name> --from-literal=k=v',
      example: 'kubectl create secret generic db --from-literal=user=app --from-literal=pass=secret\nkubectl create secret generic tls --from-file=cert.pem --from-file=key.pem\nkubectl create secret generic db --from-literal=user=app --dry-run=client -o yaml > secret.yaml',
      tags: ['secret', '密钥', '配置', 'base64']
    },
    {
      cmd: 'kubectl create configmap',
      title: '创建 ConfigMap',
      cat: '配置与密钥',
      desc: '从字面值、文件或目录创建配置。--from-env-file 读取 .env 风格文件。',
      usage: 'kubectl create configmap <name> --from-literal=k=v',
      example: 'kubectl create configmap app --from-literal=LOG_LEVEL=info\nkubectl create configmap app --from-file=config.yaml\nkubectl create configmap app --from-env-file=.env\nkubectl create configmap app --from-file=conf.d/',
      tags: ['configmap', '配置', 'env', '文件']
    },
    {
      cmd: 'kubectl get secret -o jsonpath',
      title: '读取 Secret 值',
      cat: '配置与密钥',
      desc: 'Secret 的 data 是 base64，需要解码。jsonpath 取字段后接 base64 -d。',
      usage: 'kubectl get secret <name> -o jsonpath="{.data.key}" | base64 -d',
      example: 'kubectl get secret db -o jsonpath="{.data.password}" | base64 -d\nkubectl get secret db -o jsonpath="{.data.password}" | base64 -d; echo\nkubectl get secret db -o yaml',
      tags: ['secret', 'jsonpath', 'base64', '解码']
    },
    {
      cmd: 'kubectl get events',
      title: '查看事件',
      cat: '日志与排查',
      desc: '按时间排序查看集群事件，排查调度失败、镜像拉取失败、探针失败等。',
      usage: 'kubectl get events [--sort-by=.lastTimestamp]',
      example: 'kubectl get events\nkubectl get events --sort-by=.lastTimestamp\nkubectl get events -A --field-selector type=Warning\nkubectl get events -w',
      tags: ['events', '事件', '排查', 'Warning']
    },
    {
      cmd: 'kubectl top',
      title: '查看资源使用',
      cat: '日志与排查',
      desc: '查看 Node/Pod 的 CPU 和内存使用，需要 metrics-server。',
      usage: 'kubectl top pod|node',
      example: 'kubectl top node\nkubectl top pod\nkubectl top pod -A --sort-by=memory\nkubectl top pod -l app=web --containers',
      tags: ['top', 'CPU', '内存', 'metrics']
    },
    {
      cmd: 'kubectl api-resources',
      title: '查看可用资源类型',
      cat: '资源查看',
      desc: '列出集群支持的资源、简写、是否命名空间级和 API 组。',
      usage: 'kubectl api-resources',
      example: 'kubectl api-resources\nkubectl api-resources --namespaced=true\nkubectl api-resources --api-group=apps\nkubectl api-versions',
      tags: ['api-resources', '资源类型', 'CRD', 'API']
    },
    {
      cmd: 'kubectl explain',
      title: '查看字段说明',
      cat: '资源查看',
      desc: '解释资源字段含义和类型，写 YAML 时的内置文档。--recursive 递归展开。',
      usage: 'kubectl explain <resource>.<field>',
      example: 'kubectl explain pod\nkubectl explain pod.spec.containers\nkubectl explain deploy.spec.strategy --recursive\nkubectl explain ingress.spec.rules.http.paths',
      tags: ['explain', '字段', '文档', 'yaml']
    },
    {
      cmd: 'kubectl diff',
      title: '预览变更',
      cat: '创建与修改',
      desc: '比较文件与集群现有资源差异，apply 前先看会改什么。',
      usage: 'kubectl diff -f file.yaml',
      example: 'kubectl diff -f deploy.yaml\nkubectl diff -f ./manifests/',
      tags: ['diff', '变更', '预览', 'apply']
    },
    {
      cmd: 'kubectl apply --dry-run=server',
      title: '服务端预演',
      cat: '创建与修改',
      desc: '把请求发给 API Server 做校验但不持久化，能发现准入控制和字段问题。',
      usage: 'kubectl apply -f file.yaml --dry-run=server',
      example: 'kubectl apply -f deploy.yaml --dry-run=server\nkubectl create -f deploy.yaml --dry-run=server -o yaml',
      tags: ['dry-run', '预演', '校验', 'server']
    },
    {
      cmd: 'kubectl wait',
      title: '等待资源状态',
      cat: '常用片段',
      desc: '等待资源达到指定条件，CI/CD 中等待 Pod 就绪或资源删除完成。',
      usage: 'kubectl wait --for=condition=Ready <res>/<name> --timeout=60s',
      example: 'kubectl wait --for=condition=Ready pod/web-abc --timeout=60s\nkubectl wait --for=condition=Available deploy/web --timeout=120s\nkubectl wait --for=delete pod/web-abc --timeout=60s',
      tags: ['wait', '等待', 'Ready', 'CI']
    },
    {
      cmd: 'kubectl label',
      title: '打标签',
      cat: '创建与修改',
      desc: '给资源添加/修改/删除标签，标签是 Service、Deployment 选择 Pod 的依据。--overwrite 覆盖。',
      usage: 'kubectl label <res> <name> key=value',
      example: 'kubectl label pod web-abc env=dev\nkubectl label deploy web version=1.2.0 --overwrite\nkubectl label pod web-abc env-\nkubectl get pods -l env=dev',
      tags: ['label', '标签', '选择器', 'selector']
    },
    {
      cmd: 'kubectl annotate',
      title: '添加注解',
      cat: '创建与修改',
      desc: '注解用于存放非标识性元数据，如变更原因、监控配置、Ingress 控制器参数。',
      usage: 'kubectl annotate <res> <name> key=value',
      example: 'kubectl annotate deploy/web kubernetes.io/change-cause="release 1.2.0"\nkubectl annotate ingress/web nginx.ingress.kubernetes.io/rewrite-target=/\nkubectl annotate pod/web-abc note-',
      tags: ['annotate', '注解', '元数据', 'ingress']
    },
    {
      cmd: 'kubectl cordon / drain / uncordon',
      title: '节点维护',
      cat: '扩缩容与滚动',
      desc: 'cordon 标记不可调度；drain 驱逐 Pod（可 --ignore-daemonsets）；uncordon 恢复调度。',
      usage: 'kubectl cordon <node> / drain <node>',
      example: 'kubectl cordon node-1\nkubectl drain node-1 --ignore-daemonsets --delete-emptydir-data\nkubectl uncordon node-1\nkubectl get nodes',
      tags: ['cordon', 'drain', '节点维护', '驱逐']
    },
    {
      cmd: 'kubectl proxy',
      title: '本地 API 代理',
      cat: '网络与服务',
      desc: '在本地启动到 API Server 的代理，便于用 curl 访问 API 或调试 Dashboard。',
      usage: 'kubectl proxy [--port=8001]',
      example: 'kubectl proxy\nkubectl proxy --port=8080 --address=127.0.0.1\ncurl http://127.0.0.1:8001/api/v1/namespaces/default/pods',
      tags: ['proxy', 'API', '本地', 'dashboard']
    },
    {
      cmd: 'kubectl debug',
      title: '调试 Pod/节点',
      cat: '调试与执行',
      desc: '给运行中的 Pod 注入临时容器，或创建节点调试 Pod。适合镜像缺少工具时排查。',
      usage: 'kubectl debug -it <pod> --image=busybox --target=<container>',
      example: 'kubectl debug -it web-abc --image=busybox:1.36 --target=web\nkubectl debug node/node-1 -it --image=busybox\nkubectl debug web-abc --copy-to=web-debug --image=busybox',
      tags: ['debug', '临时容器', '排查', '节点']
    },
    {
      cmd: 'kubectl kustomize',
      title: '渲染 Kustomize',
      cat: '常用片段',
      desc: '渲染 kustomization.yaml 生成最终 YAML，可先审查再 apply。',
      usage: 'kubectl kustomize <dir>',
      example: 'kubectl kustomize overlays/prod\nkubectl apply -k overlays/prod\nkubectl kustomize overlays/prod | less',
      tags: ['kustomize', '渲染', 'overlay', 'yaml']
    },
    {
      cmd: 'kubectl apply -k',
      title: '应用 Kustomize 目录',
      cat: '创建与修改',
      desc: '直接应用 kustomization 目录，等价于 kubectl kustomize | kubectl apply -f -。',
      usage: 'kubectl apply -k <dir>',
      example: 'kubectl apply -k overlays/dev\nkubectl apply -k overlays/prod --dry-run=server\nkubectl delete -k overlays/dev',
      tags: ['kustomize', 'apply', 'overlay', '部署']
    },
    {
      cmd: 'kubectl create deployment',
      title: '快速创建 Deployment',
      cat: '创建与修改',
      desc: '命令式创建 Deployment，适合临时验证；生产建议用 YAML 管理。',
      usage: 'kubectl create deployment <name> --image=<image>',
      example: 'kubectl create deployment web --image=nginx:1.25\nkubectl create deployment web --image=nginx --replicas=3\nkubectl create deployment web --image=nginx --dry-run=client -o yaml > deploy.yaml',
      tags: ['deployment', '创建', 'image', '临时']
    },
    {
      cmd: 'kubectl expose',
      title: '暴露 Service',
      cat: '网络与服务',
      desc: '为 Deployment/Pod 创建 Service，支持 ClusterIP、NodePort、LoadBalancer。',
      usage: 'kubectl expose deploy <name> --port=80 --target-port=8080',
      example: 'kubectl expose deploy web --port=80 --target-port=8080\nkubectl expose deploy web --type=NodePort --port=80\nkubectl expose deploy web --type=LoadBalancer --port=80 --name=web-lb\nkubectl get svc web',
      tags: ['service', 'expose', 'NodePort', 'LoadBalancer']
    },
    {
      cmd: 'kubectl run',
      title: '运行临时 Pod',
      cat: '调试与执行',
      desc: '快速启动临时 Pod 做网络/存储验证。--rm -it 用完即删。',
      usage: 'kubectl run <name> --image=<image> --rm -it -- sh',
      example: 'kubectl run tmp --image=busybox:1.36 --rm -it -- sh\nkubectl run curl --image=curlimages/curl --rm -it -- curl -s http://web\nkubectl run nginx --image=nginx --port=80',
      tags: ['run', '临时', 'Pod', '调试']
    },
    {
      cmd: 'kubectl get pods -l',
      title: '按标签筛选',
      cat: '常用片段',
      desc: '用标签选择器筛选资源，支持 =、!=、in、notin、exists。',
      usage: 'kubectl get pods -l "key=value"',
      example: 'kubectl get pods -l app=web\nkubectl get pods -l "env in (dev,test)"\nkubectl get pods -l "app=web,tier!=cache"\nkubectl get pods -l "canary"',
      tags: ['label', 'selector', '筛选', '标签']
    },
    {
      cmd: 'kubectl get pods --field-selector',
      title: '按字段筛选',
      cat: '常用片段',
      desc: '按资源字段筛选，如 status.phase、spec.nodeName，比标签更底层。',
      usage: 'kubectl get pods --field-selector key=value',
      example: 'kubectl get pods --field-selector status.phase=Running\nkubectl get pods --field-selector spec.nodeName=node-1\nkubectl get events --field-selector type=Warning\nkubectl get pods --field-selector status.phase!=Running',
      tags: ['field-selector', '字段', '筛选', '状态']
    },
    {
      cmd: 'kubectl completion',
      title: '生成命令补全',
      cat: '常用片段',
      desc: '生成 bash/zsh/fish/powershell 补全脚本，提升输入效率。',
      usage: 'kubectl completion bash',
      example: 'source <(kubectl completion bash)\nkubectl completion zsh > "${fpath[1]}/_kubectl"\nkubectl completion powershell | Out-String | Invoke-Expression\nkubectl completion fish | source',
      tags: ['completion', '补全', 'shell', '效率']
    },
    {
      cmd: 'kubectl config rename-context',
      title: '重命名上下文',
      cat: '集群与上下文',
      desc: '把上下文改成更易读的名字，避免误切环境。',
      usage: 'kubectl config rename-context <old> <new>',
      example: 'kubectl config rename-context old-name prod\nkubectl config get-contexts',
      tags: ['context', '重命名', 'kubeconfig', '环境']
    },
    {
      cmd: 'kubectl get pvc',
      title: '查看 PVC',
      cat: '存储',
      desc: '查看 PersistentVolumeClaim 状态。Pending 通常表示没有匹配的 PV 或 StorageClass 供给失败。',
      usage: 'kubectl get pvc [-n ns]',
      example: 'kubectl get pvc\nkubectl get pvc -A\nkubectl get pvc -o wide\nkubectl describe pvc data-app-0',
      tags: ['pvc', '存储', 'PersistentVolumeClaim', 'Pending']
    },
    {
      cmd: 'kubectl get pv',
      title: '查看 PV',
      cat: '存储',
      desc: '查看集群级 PersistentVolume 的容量、访问模式、回收策略与绑定状态。',
      usage: 'kubectl get pv',
      example: 'kubectl get pv\nkubectl get pv -o wide\nkubectl describe pv pvc-1234abcd\nkubectl get pv --sort-by=.spec.capacity.storage',
      tags: ['pv', '存储', 'PersistentVolume', '容量']
    },
    {
      cmd: 'kubectl get storageclass',
      title: '查看 StorageClass',
      cat: '存储',
      desc: '列出可用的存储类及默认标记，动态供给 PVC 时按 StorageClass 创建 PV。',
      usage: 'kubectl get storageclass',
      example: 'kubectl get storageclass\nkubectl get sc\nkubectl describe sc standard\nkubectl get sc -o yaml',
      tags: ['storageclass', 'sc', '存储类', '动态供给']
    },
    {
      cmd: 'kubectl describe pvc',
      title: '排查 PVC 绑定问题',
      cat: '存储',
      desc: '查看 PVC 的 Events、绑定的 PV、容量和访问模式，是排查存储挂载失败的第一步。',
      usage: 'kubectl describe pvc <name>',
      example: 'kubectl describe pvc data-app-0\nkubectl get events --field-selector involvedObject.name=data-app-0\nkubectl get pod web-abc -o yaml | grep -A5 volumes',
      tags: ['pvc', 'describe', '排查', '存储']
    },
    {
      cmd: 'kubectl delete pod',
      title: '删除 Pod',
      cat: '删除',
      desc: '删除指定 Pod；若由 Deployment 管理会自动重建。--grace-period=0 --force 仅在卡死时使用。',
      usage: 'kubectl delete pod <name> [-n ns]',
      example: 'kubectl delete pod web-abc\nkubectl delete pod web-abc -n dev\nkubectl delete pod web-abc --grace-period=0 --force',
      tags: ['delete', 'pod', '删除', '重建']
    },
    {
      cmd: 'kubectl delete deployment',
      title: '删除 Deployment',
      cat: '删除',
      desc: '删除 Deployment 及其管理的 ReplicaSet 和 Pod。默认级联删除，--cascade=orphan 可保留 Pod。',
      usage: 'kubectl delete deployment <name>',
      example: 'kubectl delete deployment web\nkubectl delete deploy web -n dev\nkubectl delete deploy web --cascade=orphan',
      tags: ['delete', 'deployment', '级联', '删除']
    },
    {
      cmd: 'kubectl delete -f',
      title: '按文件删除资源',
      cat: '删除',
      desc: '删除 YAML 中定义的所有资源，适合清理整套清单。删除前可用 diff 或 dry-run 确认。',
      usage: 'kubectl delete -f file.yaml',
      example: 'kubectl delete -f deploy.yaml\nkubectl delete -f ./manifests/\nkubectl delete -f deploy.yaml --dry-run=server',
      tags: ['delete', 'yaml', '清单', '批量']
    },
    {
      cmd: 'kubectl delete --all',
      title: '删除某类全部资源',
      cat: '删除',
      desc: '删除命名空间内某类资源的所有实例，风险极高，务必配合 -n 和 --dry-run 确认。',
      usage: 'kubectl delete <res> --all [-n ns]',
      example: 'kubectl delete pods --all -n dev\nkubectl delete deploy --all -n dev\nkubectl delete pods --all -n dev --dry-run=server',
      tags: ['delete', 'all', '批量', '危险']
    },
    {
      cmd: 'kubectl delete namespace',
      title: '删除命名空间',
      cat: '删除',
      desc: '删除命名空间会级联删除其中所有资源，操作不可逆；Terminating 卡住时需排查 finalizer。',
      usage: 'kubectl delete namespace <name>',
      example: 'kubectl delete namespace dev\nkubectl delete ns dev --wait=false\nkubectl get ns dev -o json | grep finalizers',
      tags: ['delete', 'namespace', '级联', '危险']
    },
    {
      cmd: 'kubectl delete pvc',
      title: '删除 PVC',
      cat: '删除',
      desc: '删除 PersistentVolumeClaim；是否连带删除 PV 取决于 reclaimPolicy。删除前确认数据已备份。',
      usage: 'kubectl delete pvc <name> [-n ns]',
      example: 'kubectl delete pvc data-app-0\nkubectl delete pvc data-app-0 -n dev\nkubectl get pv',
      tags: ['delete', 'pvc', '存储', '数据']
    },
    {
      cmd: 'kubectl get pods -o wide',
      title: '查看 Pod 详细信息',
      cat: '资源查看',
      desc: '在默认列基础上显示 Pod IP、所在节点、镜像等，排查调度和网络时常用。',
      usage: 'kubectl get pods -o wide',
      example: 'kubectl get pods -o wide\nkubectl get pods -A -o wide\nkubectl get pods -o wide --sort-by=.spec.nodeName',
      tags: ['pod', 'wide', 'IP', '节点']
    },
    {
      cmd: 'kubectl get -A',
      title: '查看所有命名空间',
      cat: '资源查看',
      desc: '-A/--all-namespaces 跨命名空间列出资源，适合快速定位分布在多个 ns 中的对象。',
      usage: 'kubectl get <res> -A',
      example: 'kubectl get pods -A\nkubectl get deploy -A\nkubectl get svc -A',
      tags: ['all-namespaces', 'A', '跨命名空间', '查看']
    },
    {
      cmd: 'kubectl get -w',
      title: '持续观察资源变化',
      cat: '资源查看',
      desc: '-w/--watch 持续输出资源变化，类似 tail -f，按 Ctrl+C 退出。',
      usage: 'kubectl get <res> -w',
      example: 'kubectl get pods -w\nkubectl get pods -n dev -w\nkubectl get events -w',
      tags: ['watch', 'w', '持续', '变化']
    },
    {
      cmd: 'kubectl get -o jsonpath',
      title: '用 jsonpath 提取字段',
      cat: '资源查看',
      desc: '按 jsonpath 表达式提取资源字段，适合脚本取值；range 可遍历列表。',
      usage: 'kubectl get <res> -o jsonpath="{...}"',
      example: 'kubectl get pod web-abc -o jsonpath="{.status.podIP}"\nkubectl get pods -o jsonpath="{.items[*].metadata.name}"\nkubectl get node node-1 -o jsonpath="{.status.nodeInfo.kubeletVersion}"',
      tags: ['jsonpath', '字段', '提取', '脚本']
    },
    {
      cmd: 'kubectl get --show-labels',
      title: '显示资源标签',
      cat: '资源查看',
      desc: '在输出中附加 LABELS 列，快速查看 Pod/节点标签，便于编写选择器。',
      usage: 'kubectl get <res> --show-labels',
      example: 'kubectl get pods --show-labels\nkubectl get nodes --show-labels\nkubectl get pods -L app,env',
      tags: ['labels', '标签', 'show-labels', '选择器']
    },
    {
      cmd: 'kubectl logs --previous',
      title: '查看上次容器日志',
      cat: '日志与排查',
      desc: '读取容器上一次崩溃实例的日志，排查 CrashLoopBackOff 时非常关键。',
      usage: 'kubectl logs <pod> --previous [-c container]',
      example: 'kubectl logs web-abc --previous\nkubectl logs web-abc -c sidecar --previous\nkubectl logs web-abc -p --tail=200',
      tags: ['logs', 'previous', '崩溃', '排查']
    },
    {
      cmd: 'kubectl logs -f --tail',
      title: '跟踪末尾日志',
      cat: '日志与排查',
      desc: '先输出末尾 N 行再持续跟踪新增日志，日常排障最常用组合。',
      usage: 'kubectl logs -f <pod> --tail=N',
      example: 'kubectl logs -f web-abc --tail=100\nkubectl logs -f web-abc --tail=50 -c app\nkubectl logs -f -l app=web --tail=20 --prefix',
      tags: ['logs', 'follow', 'tail', '跟踪']
    },
    {
      cmd: 'kubectl logs --since',
      title: '按时间过滤日志',
      cat: '日志与排查',
      desc: '只显示指定时间之后的日志，支持 10m、1h 或 RFC3339 时间戳。',
      usage: 'kubectl logs <pod> --since=10m',
      example: 'kubectl logs web-abc --since=10m\nkubectl logs web-abc --since=1h --tail=200\nkubectl logs web-abc --since-time="2026-01-01T00:00:00Z"',
      tags: ['logs', 'since', '时间', '过滤']
    },
    {
      cmd: 'kubectl events',
      title: '查看事件（新版命令）',
      cat: '日志与排查',
      desc: 'kubectl events 是独立事件命令，支持 --watch 和按资源过滤，比 get events 更灵活。',
      usage: 'kubectl events [--for <res>/<name>] [-w]',
      example: 'kubectl events\nkubectl events --for pod/web-abc\nkubectl events -A --types=Warning\nkubectl events -w',
      tags: ['events', '事件', 'watch', 'Warning']
    },
    {
      cmd: 'kubectl exec -- sh',
      title: '进入精简容器 shell',
      cat: '调试与执行',
      desc: '镜像没有 bash 时用 sh；-- 用于分隔 kubectl 参数与容器内命令。',
      usage: 'kubectl exec -it <pod> -- sh',
      example: 'kubectl exec -it web-abc -- sh\nkubectl exec -it web-abc -c app -- sh\nkubectl exec web-abc -- ls /app',
      tags: ['exec', 'sh', 'shell', '精简镜像']
    },
    {
      cmd: 'kubectl attach',
      title: '附加到运行中容器',
      cat: '调试与执行',
      desc: '附加到容器主进程的标准输入输出，类似 docker attach；退出时注意不要误杀进程。',
      usage: 'kubectl attach -it <pod> [-c container]',
      example: 'kubectl attach -it web-abc\nkubectl attach -it web-abc -c app\nkubectl attach web-abc',
      tags: ['attach', '附加', '容器', '标准输出']
    },
    {
      cmd: 'kubectl port-forward deployment',
      title: '转发 Deployment 端口',
      cat: '调试与执行',
      desc: '直接按 Deployment 名转发，kubectl 会自动选择其中一个 Pod，适合本地联调。',
      usage: 'kubectl port-forward deployment/<name> LOCAL:REMOTE',
      example: 'kubectl port-forward deployment/web 8080:80\nkubectl port-forward deploy/web 5000:5000 -n dev\nkubectl port-forward deploy/web 8080:80 --address 0.0.0.0',
      tags: ['port-forward', 'deployment', '端口', '调试']
    },
    {
      cmd: 'kubectl debug --image',
      title: '指定镜像调试',
      cat: '调试与执行',
      desc: '用指定镜像创建临时容器或调试 Pod，镜像可自带网络/排查工具。',
      usage: 'kubectl debug -it <pod> --image=<image> --target=<container>',
      example: 'kubectl debug -it web-abc --image=nicolaka/netshoot --target=app\nkubectl debug node/node-1 -it --image=busybox\nkubectl debug web-abc --image=busybox --copy-to=web-debug',
      tags: ['debug', 'image', '临时容器', 'netshoot']
    },
    {
      cmd: 'kubectl create deployment --image',
      title: '指定镜像创建 Deployment',
      cat: '创建与修改',
      desc: '命令式创建并指定镜像与副本数，可加 --dry-run=client -o yaml 导出模板。',
      usage: 'kubectl create deployment <name> --image=<image> [--replicas=N]',
      example: 'kubectl create deployment web --image=nginx:1.25\nkubectl create deployment api --image=my/api:1.0 --replicas=2\nkubectl create deployment web --image=nginx --dry-run=client -o yaml > deploy.yaml',
      tags: ['deployment', 'image', '创建', '模板']
    },
    {
      cmd: 'kubectl create job',
      title: '创建一次性 Job',
      cat: '创建与修改',
      desc: '从镜像创建一次性 Job，可用 --from=cronjob/<name> 手动触发已有 CronJob。',
      usage: 'kubectl create job <name> --image=<image>',
      example: 'kubectl create job backup --image=busybox -- sh -c "echo done"\nkubectl create job manual --from=cronjob/nightly\nkubectl get jobs',
      tags: ['job', '一次性', '任务', 'cronjob']
    },
    {
      cmd: 'kubectl create cronjob',
      title: '创建 CronJob',
      cat: '创建与修改',
      desc: '按 cron 表达式创建定时任务，--schedule 使用标准 5 段格式。',
      usage: 'kubectl create cronjob <name> --image=<image> --schedule="*/5 * * * *" -- <cmd>',
      example: 'kubectl create cronjob report --image=busybox --schedule="0 2 * * *" -- sh -c "date"\nkubectl get cronjob\nkubectl create job manual --from=cronjob/report',
      tags: ['cronjob', '定时', 'schedule', '任务']
    },
    {
      cmd: 'kubectl create secret docker-registry',
      title: '创建镜像仓库拉取凭证',
      cat: '创建与修改',
      desc: '生成 docker-registry 类型 Secret，供 Pod 的 imagePullSecrets 拉取私有镜像。',
      usage: 'kubectl create secret docker-registry <name> --docker-server=... --docker-username=... --docker-password=...',
      example: 'kubectl create secret docker-registry regcred --docker-server=registry.example.com --docker-username=user --docker-password=pass --docker-email=a@b.com\nkubectl get secret regcred\nkubectl create secret docker-registry regcred --docker-server=registry.example.com --docker-username=user --docker-password=pass --dry-run=client -o yaml',
      tags: ['secret', 'docker-registry', 'imagePullSecrets', '镜像']
    },
    {
      cmd: 'kubectl create secret tls',
      title: '创建 TLS Secret',
      cat: '创建与修改',
      desc: '从证书和私钥创建 kubernetes.io/tls 类型 Secret，供 Ingress 使用。',
      usage: 'kubectl create secret tls <name> --cert=<crt> --key=<key>',
      example: 'kubectl create secret tls web-tls --cert=tls.crt --key=tls.key\nkubectl create secret tls web-tls --cert=tls.crt --key=tls.key -n dev\nkubectl describe secret web-tls',
      tags: ['secret', 'tls', '证书', 'ingress']
    },
    {
      cmd: 'kubectl create configmap --from-file',
      title: '从文件创建 ConfigMap',
      cat: '创建与修改',
      desc: '把一个或多个文件内容写入 ConfigMap，key 默认取文件名；--from-file=key=path 可自定义。',
      usage: 'kubectl create configmap <name> --from-file=<file>',
      example: 'kubectl create configmap app --from-file=config.yaml\nkubectl create configmap app --from-file=app.conf=config/app.conf\nkubectl create configmap app --from-file=conf.d/',
      tags: ['configmap', 'from-file', '配置', '文件']
    },
    {
      cmd: 'kubectl expose deployment --type',
      title: '按类型暴露 Deployment',
      cat: '网络与服务',
      desc: '为 Deployment 创建 Service 并指定类型，NodePort 便于外部访问，LoadBalancer 依赖云厂商。',
      usage: 'kubectl expose deployment <name> --type=<ClusterIP|NodePort|LoadBalancer> --port=80',
      example: 'kubectl expose deployment web --type=ClusterIP --port=80 --target-port=8080\nkubectl expose deployment web --type=NodePort --port=80\nkubectl expose deployment web --type=LoadBalancer --port=80',
      tags: ['expose', 'service', 'NodePort', 'LoadBalancer']
    },
    {
      cmd: 'kubectl get svc',
      title: '查看 Service',
      cat: '网络与服务',
      desc: '查看 Service 的 ClusterIP、外部地址和端口映射，排查访问入口问题。',
      usage: 'kubectl get svc [-A] [-o wide]',
      example: 'kubectl get svc\nkubectl get svc -A\nkubectl get svc web -o wide\nkubectl describe svc web',
      tags: ['service', 'svc', '端口', '入口']
    },
    {
      cmd: 'kubectl get endpoints',
      title: '查看 Service 后端',
      cat: '网络与服务',
      desc: '查看 Service 关联的 Pod IP 和端口；Endpoints 为空通常表示选择器不匹配或 Pod 未就绪。',
      usage: 'kubectl get endpoints [<svc>]',
      example: 'kubectl get endpoints\nkubectl get endpoints web\nkubectl get endpointslices\nkubectl describe endpoints web',
      tags: ['endpoints', '后端', 'service', '选择器']
    },
    {
      cmd: 'kubectl get ingress',
      title: '查看 Ingress',
      cat: '网络与服务',
      desc: '查看 Ingress 的 host、path 和后端 Service，排查域名路由问题。',
      usage: 'kubectl get ingress [-A]',
      example: 'kubectl get ingress\nkubectl get ingress -A\nkubectl describe ingress web\nkubectl get ingress web -o yaml',
      tags: ['ingress', '路由', '域名', '入口']
    },
    {
      cmd: 'kubectl auth can-i --as',
      title: '模拟其他身份检查权限',
      cat: '命名空间与权限',
      desc: '以指定用户或 ServiceAccount 身份检查 RBAC 权限，定位越权或权限不足。',
      usage: 'kubectl auth can-i <verb> <res> --as=<user> [-n ns]',
      example: 'kubectl auth can-i get pods --as=alice\nkubectl auth can-i create deploy --as=system:serviceaccount:dev:app -n dev\nkubectl auth can-i "*" "*" --as=system:serviceaccount:dev:app',
      tags: ['auth', 'can-i', 'as', 'RBAC', 'ServiceAccount']
    },
    {
      cmd: 'kubectl auth reconcile',
      title: '修复 RBAC 资源',
      cat: '命名空间与权限',
      desc: '创建或修复 Role/ClusterRole/RoleBinding 等 RBAC 资源，自动补齐缺失规则。',
      usage: 'kubectl auth reconcile -f rbac.yaml [--remove-extra-permissions]',
      example: 'kubectl auth reconcile -f rbac.yaml\nkubectl auth reconcile -f rbac.yaml --dry-run=server\nkubectl auth reconcile -f rbac.yaml --remove-extra-permissions',
      tags: ['auth', 'reconcile', 'RBAC', '修复']
    },
    {
      cmd: 'kubectl create role',
      title: '创建 Role',
      cat: '命名空间与权限',
      desc: '创建命名空间级 Role，用 --verb 和 --resource 定义允许的操作。',
      usage: 'kubectl create role <name> --verb=<verbs> --resource=<resources>',
      example: 'kubectl create role pod-reader --verb=get,list,watch --resource=pods\nkubectl create role deploy-admin --verb=get,list,create,update --resource=deployments -n dev\nkubectl get role -n dev',
      tags: ['role', 'RBAC', '权限', '命名空间']
    },
    {
      cmd: 'kubectl create rolebinding',
      title: '绑定 Role 到主体',
      cat: '命名空间与权限',
      desc: '把 Role 或 ClusterRole 绑定到 User/Group/ServiceAccount，仅在命名空间内生效。',
      usage: 'kubectl create rolebinding <name> --role=<role> --user=<user> [-n ns]',
      example: 'kubectl create rolebinding read-pods --role=pod-reader --user=alice\nkubectl create rolebinding app-read --clusterrole=view --serviceaccount=dev:app -n dev\nkubectl get rolebinding -n dev',
      tags: ['rolebinding', 'RBAC', '绑定', 'ServiceAccount']
    },
    {
      cmd: 'kubectl create clusterrole',
      title: '创建 ClusterRole',
      cat: '命名空间与权限',
      desc: '创建集群级 ClusterRole，可授权跨命名空间资源或集群级资源。',
      usage: 'kubectl create clusterrole <name> --verb=<verbs> --resource=<resources>',
      example: 'kubectl create clusterrole node-reader --verb=get,list,watch --resource=nodes\nkubectl create clusterrole secret-reader --verb=get --resource=secrets\nkubectl get clusterrole node-reader',
      tags: ['clusterrole', 'RBAC', '集群', '权限']
    },
    {
      cmd: 'kubectl config set-credentials',
      title: '设置用户凭证',
      cat: '配置与密钥',
      desc: '在 kubeconfig 中新增或修改用户凭证，支持证书、token 或 exec 插件。',
      usage: 'kubectl config set-credentials <name> --token=<token>',
      example: 'kubectl config set-credentials alice --token=eyJhbGci...\nkubectl config set-credentials alice --username=u --password=p\nkubectl config set-credentials alice --client-certificate=client.crt --client-key=client.key',
      tags: ['config', 'credentials', 'kubeconfig', '凭证']
    },
    {
      cmd: 'kubectl config set-cluster',
      title: '设置集群信息',
      cat: '配置与密钥',
      desc: '在 kubeconfig 中新增或修改集群的 API Server 地址和证书配置。',
      usage: 'kubectl config set-cluster <name> --server=<url>',
      example: 'kubectl config set-cluster dev --server=https://10.0.0.1:6443\nkubectl config set-cluster dev --server=https://10.0.0.1:6443 --certificate-authority=ca.crt\nkubectl config set-cluster dev --server=https://10.0.0.1:6443 --insecure-skip-tls-verify=true',
      tags: ['config', 'cluster', 'kubeconfig', 'API']
    },
    {
      cmd: 'kubectl config delete-context',
      title: '删除上下文',
      cat: '配置与密钥',
      desc: '从 kubeconfig 删除不再使用的上下文，避免误切换环境。',
      usage: 'kubectl config delete-context <name>',
      example: 'kubectl config delete-context old-dev\nkubectl config get-contexts\nkubectl config delete-cluster old-dev',
      tags: ['config', 'context', '删除', 'kubeconfig']
    },
    {
      cmd: 'kubectl config current-context',
      title: '查看当前上下文',
      cat: '配置与密钥',
      desc: '输出当前使用的上下文名称，脚本中常用于校验目标环境。',
      usage: 'kubectl config current-context',
      example: 'kubectl config current-context\nkubectl config current-context | grep prod\nkubectl config view --minify',
      tags: ['config', 'current-context', '当前', '环境']
    },
    {
      cmd: 'kubectl rollout history',
      title: '查看发布历史',
      cat: '扩缩容与滚动',
      desc: '查看 Deployment 的修订历史；加 --revision=N 可看某版本的详细配置。',
      usage: 'kubectl rollout history deploy/<name> [--revision=N]',
      example: 'kubectl rollout history deploy/web\nkubectl rollout history deploy/web --revision=2\nkubectl rollout undo deploy/web --to-revision=1',
      tags: ['rollout', 'history', '历史', '版本']
    },
    {
      cmd: 'kubectl rollout pause / resume',
      title: '暂停与恢复发布',
      cat: '扩缩容与滚动',
      desc: 'pause 暂停滚动更新以便批量修改，确认后 resume 继续；暂停期间变更不会立即生效。',
      usage: 'kubectl rollout pause deploy/<name> | kubectl rollout resume deploy/<name>',
      example: 'kubectl rollout pause deploy/web\nkubectl set image deploy/web web=nginx:1.26\nkubectl rollout resume deploy/web\nkubectl rollout status deploy/web',
      tags: ['rollout', 'pause', 'resume', '发布']
    },
    {
      cmd: 'kubectl set resources',
      title: '设置资源请求与限制',
      cat: '扩缩容与滚动',
      desc: '更新容器的 requests/limits，触发滚动发布；注意 limit 低于实际用量会导致 OOMKilled。',
      usage: 'kubectl set resources deploy/<name> -c <container> --limits=cpu=...,memory=...',
      example: 'kubectl set resources deploy/web -c web --limits=cpu=500m,memory=512Mi\nkubectl set resources deploy/web -c web --requests=cpu=100m,memory=128Mi\nkubectl set resources deploy/web -c web --limits=cpu=1,memory=1Gi --requests=cpu=200m,memory=256Mi',
      tags: ['set', 'resources', 'CPU', '内存', 'limits']
    },
    {
      cmd: 'kubectl set env',
      title: '设置环境变量',
      cat: '扩缩容与滚动',
      desc: '更新容器环境变量并触发滚动发布；--from=configmap/secret 可批量注入，key- 可删除。',
      usage: 'kubectl set env deploy/<name> KEY=VALUE',
      example: 'kubectl set env deploy/web LOG_LEVEL=debug\nkubectl set env deploy/web --from=configmap/app-config\nkubectl set env deploy/web --from=secret/db --prefix=DB_\nkubectl set env deploy/web OLD_KEY-',
      tags: ['set', 'env', '环境变量', 'configmap']
    },
    {
      cmd: 'kubectl apply --server-side',
      title: '服务端应用',
      cat: '常用片段',
      desc: '由 API Server 执行 apply 计算差异，减少字段冲突，适合大型 CRD 与多人协作。',
      usage: 'kubectl apply -f file.yaml --server-side',
      example: 'kubectl apply -f deploy.yaml --server-side\nkubectl apply -f ./manifests/ --server-side\nkubectl apply -f deploy.yaml --server-side --force-conflicts',
      tags: ['apply', 'server-side', 'SSA', '冲突']
    },
    {
      cmd: 'kubectl explain --recursive',
      title: '递归展开字段说明',
      cat: '常用片段',
      desc: '递归显示某字段下所有子字段，快速了解完整 YAML 结构。',
      usage: 'kubectl explain <resource>.<field> --recursive',
      example: 'kubectl explain deploy.spec --recursive\nkubectl explain pod.spec.containers --recursive\nkubectl explain ingress.spec --recursive | less',
      tags: ['explain', 'recursive', '字段', '文档']
    },
    {
      cmd: 'kubectl api-versions',
      title: '查看 API 版本',
      cat: '常用片段',
      desc: '列出集群支持的 API 组和版本，编写 CRD 或 apiVersion 时确认可用版本。',
      usage: 'kubectl api-versions',
      example: 'kubectl api-versions\nkubectl api-versions | grep apps\nkubectl api-resources --api-group=apps',
      tags: ['api-versions', 'API', '版本', 'CRD']
    },
    {
      cmd: 'kubectl plugin list',
      title: '查看已安装插件',
      cat: '常用片段',
      desc: '列出 PATH 中可被 kubectl 识别的插件（kubectl-xxx），排查插件不生效。',
      usage: 'kubectl plugin list',
      example: 'kubectl plugin list\nkubectl plugin list --name-only\nkubectl krew list',
      tags: ['plugin', '插件', 'krew', '扩展']
    },
    {
      cmd: 'kubectl completion bash',
      title: '生成 bash 补全',
      cat: '常用片段',
      desc: '输出 bash 补全脚本，source 后即可 Tab 补全；zsh/fish/powershell 用法类似。',
      usage: 'kubectl completion bash',
      example: 'source <(kubectl completion bash)\necho "source <(kubectl completion bash)" >> ~/.bashrc\nkubectl completion zsh > "${fpath[1]}/_kubectl"',
      tags: ['completion', 'bash', '补全', '效率']
    },
    {
      cmd: 'kubectl logs --tail',
      title: '只看末尾日志',
      cat: '日志与排查',
      desc: '不持续跟踪，只取最后 N 行；排查崩溃前的输出最快，配合 --previous 可查看上次容器实例。',
      usage: 'kubectl logs <pod> --tail=N',
      example: 'kubectl logs web-abc --tail=100\nkubectl logs web-abc --tail=200 -c app\nkubectl logs web-abc --tail=50 --previous\nkubectl logs -l app=web --tail=20 --prefix',
      tags: ['logs', 'tail', '末尾', '排查']
    },
    {
      cmd: 'kubectl taint',
      title: '管理节点污点',
      cat: '扩缩容与滚动',
      desc: '给节点打污点，阻止不容忍它的 Pod 调度；NoSchedule 影响新调度，NoExecute 还会驱逐已有 Pod。',
      usage: 'kubectl taint nodes <node> key=value:effect',
      example: 'kubectl taint nodes node1 gpu=true:NoSchedule\nkubectl describe node node1 | grep Taints\n\n# 移除污点（末尾加 -）\nkubectl taint nodes node1 gpu=true:NoSchedule-\nkubectl taint nodes node1 dedicated-',
      tags: ['taint', '污点', '调度', '节点']
    },
    {
      cmd: 'kubectl auth whoami',
      title: '查看当前身份',
      cat: '命名空间与权限',
      desc: '显示当前请求被认证为哪个用户/组，排查 403 时先确认身份是否与预期一致。',
      usage: 'kubectl auth whoami',
      example: 'kubectl auth whoami\nkubectl auth whoami -o yaml\nkubectl auth whoami --as system:serviceaccount:dev:builder',
      tags: ['whoami', '身份', '认证', '权限']
    }
  ];

  window.KubectlData = { CATS: CATS, COMMANDS: COMMANDS };
})();
