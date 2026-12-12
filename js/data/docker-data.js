/* docker.js 的命令数据：独立成文件，随工具脚本按需加载。
 * 由工具清单的 extra 字段在 docker.js 之前载入，挂到 window.DockerData。 */
(function () {
  'use strict';

  var CATS = ['全部', '镜像', '容器', '卷', '网络', 'Compose', '系统', '日志', '构建', '清理', '导出导入', '注册表'];

  var COMMANDS = [
    {
      cmd: 'docker version',
      title: '查看 Docker 版本',
      cat: '系统',
      desc: '显示客户端与服务端（Docker Engine）的版本信息，用于确认安装与版本兼容性。',
      usage: 'docker version [选项]',
      example: 'docker version\n# 查看客户端与服务端版本\n\ndocker version --format "{{.Server.Version}}"\n# 只输出服务端版本号\n\ndocker version --format \'{{.Client.Version}}\'\n# 只输出客户端版本',
      opts: '--format, -f: Go 模板格式化输出，如 {{.Server.Version}}\n--client: 只显示客户端版本信息\n--server: 只显示服务端版本信息',
      tags: ['版本', '客户端', '服务端', 'engine']
    },
    {
      cmd: 'docker info',
      title: '查看 Docker 系统信息',
      cat: '系统',
      desc: '显示 Docker 引擎的详细信息，如容器/镜像数量、存储驱动、内核信息、运行时等。',
      usage: 'docker info [选项]',
      example: 'docker info\n# 查看完整系统信息\n\ndocker info --format "{{.ServerVersion}}"\n# 提取服务端版本\n\ndocker info --format \'Containers={{.Containers}} Images={{.Images}}\'\n# 只提取关心的字段',
      opts: '--format, -f: Go 模板格式化输出指定字段，如 {{.ServerVersion}}\n--help: 查看全部可用字段与选项',
      tags: ['信息', '系统', '存储', '驱动']
    },
    {
      cmd: 'docker pull',
      title: '拉取镜像',
      cat: '镜像',
      desc: '从镜像仓库（如 Docker Hub）拉取镜像。可指定标签（tag），不写默认是 latest。',
      usage: 'docker pull [选项] 镜像[:标签]',
      example: 'docker pull nginx\n# 拉取 nginx:latest\n\ndocker pull nginx:1.25\n# 拉取指定标签\n\ndocker pull registry.example.com/app:1.0\n# 拉取私有仓库镜像\n\ndocker pull --platform linux/arm64 nginx\n# 拉取指定架构镜像（如 Apple Silicon / ARM 服务器）',
      opts: '--all-tags, -a: 拉取仓库中所有标签\n--platform: 拉取指定平台镜像，如 linux/arm64\n--quiet, -q: 静默模式，不显示下载进度\n镜像[:标签]: 目标镜像，省略标签默认 latest',
      tags: ['拉取', '下载', '镜像', 'registry']
    },
    {
      cmd: 'docker images',
      title: '列出本地镜像',
      cat: '镜像',
      desc: '列出本机已存在的镜像，可按名称过滤并查看大小、标签与创建时间。',
      usage: 'docker images [选项] [仓库[:标签]]',
      example: 'docker images\n# 列出全部本地镜像\n\ndocker images nginx\n# 过滤 nginx 相关镜像\n\ndocker images --format "table {{.Repository}}\\t{{.Tag}}\\t{{.Size}}"\n# 自定义格式输出\n\ndocker images -q\n# 只输出镜像 ID，便于脚本处理\n\ndocker image ls\n# 新式写法，与 docker images 等价\n\ndocker images --digests\n# 显示镜像摘要，便于核对多架构镜像',
      opts: '-a, --all: 显示所有镜像，包括中间层镜像\n-q, --quiet: 只输出镜像 ID，便于脚本处理\n--digests: 显示镜像摘要\n-f, --filter: 过滤条件，如 dangling=true\n--format: Go 模板格式化输出，如 table {{.Repository}}\\t{{.Tag}}\n--no-trunc: 不截断输出内容\n[仓库[:标签]]: 只列出匹配的镜像',
      tags: ['列表', '镜像', '查看']
    },
    {
      cmd: 'docker rmi',
      title: '删除镜像',
      cat: '镜像',
      desc: '删除本地镜像。若有容器正在使用该镜像，需先删除容器或使用 -f 强制（不推荐）。',
      usage: 'docker rmi [选项] 镜像 [镜像...]',
      example: 'docker rmi nginx:1.25\n# 删除指定镜像\n\ndocker rmi $(docker images -q)\n# 删除全部镜像（谨慎）\n\ndocker rmi -f <image_id>\n# 强制删除（谨慎）\n\ndocker image rm nginx:1.25\n# 新式写法，与 docker rmi 等价',
      opts: '-f, --force: 强制删除，即使有容器正在使用（不推荐）\n--no-prune: 不清理悬空的父镜像层\n镜像 [镜像...]: 镜像名、标签或 ID，可多个',
      tags: ['删除', '镜像', '移除']
    },
    {
      cmd: 'docker tag',
      title: '为镜像打标签',
      cat: '镜像',
      desc: '给本地镜像添加一个新的标签，通常用于准备推送到远程仓库。',
      usage: 'docker tag 源镜像[:标签] 目标镜像[:标签]',
      example: 'docker tag myapp:latest myrepo/myapp:v1.0\n# 打新标签\n\ndocker tag myapp:latest registry.example.com/team/myapp:dev\n# 准备推送到私有仓库',
      opts: '源镜像[:标签]: 已存在的本地镜像\n目标镜像[:标签]: 要创建的新标签，仓库名可与源不同\n说明: 打标签不会复制镜像数据，只是新增引用',
      tags: ['标签', 'tag', '镜像', '推送']
    },
    {
      cmd: 'docker push',
      title: '推送镜像到仓库',
      cat: '镜像',
      desc: '将本地镜像推送到镜像仓库（需先 docker login 并打好对应标签）。',
      usage: 'docker push [选项] 镜像[:标签]',
      example: 'docker login\n# 登录仓库\n\ndocker push myrepo/myapp:v1.0\n# 推送镜像\n\ndocker push registry.example.com/team/myapp:dev',
      opts: '--all-tags, -a: 推送仓库中所有标签\n--disable-content-trust: 跳过内容信任签名推送\n镜像[:标签]: 要推送的镜像，需与仓库地址匹配',
      tags: ['推送', '上传', '仓库', 'registry']
    },
    {
      cmd: 'docker build',
      title: '构建镜像',
      cat: '构建',
      desc: '根据 Dockerfile 构建镜像。常用 -t 指定名称标签，. 表示当前目录为构建上下文。',
      usage: 'docker build [选项] 路径',
      example: 'docker build -t myapp:latest .\n# 在当前目录构建并打标签\n\ndocker build -f Dockerfile.dev -t myapp:dev .\n# 指定 Dockerfile\n\ndocker build --no-cache -t myapp:latest .\n# 不使用缓存重新构建\n\ndocker build --pull -t myapp:latest .\n# 构建前先拉取最新基础镜像，避免用到过期层\n\ndocker build -q -t myapp:latest .\n# 静默构建，只输出镜像 ID',
      opts: '-t, --tag: 镜像名称与标签，可多次指定\n-f, --file: 指定 Dockerfile 路径\n--no-cache: 不使用构建缓存\n--pull: 构建前先拉取最新基础镜像\n-q, --quiet: 静默构建，只输出镜像 ID\n--build-arg KEY=VALUE: 向 Dockerfile 的 ARG 传值\n--target 阶段名: 多阶段构建到指定阶段停止\n--platform 平台: 指定目标平台，如 linux/arm64\n--network 网络: RUN 指令使用的网络\n--label KEY=VALUE: 为镜像添加元数据标签\n--secret id=名称,src=文件: 构建时挂载密钥，不进入镜像层\n路径 | URL: 构建上下文目录（通常为 .）或 Git 仓库地址',
      tags: ['构建', 'build', 'Dockerfile', '镜像']
    },
    {
      cmd: 'docker run',
      title: '创建并启动容器',
      cat: '容器',
      desc: '基于镜像创建并启动一个容器。常用 -d 后台运行、-p 端口映射、-v 挂载卷、--name 命名。',
      usage: 'docker run [选项] 镜像 [命令]',
      example: 'docker run hello-world\n# 运行测试镜像\n\ndocker run -d --name web -p 8080:80 nginx\n# 后台运行并映射端口\n\ndocker run -it --rm ubuntu bash\n# 交互式运行，退出后删除容器\n\ndocker run -d -v D:\\data:/data --name app myapp:latest\n# 挂载主机目录到容器（Windows 路径需注意）\n\ndocker run -d -P nginx\n# 把镜像声明的所有端口自动映射到主机随机端口',
      opts: '-d, --detach: 后台运行容器，返回容器 ID\n-it: -i 保持标准输入、-t 分配伪终端，交互 shell 常用\n--rm: 容器退出后自动删除\n--name 名称: 指定容器名，主机内必须唯一\n-p, --publish 宿主:容器: 端口映射，可多次\n-P, --publish-all: 自动映射所有 EXPOSE 端口到随机端口\n-v, --volume 宿主:容器[:ro]: 挂载目录或卷\n--mount type=...,source=...,target=...: 更明确的挂载写法\n-e, --env KEY=VALUE: 设置环境变量，可多次\n--env-file 文件: 从文件批量读取环境变量\n--network 网络: 加入指定网络\n--restart 策略: no / on-failure[:N] / always / unless-stopped\n-w, --workdir 目录: 容器内工作目录\n-u, --user 用户: 以指定用户或 UID:GID 运行\n--entrypoint 可执行文件: 覆盖镜像 ENTRYPOINT\n--memory 限制: 内存上限，如 512m、1g\n--cpus 核数: CPU 核数上限，如 1.5\n--privileged: 赋予特权，隔离性降低\n--shm-size 大小: /dev/shm 容量\n--health-cmd "命令": 自定义健康检查\n--add-host 主机名:IP: 追加 hosts 记录\n镜像[:标签]: 要运行的镜像\n[命令] [参数...]: 覆盖镜像默认启动命令',
      tags: ['运行', '启动', '容器', 'run', '端口', '挂载']
    },
    {
      cmd: 'docker ps',
      title: '查看容器列表',
      cat: '容器',
      desc: '列出容器。默认只显示运行中的容器，使用 -a 可查看全部（含已停止）。',
      usage: 'docker ps [选项]',
      example: 'docker ps\n# 查看运行中的容器\n\ndocker ps -a\n# 查看全部容器（含已停止）\n\ndocker ps -q\n# 只输出容器 ID\n\ndocker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"\n\ndocker ps -l\n# 查看最近创建的一个容器\n\ndocker ps --filter "name=web" --format "table {{.Names}}\\t{{.Status}}"\n# 按名称过滤容器\n\ndocker ps --filter "status=exited"\n# 只看已退出的容器',
      opts: '-a, --all: 显示所有容器，含已停止\n-q, --quiet: 只输出容器 ID\n-l, --latest: 只显示最近创建的一个容器\n-n N: 显示最近创建的 N 个容器\n-f, --filter 条件: 过滤，如 name=web、status=exited\n--format 模板: 自定义输出列\n--no-trunc: 不截断输出\n-s, --size: 显示容器文件大小',
      tags: ['列表', '容器', '查看', 'ps']
    },
    {
      cmd: 'docker start / stop / restart',
      title: '启动/停止/重启容器',
      cat: '容器',
      desc: '管理已存在容器的运行状态。start 启动已停止的容器，stop 发送 SIGTERM 后停止，restart 相当于先停后启。',
      usage: 'docker start 容器 | docker stop 容器 | docker restart 容器',
      example: 'docker start web\n# 启动名为 web 的容器\n\ndocker stop web\n# 停止容器\n\ndocker restart web\n# 重启容器\n\ndocker stop $(docker ps -q)\n# 停止所有运行中的容器（谨慎）\n\ndocker start -a -i web\n# 启动已停止的容器并附加到前台交互终端\n\ndocker restart -t 5 web\n# 重启前等待 5 秒再发送 SIGTERM',
      opts: '容器: 容器名或 ID，可指定多个\n-a, --attach（start）: 启动并附加到容器输出\n-i, --interactive（start）: 保持标准输入打开\n-t, --time N（stop/restart）: 发送 SIGKILL 前等待秒数，默认 10\ndocker start ...: 启动已停止的容器\ndocker stop ...: 优雅停止（先 SIGTERM）\ndocker restart ...: 先停止再启动',
      tags: ['启动', '停止', '重启', '容器']
    },
    {
      cmd: 'docker rm',
      title: '删除容器',
      cat: '容器',
      desc: '删除已停止的容器。运行中的容器需先停止，或使用 -f 强制删除（谨慎）。',
      usage: 'docker rm [选项] 容器 [容器...]',
      example: 'docker rm web\n# 删除已停止的容器\n\ndocker rm -f web\n# 强制删除（即使在运行）\n\ndocker rm $(docker ps -aq)\n# 删除全部容器（谨慎）\n\ndocker rm -v web\n# 删除容器的同时删除其挂载的匿名卷',
      opts: '-f, --force: 强制删除运行中的容器（谨慎）\n-v, --volumes: 同时删除容器挂载的匿名卷\n容器 [容器...]: 容器名或 ID，可多个',
      tags: ['删除', '容器', '移除']
    },
    {
      cmd: 'docker exec',
      title: '在运行容器中执行命令',
      cat: '容器',
      desc: '在正在运行的容器里执行命令，常用于进入 shell 调试。-it 用于交互式终端。',
      usage: 'docker exec [选项] 容器 命令 [参数...]',
      example: 'docker exec -it web sh\n# 进入容器的 shell（Alpine 常用 sh）\n\ndocker exec -it web bash\n# 进入 bash（部分镜像支持）\n\ndocker exec web ls /app\n# 在容器中执行单条命令\n\ndocker exec -it -w /app web sh\n# 进入容器并指定工作目录\n\ndocker exec -e DEBUG=1 web env\n# 临时传入环境变量后执行命令\n\ndocker exec -it web /bin/sh -c \'ls -la /app && pwd\'\n# 用 shell 执行多条命令',
      opts: '-i, --interactive: 保持标准输入打开\n-t, --tty: 分配伪终端\n-it: 两者合用，进入交互式 shell\n-u, --user 用户: 以指定用户或 UID 执行\n-w, --workdir 目录: 指定容器内工作目录\n-e, --env KEY=VALUE: 临时设置环境变量\n-T: 不分配 TTY，适合脚本非交互执行\n-d, --detach: 后台执行命令\n容器: 目标容器名或 ID\n命令 [参数...]: 容器内要执行的命令',
      tags: ['执行', '进入', 'shell', 'bash', '调试']
    },
    {
      cmd: 'docker logs',
      title: '查看容器日志',
      cat: '日志',
      desc: '查看容器的标准输出/错误日志。-f 可持续跟随输出，适合排查问题。',
      usage: 'docker logs [选项] 容器',
      example: 'docker logs web\n# 查看全部日志\n\ndocker logs -f web\n# 持续跟随日志\n\ndocker logs --tail 100 web\n# 只看最后 100 行\n\ndocker logs -t web\n# 显示时间戳\n\ndocker logs --tail 100 -f web\n# 跟随日志，并从最后 100 行开始显示\n\ndocker logs --details web\n# 显示日志附带信息（环境变量、标签等）',
      opts: '-f, --follow: 持续跟随日志输出\n--tail N: 只显示最后 N 行\n-t, --timestamps: 显示时间戳\n--since 时间: 只显示该时间之后的日志\n--until 时间: 只显示该时间之前的日志\n--details: 显示日志附加信息（标签、环境变量）\n容器: 目标容器名或 ID',
      tags: ['日志', '查看', 'follow', '排查']
    },
    {
      cmd: 'docker inspect',
      title: '查看对象详细信息',
      cat: '系统',
      desc: '以 JSON 格式输出容器/镜像/网络/卷等的详细元数据，适合脚本化或排查配置。',
      usage: 'docker inspect [选项] 名称|ID [名称|ID...]',
      example: 'docker inspect web\n# 查看容器详情\n\ndocker inspect --format "{{.NetworkSettings.IPAddress}}" web\n# 提取 IP 地址\n\ndocker inspect nginx:latest\n# 查看镜像详情\n\ndocker inspect -f \'{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}\' web\n# 只提取容器 IP 地址\n\ndocker inspect --type=image nginx:latest\n# 明确按镜像类型解析，避免名称冲突',
      opts: '-f, --format 模板: 提取指定字段，如 {{.State.Status}}\n--type 类型: 限定对象类型 container/image/network/volume\n-s, --size: 额外显示容器文件系统大小\n名称|ID [名称|ID...]: 容器、镜像、网络、卷等对象',
      tags: ['详情', 'inspect', 'JSON', '元数据']
    },
    {
      cmd: 'docker cp',
      title: '容器与主机之间复制文件',
      cat: '容器',
      desc: '在容器和宿主机之间复制文件/目录。注意容器内路径写法是 容器名:路径。',
      usage: 'docker cp 源 目标',
      example: 'docker cp web:/app/log.txt .\\log.txt\n# 从容器复制到主机（Windows）\n\ndocker cp .\\config.json web:/app/config.json\n# 从主机复制到容器\n\ndocker cp -a web:/app ./backup\n# 保留文件权限与时间戳复制目录\n\ndocker cp web:/app/. ./backup/\n# 复制目录内容到主机目录（不含目录本身）',
      opts: '-a, --archive: 归档模式，保留 uid/gid 与权限\n-L, --follow-link: 跟随宿主机符号链接\n容器:路径: 容器内路径的固定写法\n源 目标: 一端为主机路径、另一端为 容器名:路径',
      tags: ['复制', '文件', 'cp', '传输']
    },
    {
      cmd: 'docker volume ls',
      title: '列出数据卷',
      cat: '卷',
      desc: '列出 Docker 管理的数据卷。数据卷用于持久化容器数据，独立于容器生命周期。',
      usage: 'docker volume ls [选项]',
      example: 'docker volume ls\n# 列出全部数据卷\n\ndocker volume inspect myvol\n# 查看数据卷详情\n\ndocker volume ls -q\n# 只输出卷名\n\ndocker volume ls --filter "dangling=true"\n# 列出没有被任何容器使用的卷',
      opts: '-q, --quiet: 只输出卷名\n-f, --filter 条件: 过滤，如 dangling=true\n--format 模板: 自定义输出格式',
      tags: ['卷', 'volume', '列表', '持久化']
    },
    {
      cmd: 'docker volume create / rm',
      title: '创建或删除数据卷',
      cat: '卷',
      desc: '创建新的命名卷，或删除不再使用的卷。删除前确保没有容器在使用。',
      usage: 'docker volume create 名称 | docker volume rm 名称',
      example: 'docker volume create appdata\n# 创建数据卷\n\ndocker volume rm appdata\n# 删除数据卷（需未被使用）\n\ndocker volume rm -f appdata\n# 强制删除卷（仍在使用时慎用）',
      opts: '名称: 卷名\ndocker volume create ...: 创建命名卷\ndocker volume rm ...: 删除未被使用的卷\n-f, --force（rm）: 强制删除（谨慎）',
      tags: ['卷', '创建', '删除', 'volume']
    },
    {
      cmd: 'docker network ls',
      title: '列出网络',
      cat: '网络',
      desc: '列出 Docker 网络。容器可加入同一网络以通过服务名互相访问。',
      usage: 'docker network ls [选项]',
      example: 'docker network ls\n# 列出全部网络\n\ndocker network inspect bridge\n# 查看默认 bridge 网络详情\n\ndocker network ls --filter type=custom\n# 只看用户自定义网络',
      opts: '-f, --filter 条件: 过滤，如 type=custom、driver=bridge\n--format 模板: 自定义输出格式\n--no-trunc: 不截断网络 ID',
      tags: ['网络', 'network', '列表']
    },
    {
      cmd: 'docker network create',
      title: '创建网络',
      cat: '网络',
      desc: '创建自定义网络，便于多容器通过容器名互联（比默认 bridge 更适合 Compose/多容器场景）。',
      usage: 'docker network create [选项] 名称',
      example: 'docker network create mynet\n# 创建桥接网络\n\ndocker run -d --name web --network mynet nginx\n# 将容器加入指定网络\n\ndocker network create --driver bridge --subnet 172.20.0.0/16 mynet\n# 自定义子网，便于为容器固定 IP\n\ndocker network create --internal mynet\n# 创建禁止访问外部网络的隔离网络',
      opts: '-d, --driver 驱动: 网络驱动，默认 bridge\n--subnet CIDR: 自定义子网，如 172.20.0.0/16\n--gateway IP: 网关地址\n--ip-range CIDR: 可分配的 IP 范围\n--internal: 禁止访问外部网络\n--attachable: 允许独立容器手动接入\n--label KEY=VALUE: 为网络添加标签\n名称: 网络名称',
      tags: ['网络', '创建', 'network', '互联']
    },
    {
      cmd: 'docker system df',
      title: '查看磁盘占用',
      cat: '系统',
      desc: '查看镜像、容器、本地卷等占用的磁盘空间，用于判断是否需要清理。',
      usage: 'docker system df [选项]',
      example: 'docker system df\n# 查看磁盘占用概览\n\ndocker system df -v\n# 显示更详细信息',
      opts: '-v, --verbose: 显示各类资源的详细占用\n--format 模板: 自定义输出格式',
      tags: ['磁盘', '占用', '清理', 'system']
    },
    {
      cmd: 'docker system prune',
      title: '清理未使用资源',
      cat: '系统',
      desc: '清理已停止容器、悬空镜像、未使用网络等。谨慎使用，可能删除你还想保留的缓存数据。',
      usage: 'docker system prune [选项]',
      example: 'docker system prune\n# 交互式清理未使用资源\n\ndocker system prune -a\n# 同时删除未被任何容器使用的镜像（更激进）\n\ndocker system prune -f\n# 不提示确认（谨慎）',
      opts: '-a, --all: 删除所有未被使用的镜像（不只是悬空镜像）\n-f, --force: 跳过确认提示\n--volumes: 同时删除未被使用的卷（可能丢数据）\n--filter 条件: 按条件过滤，如 until=24h',
      tags: ['清理', 'prune', '磁盘', '悬空镜像']
    },
    {
      cmd: 'docker compose up',
      title: '启动 Compose 服务',
      cat: 'Compose',
      desc: '根据 docker-compose.yml（或 compose.yaml）创建并启动服务。常用 -d 后台运行。',
      usage: 'docker compose up [选项] [服务...]',
      example: 'docker compose up\n# 前台启动并查看日志\n\ndocker compose up -d\n# 后台启动\n\ndocker compose up -d --build\n# 重新构建镜像后启动\n\ndocker compose up web db\n# 只启动指定服务\n\ndocker compose up -d 服务名\n# 只启动指定一个服务\n\ndocker compose up -d --force-recreate web\n# 强制重建容器，即使配置未变化\n\ndocker compose up -d --remove-orphans\n# 同时清理配置中已不存在的容器\n\ndocker compose -f docker-compose.prod.yml up -d\n# 指定 compose 文件启动',
      opts: '-d, --detach: 后台运行，不占用当前终端\n--build: 启动前重新构建镜像\n--force-recreate: 即使配置未变也强制重建容器\n--no-recreate: 配置未变化时跳过重建\n--no-deps: 不启动依赖的服务\n--remove-orphans: 清理配置中已不存在的容器\n-t, --timeout N: 停止容器的超时秒数\n-f, --file 文件: 指定 compose 文件，可多次\n-p, --project-name 名称: 指定项目名\n-V, --renew-anon-volumes: 重建匿名卷\n服务...: 只启动指定服务，可多个',
      tags: ['compose', '启动', '多容器', 'yml']
    },
    {
      cmd: 'docker compose down',
      title: '停止并移除 Compose 资源',
      cat: 'Compose',
      desc: '停止并移除由 up 创建的容器、网络等。默认保留数据卷，使用 -v 可同时删除卷（谨慎）。',
      usage: 'docker compose down [选项]',
      example: 'docker compose down\n# 停止并移除容器与网络\n\ndocker compose down -v\n# 同时删除数据卷（会丢数据，谨慎）\n\ndocker compose down --rmi local\n# 同时删除本地构建的镜像\n\ndocker compose down --remove-orphans\n# 同时清理配置中已不存在的容器\n\ndocker compose down -t 5\n# 设置停止容器的超时秒数\n\ndocker compose down -v --rmi all\n# 同时删除卷与所有镜像（谨慎）',
      opts: '-v, --volumes: 同时删除匿名卷与命名卷（会丢数据）\n--rmi 类型: 删除镜像，类型为 local 或 all\n--remove-orphans: 清理配置中已不存在的容器\n-t, --timeout N: 停止容器的超时秒数\n-f, --file 文件: 指定 compose 文件\n--dry-run: 仅模拟执行，不实际删除（较新版本）',
      tags: ['compose', '停止', '删除', 'down']
    },
    {
      cmd: 'docker compose ps',
      title: '查看 Compose 服务状态',
      cat: 'Compose',
      desc: '列出当前 Compose 项目中各服务对应的容器状态。',
      usage: 'docker compose ps [选项] [服务...]',
      example: 'docker compose ps\n# 查看当前项目服务状态\n\ndocker compose ps -a\n# 包含已停止的容器\n\ndocker compose ps -q web\n# 只输出 web 服务的容器 ID\n\ndocker compose ps --format json\n# 以 JSON 输出，便于脚本解析',
      opts: '-a, --all: 显示所有容器，含已停止\n-q, --quiet: 只输出容器 ID\n--format 格式: 输出格式，如 json、table\n服务...: 只查看指定服务',
      tags: ['compose', '状态', '列表']
    },
    {
      cmd: 'docker compose logs',
      title: '查看 Compose 日志',
      cat: 'Compose',
      desc: '查看 Compose 项目中服务的日志，可跟随输出或指定服务。',
      usage: 'docker compose logs [选项] [服务...]',
      example: 'docker compose logs\n# 查看全部服务日志\n\ndocker compose logs -f web\n# 跟随 web 服务日志\n\ndocker compose logs --tail 50 db\n\ndocker compose logs -f --tail 100 web\n# 跟随 web 日志，并从最后 100 行开始\n\ndocker compose logs -t db\n# 显示时间戳',
      opts: '-f, --follow: 跟随日志输出\n--tail N: 只显示最后 N 行\n-t, --timestamps: 显示时间戳\n--no-color: 禁用彩色输出\n服务...: 只查看指定服务',
      tags: ['compose', '日志', 'follow']
    },
    {
      cmd: 'docker compose exec',
      title: '在 Compose 服务容器中执行命令',
      cat: 'Compose',
      desc: '在某个已运行的 Compose 服务容器中执行命令，语法类似 docker exec。',
      usage: 'docker compose exec [选项] 服务 命令',
      example: 'docker compose exec web sh\n# 进入 web 服务容器 shell\n\ndocker compose exec db psql -U postgres\n# 在 db 服务中执行 psql\n\ndocker compose exec -T web sh\n# 不分配 TTY，适合脚本中非交互执行\n\ndocker compose exec -u root web sh\n# 以 root 用户进入服务容器',
      opts: '-T: 不分配 TTY，适合脚本非交互执行\n-u, --user 用户: 以指定用户或 UID 执行\n-w, --workdir 目录: 容器内工作目录\n-e, --env KEY=VALUE: 设置环境变量\n-d, --detach: 后台执行命令\n服务: 目标服务名\n命令 [参数...]: 服务容器内执行的命令',
      tags: ['compose', 'exec', '进入', '调试']
    },
    {
      cmd: 'docker build --build-arg',
      title: '构建时传入参数',
      cat: '构建',
      desc: '向 Dockerfile 中的 ARG 传值，适合在不修改 Dockerfile 的情况下切换版本、源地址等配置。',
      usage: 'docker build --build-arg KEY=VALUE -t 镜像:标签 .',
      example: 'docker build --build-arg NODE_VERSION=20 -t myapp:latest .\n# 传入单个构建参数\n\ndocker build --build-arg HTTP_PROXY=http://proxy:8080 -t myapp:latest .\n# 构建时使用代理\n\ndocker build --build-arg A=1 --build-arg B=2 -t myapp:latest .\n# 一次传入多个参数',
      opts: '--build-arg KEY=VALUE: 构建参数，可多次指定\n--build-arg KEY: 不赋值时从构建环境或交互输入读取\n说明: 参数名需与 Dockerfile 中的 ARG 对应\n注意: 敏感信息不要通过构建参数传入，会留在构建历史中',
      tags: ['build-arg', '构建', 'ARG', '参数']
    },
    {
      cmd: 'docker build --target',
      title: '多阶段构建指定阶段',
      cat: '构建',
      desc: '多阶段 Dockerfile 中只构建到指定阶段，常用于构建产物、调试中间层或减小最终镜像。',
      usage: 'docker build --target 阶段名 -t 镜像:标签 .',
      example: '# Dockerfile 示例\n# FROM node:20 AS build\n# WORKDIR /app\n# COPY . .\n# RUN npm ci && npm run build\n#\n# FROM nginx:alpine AS runtime\n# COPY --from=build /app/dist /usr/share/nginx/html\n\ndocker build --target build -t myapp:build .\n# 只构建到 build 阶段\n\ndocker build -t myapp:latest .\n# 构建最终 runtime 阶段',
      opts: '--target 阶段名: 构建到指定阶段后停止\n阶段名: Dockerfile 中 FROM ... AS 后面的名称\n用途: 构建中间产物、减小最终镜像或调试某一层',
      tags: ['多阶段', 'target', '构建', 'Dockerfile']
    },
    {
      cmd: 'docker buildx build --platform',
      title: '跨平台构建镜像',
      cat: '构建',
      desc: '使用 Buildx 构建多架构镜像（如 amd64、arm64），适合在 x86 机器上产出 ARM 镜像或推送多平台清单。',
      usage: 'docker buildx build --platform 平台列表 -t 镜像:标签 .',
      example: 'docker buildx create --name multiarch --use\n# 创建并切换构建器\n\ndocker buildx build --platform linux/amd64,linux/arm64 -t myrepo/myapp:1.0 --push .\n# 构建多架构并推送\n\ndocker buildx build --platform linux/arm64 -t myapp:arm64 --load .\n# 构建单平台并载入本地\n\ndocker buildx bake -f docker-bake.hcl\n# 按 Bake 文件一次构建多个目标',
      opts: '--platform 平台列表: 逗号分隔，如 linux/amd64,linux/arm64\n--push: 构建后直接推送到仓库（多平台必需）\n--load: 构建后载入本地镜像库（仅单平台）\n-t, --tag: 镜像名称与标签\n--builder 名称: 指定构建器实例\n--output type=...: 自定义输出方式，如 type=docker、type=oci',
      tags: ['buildx', '多架构', 'platform', 'arm64']
    },
    {
      cmd: 'docker history',
      title: '查看镜像构建历史',
      cat: '镜像',
      desc: '显示镜像各层的创建命令、大小与时间，用于分析镜像膨胀原因或排查构建步骤。',
      usage: 'docker history [选项] 镜像[:标签]',
      example: 'docker history nginx:latest\n# 查看镜像分层历史\n\ndocker history --no-trunc nginx:latest\n# 显示完整命令\n\ndocker history --format "table {{.CreatedBy}}\\t{{.Size}}" myapp:latest\n# 自定义输出格式',
      opts: '--no-trunc: 显示完整构建命令\n-H, --human: 以人类可读格式显示大小（默认开启）\n-q, --quiet: 只输出镜像 ID\n--format 模板: 自定义输出列\n镜像[:标签]: 镜像名或 ID',
      tags: ['history', '分层', '镜像', '体积']
    },
    {
      cmd: 'docker commit',
      title: '从容器提交新镜像',
      cat: '镜像',
      desc: '把容器的当前文件系统保存为新镜像。适合临时保存调试结果，生产环境更推荐用 Dockerfile 重建。',
      usage: 'docker commit [选项] 容器 镜像[:标签]',
      example: 'docker commit web myapp:snapshot\n# 把容器保存为镜像\n\ndocker commit -m "add config" -a "dev" web myapp:debug\n# 附带提交说明与作者',
      opts: '-m, --message 文本: 提交说明\n-a, --author 作者: 作者信息\n-c, --change 指令: 应用 Dockerfile 指令，如 CMD、ENV\n-p, --pause: 提交时暂停容器（默认开启）\n容器: 源容器名或 ID\n镜像[:标签]: 生成的新镜像标签',
      tags: ['commit', '快照', '镜像', '容器']
    },
    {
      cmd: 'docker image prune',
      title: '清理无用镜像',
      cat: '镜像',
      desc: '删除悬空镜像（无标签且未被引用）。加 -a 会删除所有未被容器使用的镜像，操作前确认。',
      usage: 'docker image prune [选项]',
      example: 'docker image prune\n# 删除悬空镜像\n\ndocker image prune -a\n# 删除所有未被容器使用的镜像（谨慎）\n\ndocker image prune -a --filter "until=24h"\n# 只清理 24 小时前的镜像\n\ndocker image prune -af --filter "until=168h"\n# 清理一周前、且未被使用的镜像',
      opts: '-a, --all: 删除所有未被容器使用的镜像\n-f, --force: 跳过确认提示\n--filter 条件: 按条件过滤，如 until=24h',
      tags: ['prune', '清理', '悬空镜像', '磁盘']
    },
    {
      cmd: 'docker run -p / -v',
      title: '端口映射与目录挂载',
      cat: '容器',
      desc: '把宿主机端口映射到容器，并把宿主机目录或命名卷挂载进容器，是运行服务最常见的组合。',
      usage: 'docker run -d -p 宿主端口:容器端口 -v 宿主路径:容器路径 镜像',
      example: 'docker run -d --name web -p 8080:80 nginx\n# 映射 8080 到容器 80\n\ndocker run -d -p 127.0.0.1:5432:5432 postgres:16\n# 只绑定本机地址\n\ndocker run -d -v D:/data:/data -v appdata:/var/lib/app myapp:latest\n# 同时挂载主机目录与命名卷\n\ndocker run -d --name web \\\n  --mount type=bind,source=D:/data,target=/usr/share/nginx/html:ro nginx\n# --mount 采用键=值写法，来源与目标更清晰，适合脚本中使用',
      opts: '-p, --publish 宿主端口:容器端口: 端口映射，可多次\n-p 127.0.0.1:8080:80: 只绑定指定主机地址\n-P, --publish-all: 自动映射所有 EXPOSE 端口\n-v, --volume 来源:目标[:模式]: 挂载宿主目录或命名卷\n--mount type=bind,source=...,target=...: 更严格的挂载写法\n:ro / :rw: 只读 / 可写（默认 rw）',
      tags: ['端口', '挂载', 'volume', 'run']
    },
    {
      cmd: 'docker run -e',
      title: '设置环境变量',
      cat: '容器',
      desc: '向容器传入环境变量，可多次使用 -e，或用 --env-file 从文件批量读取。',
      usage: 'docker run -e KEY=VALUE 镜像',
      example: 'docker run -d -e MYSQL_ROOT_PASSWORD=secret mysql:8\n# 传入单个变量\n\ndocker run -d -e APP_ENV=prod -e TZ=Asia/Shanghai myapp:latest\n# 传入多个变量\n\ndocker run -d --env-file .env myapp:latest\n# 从文件读取变量',
      opts: '-e, --env KEY=VALUE: 设置环境变量，可多次\n-e KEY: 从当前 shell 环境取值\n-e KEY=: 清空变量\n--env-file 文件: 从文件批量读取，每行 KEY=VALUE\n注意: 敏感信息推荐用 secret 或 env-file，避免出现在命令行历史',
      tags: ['env', '环境变量', 'env-file', 'run']
    },
    {
      cmd: 'docker run --restart',
      title: '设置重启策略',
      cat: '容器',
      desc: '控制容器退出或宿主机重启后的行为。常用 no、on-failure、always、unless-stopped。',
      usage: 'docker run -d --restart 策略 镜像',
      example: 'docker run -d --restart always --name web nginx\n# 总是自动重启\n\ndocker run -d --restart on-failure:3 myapp:latest\n# 失败时最多重启 3 次\n\ndocker run -d --restart unless-stopped myapp:latest\n# 手动停止后不再重启',
      opts: 'no: 不自动重启（默认）\non-failure[:N]: 非 0 退出时重启，最多 N 次\nalways: 总是自动重启，包括 Docker 守护进程重启时\nunless-stopped: 总是重启，但手动停止后不再重启',
      tags: ['restart', '重启', '策略', '高可用']
    },
    {
      cmd: 'docker run --rm',
      title: '退出后自动删除容器',
      cat: '容器',
      desc: '容器停止后自动删除，适合一次性任务和临时调试，避免残留大量已停止容器。',
      usage: 'docker run --rm 镜像 [命令]',
      example: 'docker run --rm hello-world\n# 运行后自动清理\n\ndocker run --rm -it alpine sh\n# 临时交互容器\n\ndocker run --rm -v "$PWD:/work" -w /work node:20 npm test\n# 一次性执行测试',
      opts: '--rm: 容器停止后立即自动删除\n-it: 交互终端，退出 shell 即停止并删除\n注意: 与 -d 合用时，容器一旦停止也会被删除\n用途: 一次性任务、临时调试，避免残留已停止容器',
      tags: ['rm', '临时', '一次性', '清理']
    },
    {
      cmd: 'docker kill',
      title: '强制终止容器',
      cat: '容器',
      desc: '向容器发送 SIGKILL（默认）立即终止，不等待优雅退出；也可用 --signal 发送其他信号。',
      usage: 'docker kill [选项] 容器 [容器...]',
      example: 'docker kill web\n# 立即终止容器\n\ndocker kill --signal SIGTERM web\n# 发送指定信号\n\ndocker kill $(docker ps -q)\n# 终止所有运行中容器（谨慎）',
      opts: '--signal, -s 信号: 发送指定信号，默认 SIGKILL\n容器 [容器...]: 容器名或 ID，可多个',
      tags: ['kill', '终止', 'SIGKILL', '信号']
    },
    {
      cmd: 'docker pause / unpause',
      title: '暂停与恢复容器',
      cat: '容器',
      desc: '暂停容器内所有进程（cgroup freezer），恢复后继续运行，适合临时释放 CPU 而不停止服务。',
      usage: 'docker pause 容器 | docker unpause 容器',
      example: 'docker pause web\n# 暂停容器\n\ndocker unpause web\n# 恢复容器\n\ndocker ps --filter "status=paused"\n# 查看已暂停的容器',
      opts: '容器 [容器...]: 目标容器，可多个\ndocker pause ...: 冻结容器内所有进程（cgroup freezer）\ndocker unpause ...: 恢复被冻结的容器\n用途: 临时释放 CPU 而不停止服务',
      tags: ['pause', 'unpause', '暂停', '恢复']
    },
    {
      cmd: 'docker rename',
      title: '重命名容器',
      cat: '容器',
      desc: '修改已有容器的名称，不必删除重建。名称在 Docker 主机内必须唯一。',
      usage: 'docker rename 旧名称 新名称',
      example: 'docker rename web web-old\n# 重命名容器\n\ndocker rename web-old web\n# 改回原名',
      opts: '旧名称: 当前容器名或 ID\n新名称: 新的唯一名称\n注意: 名称在 Docker 主机内必须唯一，冲突会报错',
      tags: ['rename', '重命名', '容器', '名称']
    },
    {
      cmd: 'docker stats',
      title: '实时查看资源占用',
      cat: '容器',
      desc: '实时显示容器的 CPU、内存、网络和磁盘 I/O 使用情况，类似 top。--no-stream 只输出一次。',
      usage: 'docker stats [选项] [容器...]',
      example: 'docker stats\n# 实时监控所有运行中容器\n\ndocker stats --no-stream\n# 只输出一次快照\n\ndocker stats --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}" web db\n# 自定义输出列',
      opts: '--no-stream: 只输出一次快照后退出\n-a, --all: 包含已停止的容器\n--format 模板: 自定义输出列，如 {{.Name}}\\t{{.MemUsage}}\n容器...: 只监控指定容器',
      tags: ['stats', 'CPU', '内存', '监控']
    },
    {
      cmd: 'docker top',
      title: '查看容器内进程',
      cat: '容器',
      desc: '显示容器内正在运行的进程，相当于在宿主机上查看该容器命名空间内的 ps 结果。',
      usage: 'docker top 容器 [ps 选项]',
      example: 'docker top web\n# 查看容器进程\n\ndocker top web aux\n# 使用自定义 ps 参数',
      opts: '容器: 目标容器名或 ID\n[ps 选项]: 可选的 ps 参数，如 aux',
      tags: ['top', '进程', 'ps', '排查']
    },
    {
      cmd: 'docker port',
      title: '查看端口映射',
      cat: '容器',
      desc: '列出容器的端口映射关系，可指定容器端口只查看对应映射。',
      usage: 'docker port 容器 [容器端口[/协议]]',
      example: 'docker port web\n# 查看全部端口映射\n\ndocker port web 80\n# 查看容器 80 端口映射到宿主机的位置\n\ndocker port web 80/tcp\n# 查看指定端口与协议的映射',
      opts: '容器: 目标容器\n[容器端口[/协议]]: 可选，如 80/tcp，只查看该端口的映射',
      tags: ['port', '端口', '映射', '查看']
    },
    {
      cmd: 'docker diff',
      title: '查看容器文件系统变更',
      cat: '容器',
      desc: '列出容器相对镜像的文件变化：A 新增、C 修改、D 删除，用于排查容器内改动。',
      usage: 'docker diff 容器',
      example: 'docker diff web\n# 查看文件系统变更\n\ndocker diff web | grep "^A"\n# 只看新增文件',
      opts: '容器: 目标容器\n输出标记: A 新增、C 修改、D 删除',
      tags: ['diff', '文件', '变更', '排查']
    },
    {
      cmd: 'docker attach',
      title: '附加到容器主进程',
      cat: '容器',
      desc: '连接到容器的主进程标准输入输出，可查看实时输出。退出组合键默认 Ctrl+P Ctrl+Q，避免误停容器。',
      usage: 'docker attach [选项] 容器',
      example: 'docker attach web\n# 附加到容器主进程\n\ndocker attach --sig-proxy=false web\n# 不转发信号，退出时不影响容器',
      opts: '--sig-proxy: 是否把收到的信号转发给容器，默认 true\n容器: 目标容器\n退出按键: Ctrl+P 再 Ctrl+Q，避免误停容器',
      tags: ['attach', '终端', '输出', '交互']
    },
    {
      cmd: 'docker wait',
      title: '等待容器退出',
      cat: '容器',
      desc: '阻塞直到指定容器停止，并输出其退出码，常用于脚本中等待一次性任务完成。',
      usage: 'docker wait 容器 [容器...]',
      example: 'docker run -d --name job myapp:batch\n\ndocker wait job\n# 阻塞等待并输出退出码\n\necho "exit=$?"',
      opts: '容器 [容器...]: 等待一个或多个容器停止\n输出: 每个容器的退出码，顺序与输入一致',
      tags: ['wait', '退出码', '脚本', '阻塞']
    },
    {
      cmd: 'docker logs --since',
      title: '按时间范围查看日志',
      cat: '日志',
      desc: '只显示指定时间之后的日志，支持相对时间（如 10m、1h）或 RFC3339 时间戳，可配合 --until。',
      usage: 'docker logs --since 时间 [--until 时间] 容器',
      example: 'docker logs --since 10m web\n# 查看最近 10 分钟日志\n\ndocker logs --since 2026-01-01T00:00:00 --until 2026-01-01T01:00:00 web\n# 查看指定时间段\n\ndocker logs -f --since 5m web\n# 跟随最近 5 分钟的日志',
      opts: '--since 时间: 相对时间如 10m、1h，或 RFC3339 时间戳\n--until 时间: 截止时间的日志\n-f, --follow: 持续跟随\n容器: 目标容器',
      tags: ['logs', 'since', '时间', '日志']
    },
    {
      cmd: 'docker volume inspect',
      title: '查看数据卷详情',
      cat: '卷',
      desc: '输出数据卷的挂载点、驱动、标签等信息，便于确认数据实际存放在宿主机的位置。',
      usage: 'docker volume inspect 卷名 [卷名...]',
      example: 'docker volume inspect appdata\n# 查看卷详情\n\ndocker volume inspect --format "{{.Mountpoint}}" appdata\n# 只输出宿主机挂载路径',
      opts: '--format 模板: 提取字段，如 {{.Mountpoint}}\n卷名 [卷名...]: 一个或多个卷',
      tags: ['volume', 'inspect', '挂载点', '卷']
    },
    {
      cmd: 'docker volume prune',
      title: '清理未使用数据卷',
      cat: '卷',
      desc: '删除没有被任何容器使用的数据卷，会永久丢失其中的数据，执行前务必确认。',
      usage: 'docker volume prune [选项]',
      example: 'docker volume prune\n# 交互式清理未使用卷\n\ndocker volume prune -a\n# 删除所有未使用卷（部分版本支持）\n\ndocker volume prune -f --filter "label!=keep"\n# 按标签过滤并跳过确认',
      opts: '-f, --force: 跳过确认提示\n--filter 条件: 按标签过滤，如 label!=keep\n警告: 会永久删除未被使用卷中的数据',
      tags: ['volume', 'prune', '清理', '数据']
    },
    {
      cmd: 'docker network inspect',
      title: '查看网络详情',
      cat: '网络',
      desc: '输出网络的子网、网关、已连接容器等信息，排查容器互通问题常用。',
      usage: 'docker network inspect 网络名 [网络名...]',
      example: 'docker network inspect bridge\n# 查看 bridge 网络\n\ndocker network inspect mynet --format "{{range .Containers}}{{.Name}} {{end}}"\n# 列出网络中的容器',
      opts: '--format 模板: 提取字段，如 {{range .Containers}}{{.Name}}{{end}}\n-v, --verbose: 显示详细信息\n网络名 [网络名...]: 一个或多个网络',
      tags: ['network', 'inspect', '子网', '容器']
    },
    {
      cmd: 'docker network connect / disconnect',
      title: '连接或断开网络',
      cat: '网络',
      desc: '把运行中的容器接入额外网络，或从网络中断开。一个容器可同时加入多个网络。',
      usage: 'docker network connect 网络 容器 | docker network disconnect 网络 容器',
      example: 'docker network connect mynet web\n# 把 web 接入 mynet\n\ndocker network disconnect mynet web\n# 从 mynet 断开\n\ndocker network connect --alias api mynet web\n# 指定网络别名\n\ndocker network connect --ip 172.20.0.10 mynet web\n# 接入网络时为容器指定固定 IP',
      opts: '--alias 别名: 在网络内为容器设置别名\n--ip IP / --ip6 IP: 指定容器在该网络中的静态 IP\n网络: 目标网络名\n容器: 目标容器名或 ID',
      tags: ['network', 'connect', 'disconnect', '互联']
    },
    {
      cmd: 'docker network rm',
      title: '删除网络',
      cat: '网络',
      desc: '删除自定义网络。仍有容器连接时需先断开，默认网络不能删除。',
      usage: 'docker network rm 网络名 [网络名...]',
      example: 'docker network rm mynet\n# 删除自定义网络\n\ndocker network rm net1 net2\n# 删除多个网络',
      opts: '网络名 [网络名...]: 一个或多个网络\n注意: 需先断开连接的容器；默认网络不可删除',
      tags: ['network', 'rm', '删除', '网络']
    },
    {
      cmd: 'docker network prune',
      title: '清理未使用网络',
      cat: '网络',
      desc: '删除没有被容器使用的自定义网络，默认网络不受影响。',
      usage: 'docker network prune [选项]',
      example: 'docker network prune\n# 交互式清理\n\ndocker network prune -f\n# 跳过确认\n\ndocker network prune --filter "until=24h"\n# 只清理 24 小时前的网络',
      opts: '-f, --force: 跳过确认提示\n--filter 条件: 按条件过滤，如 until=24h',
      tags: ['network', 'prune', '清理', '网络']
    },
    {
      cmd: 'docker system events',
      title: '实时查看 Docker 事件',
      cat: '系统',
      desc: '流式输出容器、镜像、网络、卷等事件，适合观察编排行为和排查异常退出。',
      usage: 'docker system events [选项]',
      example: 'docker system events\n# 实时查看所有事件\n\ndocker system events --filter type=container --filter event=die\n# 只看容器退出事件\n\ndocker system events --since 1h --until 10m\n# 查看历史事件',
      opts: '-f, --filter 条件: 过滤，如 type=container、event=die\n--since / --until: 只查看指定时间范围的事件\n--format 模板: 自定义输出格式\n--details: 显示事件附加信息',
      tags: ['events', '事件', '监控', '排查']
    },
    {
      cmd: 'docker system info',
      title: '查看系统信息（system）',
      cat: '系统',
      desc: 'docker system info 与 docker info 等价，输出引擎、存储驱动、运行时和资源概况。',
      usage: 'docker system info [选项]',
      example: 'docker system info\n# 查看系统信息\n\ndocker system info --format "{{.Driver}} {{.MemTotal}}"\n# 提取存储驱动与内存',
      opts: '--format, -f 模板: 提取字段，如 {{.Driver}} {{.MemTotal}}\n说明: 与 docker info 等价',
      tags: ['system', 'info', '系统', '引擎']
    },
    {
      cmd: 'docker context ls / use',
      title: '管理 Docker 上下文',
      cat: '系统',
      desc: '在多个 Docker 端点（本机、远程主机、桌面环境）之间切换，避免反复修改 DOCKER_HOST。',
      usage: 'docker context ls | docker context use 名称',
      example: 'docker context ls\n# 列出所有上下文\n\ndocker context use remote-host\n# 切换到远程主机\n\ndocker context use default\n# 切回默认上下文\n\ndocker context create myremote --docker "host=ssh://user@host"\n# 创建远程 Docker 主机上下文\n\ndocker context inspect default\n# 查看上下文详情',
      opts: 'docker context ls: 列出所有上下文\ndocker context use 名称: 切换当前上下文\ndocker context create 名称 --docker host=ssh://user@host: 创建远程上下文\ndocker context inspect 名称: 查看上下文详情\ndocker context rm 名称: 删除上下文',
      tags: ['context', '上下文', '远程', '切换']
    },
    {
      cmd: 'docker compose build',
      title: '构建 Compose 服务镜像',
      cat: 'Compose',
      desc: '根据 compose 文件中的 build 配置构建镜像，可用 --no-cache 强制重建。',
      usage: 'docker compose build [选项] [服务...]',
      example: 'docker compose build\n# 构建全部服务\n\ndocker compose build web\n# 只构建 web 服务\n\ndocker compose build --no-cache web\n# 不使用缓存重建\n\ndocker compose build --pull web\n# 构建前先拉取最新基础镜像',
      opts: '--no-cache: 不使用缓存重建\n--pull: 构建前拉取最新基础镜像\n--build-arg KEY=VALUE: 传入构建参数\n-f, --file 文件: 指定 compose 文件\n服务...: 只构建指定服务',
      tags: ['compose', 'build', '构建', '镜像']
    },
    {
      cmd: 'docker compose pull',
      title: '拉取 Compose 依赖镜像',
      cat: 'Compose',
      desc: '按 compose 文件中的镜像配置拉取最新镜像，常用于更新部署前的准备。',
      usage: 'docker compose pull [选项] [服务...]',
      example: 'docker compose pull\n# 拉取所有服务镜像\n\ndocker compose pull web db\n# 只拉取指定服务\n\ndocker compose pull --ignore-pull-failures\n# 忽略拉取失败的镜像',
      opts: '--ignore-pull-failures: 忽略拉取失败的镜像\n--include-deps: 同时拉取依赖服务镜像\n-q, --quiet: 静默模式\n服务...: 只拉取指定服务',
      tags: ['compose', 'pull', '拉取', '更新']
    },
    {
      cmd: 'docker compose restart',
      title: '重启 Compose 服务',
      cat: 'Compose',
      desc: '重启服务容器，不重新创建容器，也不会应用 compose 文件中的配置变更。',
      usage: 'docker compose restart [服务...]',
      example: 'docker compose restart\n# 重启全部服务\n\ndocker compose restart web\n# 只重启 web\n\ndocker compose restart --no-deps web\n# 不重启依赖服务',
      opts: '-t, --timeout N: 停止容器的超时秒数\n--no-deps: 不重启依赖服务\n服务...: 只重启指定服务',
      tags: ['compose', 'restart', '重启', '服务']
    },
    {
      cmd: 'docker compose rm',
      title: '删除已停止的 Compose 容器',
      cat: 'Compose',
      desc: '删除项目中已停止的服务容器，默认会询问确认，-f 跳过确认，-v 同时删除匿名卷。',
      usage: 'docker compose rm [选项] [服务...]',
      example: 'docker compose rm\n# 删除已停止容器\n\ndocker compose rm -f\n# 跳过确认\n\ndocker compose rm -sf web\n# 先停止再删除 web 容器',
      opts: '-f, --force: 跳过确认提示\n-s, --stop: 先停止再删除\n-v, --volumes: 同时删除匿名卷\n服务...: 只删除指定服务的容器',
      tags: ['compose', 'rm', '删除', '容器']
    },
    {
      cmd: 'docker compose config',
      title: '校验并展开 Compose 配置',
      cat: 'Compose',
      desc: '解析 compose 文件、合并覆盖文件与环境变量后输出最终配置，用于排查变量和语法问题。',
      usage: 'docker compose config [选项]',
      example: 'docker compose config\n# 输出最终配置\n\ndocker compose config --services\n# 只列出服务名\n\ndocker compose -f compose.yml -f compose.prod.yml config\n# 合并多个文件后查看\n\ndocker compose config --format json\n# 以 JSON 输出最终配置，便于脚本校验',
      opts: '--services: 只列出服务名\n--images: 只列出镜像名\n--format 格式: 输出格式，如 json\n-q, --quiet: 只校验语法，不输出内容\n--no-interpolate: 不做环境变量替换\n-f, --file 文件: 指定 compose 文件，可多次以合并覆盖',
      tags: ['compose', 'config', '校验', '配置']
    },
    {
      cmd: 'docker compose run',
      title: '运行一次性 Compose 服务',
      cat: 'Compose',
      desc: '启动一个临时服务容器执行命令，默认不启动依赖服务，适合迁移、测试和一次性任务。',
      usage: 'docker compose run [选项] 服务 [命令]',
      example: 'docker compose run --rm web sh\n# 启动临时 web 容器并进入 shell\n\ndocker compose run --rm web npm test\n# 执行一次性测试\n\ndocker compose run --rm --no-deps db psql -U postgres\n# 不启动依赖服务\n\ndocker compose run --rm -e DEBUG=1 web sh\n# 运行一次性容器时临时传入环境变量',
      opts: '--rm: 命令结束后删除临时容器\n-T: 不分配 TTY\n--no-deps: 不启动依赖服务\n-e, --env KEY=VALUE: 设置环境变量\n-v, --volume 来源:目标: 临时挂载卷\n-w, --workdir 目录: 工作目录\n-u, --user 用户: 指定用户\n--entrypoint 可执行文件: 覆盖服务入口\n服务: 要运行的服务\n[命令] [参数...]: 覆盖服务默认命令',
      tags: ['compose', 'run', '一次性', '任务']
    },
    {
      cmd: 'docker container prune',
      title: '清理已停止容器',
      cat: '清理',
      desc: '删除所有已停止的容器，释放磁盘和名称占用。运行中的容器不受影响。',
      usage: 'docker container prune [选项]',
      example: 'docker container prune\n# 交互式清理已停止容器\n\ndocker container prune -f\n# 跳过确认\n\ndocker container prune --filter "until=24h"\n# 只清理 24 小时前的容器\n\ndocker container prune -f --filter "label!=keep"\n# 跳过确认，并按标签排除需要保留的容器',
      opts: '-f, --force: 跳过确认提示\n--filter 条件: 按条件过滤，如 until=24h、label!=keep',
      tags: ['prune', '容器', '清理', '磁盘']
    },
    {
      cmd: 'docker builder prune',
      title: '清理构建缓存',
      cat: '清理',
      desc: '删除 BuildKit 构建缓存，解决缓存占用过大或缓存导致构建结果异常的问题。',
      usage: 'docker builder prune [选项]',
      example: 'docker builder prune\n# 清理构建缓存\n\ndocker builder prune -a\n# 清理全部缓存\n\ndocker builder prune --filter "until=168h"\n# 只清理一周前的缓存',
      opts: '-a, --all: 清理全部构建缓存，不只未使用的\n-f, --force: 跳过确认提示\n--filter 条件: 按条件过滤，如 until=168h',
      tags: ['builder', 'prune', '缓存', '构建']
    },
    {
      cmd: 'docker system prune -a --volumes',
      title: '彻底清理未使用资源',
      cat: '清理',
      desc: '在 system prune 基础上删除所有未使用镜像和卷，释放空间最彻底，但可能误删需要保留的数据。',
      usage: 'docker system prune -a --volumes [选项]',
      example: 'docker system prune -a --volumes\n# 清理镜像、容器、网络和卷（谨慎）\n\ndocker system prune -a --volumes -f\n# 跳过确认\n\ndocker system df\n# 清理前后对比磁盘占用',
      opts: '-a, --all: 删除所有未被使用的镜像\n--volumes: 删除所有未被使用的卷（危险）\n-f, --force: 跳过确认提示\n--filter 条件: 按条件过滤，如 until=24h',
      tags: ['prune', 'volumes', '彻底清理', '磁盘']
    },
    {
      cmd: 'docker save',
      title: '导出镜像为 tar',
      cat: '导出导入',
      desc: '把一个或多个镜像保存为 tar 文件，便于离线传输到没有 registry 的环境。',
      usage: 'docker save -o 文件.tar 镜像[:标签]',
      example: 'docker save -o myapp.tar myapp:latest\n# 导出单个镜像\n\ndocker save -o images.tar nginx:latest postgres:16\n# 导出多个镜像\n\ndocker save myapp:latest | gzip > myapp.tar.gz\n# 压缩导出',
      opts: '-o, --output 文件.tar: 输出到文件，不指定则写标准输出\n镜像[:标签] [镜像...]: 一个或多个镜像',
      tags: ['save', '导出', '镜像', '离线']
    },
    {
      cmd: 'docker load',
      title: '从 tar 导入镜像',
      cat: '导出导入',
      desc: '读取 docker save 生成的 tar 文件并载入本地镜像库，保留原有标签。',
      usage: 'docker load -i 文件.tar',
      example: 'docker load -i myapp.tar\n# 导入镜像\n\ngzip -dc myapp.tar.gz | docker load\n# 导入压缩包\n\ndocker load < images.tar\n# 从标准输入导入',
      opts: '-i, --input 文件.tar: 从文件读取，不指定则从标准输入\n-q, --quiet: 静默模式',
      tags: ['load', '导入', '镜像', '离线']
    },
    {
      cmd: 'docker export',
      title: '导出容器文件系统',
      cat: '导出导入',
      desc: '把容器的文件系统导出为 tar（不含镜像历史和元数据），常用于备份或制作根文件系统。',
      usage: 'docker export -o 文件.tar 容器',
      example: 'docker export -o web-rootfs.tar web\n# 导出容器文件系统\n\ndocker export web | gzip > web-rootfs.tar.gz\n# 压缩导出\n\ndocker export web | tar -t | head\n# 查看导出内容',
      opts: '-o, --output 文件.tar: 输出到文件，不指定则写标准输出\n容器: 要导出的容器\n说明: 只导出文件系统，不含镜像历史与元数据',
      tags: ['export', '容器', '文件系统', '备份']
    },
    {
      cmd: 'docker import',
      title: '从文件系统 tar 导入镜像',
      cat: '导出导入',
      desc: '把 docker export 或 rootfs tar 导入为新镜像，可指定启动命令，但不会保留原镜像历史。',
      usage: 'docker import [选项] 文件.tar 镜像[:标签]',
      example: 'docker import web-rootfs.tar myapp:imported\n# 导入为新镜像\n\ndocker import --change \'CMD ["/bin/sh"]\' web-rootfs.tar myapp:imported\n# 指定启动命令\n\ndocker import http://example.com/rootfs.tar myapp:remote\n# 从 URL 导入',
      opts: '-c, --change 指令: 导入时应用 Dockerfile 指令，如 CMD、ENV\n-m, --message 文本: 提交说明\n文件.tar | URL: 文件系统归档或远程地址\n镜像[:标签]: 生成的新镜像标签',
      tags: ['import', '导入', '容器', 'rootfs']
    },
    {
      cmd: 'docker login',
      title: '登录镜像仓库',
      cat: '注册表',
      desc: '登录 Docker Hub 或私有 registry，凭据默认保存在本地配置中。推荐用 --password-stdin 避免密码进入历史。',
      usage: 'docker login [选项] [仓库地址]',
      example: 'docker login\n# 登录 Docker Hub\n\ndocker login registry.example.com\n# 登录私有仓库\n\necho "$TOKEN" | docker login registry.example.com -u user --password-stdin\n# 从标准输入读取密码',
      opts: '-u, --username 用户名: 指定用户名\n-p, --password 密码: 直接给密码（不安全）\n--password-stdin: 从标准输入读取密码，推荐\n[仓库地址]: 可选，默认 Docker Hub',
      tags: ['login', '登录', 'registry', '仓库']
    },
    {
      cmd: 'docker logout',
      title: '退出镜像仓库',
      cat: '注册表',
      desc: '删除本地保存的仓库登录凭据，不指定地址时退出 Docker Hub。',
      usage: 'docker logout [仓库地址]',
      example: 'docker logout\n# 退出 Docker Hub\n\ndocker logout registry.example.com\n# 退出私有仓库',
      opts: '[仓库地址]: 可选，默认退出 Docker Hub\n说明: 仅删除本地保存的登录凭据',
      tags: ['logout', '退出', 'registry', '凭据']
    },
    {
      cmd: 'docker search',
      title: '搜索镜像',
      cat: '注册表',
      desc: '在 Docker Hub 搜索公开镜像，可按星级、是否官方镜像过滤。',
      usage: 'docker search [选项] 关键词',
      example: 'docker search nginx\n# 搜索 nginx 镜像\n\ndocker search --filter is-official=true --limit 10 nginx\n# 只看官方镜像\n\ndocker search --filter stars=100 mysql\n# 按星级过滤',
      opts: '-f, --filter 条件: 过滤，如 is-official=true、stars=100\n--limit N: 最多返回 N 条，默认 25\n--format 模板: 自定义输出格式\n--no-trunc: 不截断镜像描述\n关键词: 镜像名或描述关键词',
      tags: ['search', '搜索', '镜像', 'Docker Hub']
    },
    {
      cmd: 'docker manifest inspect',
      title: '查看镜像清单',
      cat: '注册表',
      desc: '直接查询 registry 中的 manifest，查看多架构镜像包含的平台与摘要，无需先拉取镜像。',
      usage: 'docker manifest inspect 镜像[:标签]',
      example: 'docker manifest inspect nginx:latest\n# 查看镜像清单\n\ndocker manifest inspect --verbose myrepo/myapp:1.0\n# 查看各平台详细信息\n\ndocker manifest inspect alpine:3.20 | grep architecture\n# 快速查看架构字段',
      opts: '-v, --verbose: 显示各平台详细信息\n--insecure: 对不安全 registry 使用 HTTP\n镜像[:标签]: 目标镜像\n说明: 无需拉取即可查看多架构清单',
      tags: ['manifest', '多架构', 'registry', '摘要']
    },
    {
      cmd: 'docker logs --until',
      title: '查看截止时间的日志',
      cat: '日志',
      desc: '只显示指定时间之前的日志，常与 --since 组合查看某个时间窗口内的输出。',
      usage: 'docker logs --until 时间 容器',
      example: 'docker logs --until 2026-01-01T12:00:00 web\n# 查看该时间之前的日志\n\ndocker logs --since 10m --until 5m web\n# 查看 10 分钟前到 5 分钟前的日志\n\ndocker logs --until 1h web\n# 查看 1 小时前的日志',
      opts: '--until 时间: 相对时间如 1h，或 RFC3339 时间戳\n--since 时间: 起始时间，可组合成时间窗口\n-f, --follow: 持续跟随\n容器: 目标容器',
      tags: ['logs', 'until', '时间', '日志']
    },
    {
      cmd: 'docker buildx ls',
      title: '列出构建器实例',
      cat: '构建',
      desc: '列出当前可用的 buildx 构建器、其驱动与支持的平台，确认多架构构建环境是否就绪。',
      usage: 'docker buildx ls',
      example: 'docker buildx ls\n# 查看构建器与平台\n\ndocker buildx inspect mybuilder\n# 查看指定构建器详情\n\ndocker buildx use mybuilder\n# 切换当前构建器\n\ndocker buildx rm mybuilder\n# 删除不再使用的构建器实例',
      opts: '--format 模板: 自定义输出格式\n-f, --factory: 重置为出厂默认构建器\ndocker buildx inspect 名称: 查看构建器详情\ndocker buildx use 名称: 切换当前构建器',
      tags: ['buildx', '构建器', '平台', '多架构']
    },
    {
      cmd: 'docker compose watch',
      title: '监听源码变化',
      cat: 'Compose',
      desc: '监听源码变化并自动同步文件或重建服务（Compose Watch），适合本地开发热更新。',
      usage: 'docker compose watch [服务...]',
      example: 'docker compose watch\n# 监听全部服务\n\ndocker compose watch web\n# 只监听 web\n\n# compose.yaml 中配置 develop.watch\n# services:\n#   web:\n#     develop:\n#       watch:\n#         - action: sync\n#           path: ./src\n#           target: /app/src',
      opts: '服务...: 只监听指定服务，默认全部\n说明: 需在 compose.yaml 中配置 develop.watch 才生效\naction: sync（同步文件）/ rebuild（重建）/ restart（重启）\npath / target: 宿主机源路径与容器内目标路径',
      tags: ['compose', 'watch', '热更新', '开发']
    },
    {
      cmd: 'docker compose create',
      title: '只创建 Compose 容器',
      cat: 'Compose',
      desc: '只创建 Compose 服务对应的容器、网络和卷，不启动它们；用于提前准备环境或排查创建阶段的问题。',
      usage: 'docker compose create [服务...]',
      example: 'docker compose create\n# 创建全部服务的容器\n\ndocker compose create web db\n# 只创建指定服务\n\ndocker compose start\n# 创建后再启动',
      opts: '服务...: 只创建指定服务的容器\n-f, --file 文件: 指定 compose 文件\n说明: 只创建不启动，之后可用 docker compose start',
      tags: ['compose', 'create', '创建', '容器']
    },
    {
      cmd: 'docker compose start',
      title: '启动已创建的 Compose 容器',
      cat: 'Compose',
      desc: '启动已经创建但处于停止状态的 Compose 服务容器，不会重新创建容器。',
      usage: 'docker compose start [服务...]',
      example: 'docker compose start\n# 启动全部服务\n\ndocker compose start web\n# 只启动 web\n\ndocker compose ps\n# 确认运行状态',
      opts: '服务...: 只启动指定服务\n说明: 启动已创建的容器，不重新创建\ndocker compose ps: 确认运行状态',
      tags: ['compose', 'start', '启动', '容器']
    },
    {
      cmd: 'docker compose stop',
      title: '停止 Compose 服务',
      cat: 'Compose',
      desc: '停止运行中的 Compose 服务容器但保留容器，之后可用 start 恢复；与 down 不同，不会删除资源。',
      usage: 'docker compose stop [服务...]',
      example: 'docker compose stop\n# 停止全部服务\n\ndocker compose stop web\n# 只停止 web\n\ndocker compose stop -t 30 db\n# 等待 30 秒后强制停止',
      opts: '-t, --timeout N: 停止容器的超时秒数\n服务...: 只停止指定服务\n说明: 保留容器，之后可用 start 恢复；不同于 down',
      tags: ['compose', 'stop', '停止', '容器']
    },
    {
      cmd: 'docker compose top',
      title: '查看 Compose 服务进程',
      cat: 'Compose',
      desc: '查看 Compose 服务容器内正在运行的进程，便于确认服务是否真正启动。',
      usage: 'docker compose top [服务...]',
      example: 'docker compose top\n# 查看全部服务进程\n\ndocker compose top web\n# 只看 web 的进程\n\ndocker compose top db',
      opts: '服务...: 只看指定服务的进程\n说明: 显示服务容器内的进程，便于确认服务真正启动',
      tags: ['compose', 'top', '进程', '排查']
    },
    {
      cmd: 'docker compose images',
      title: '列出 Compose 使用的镜像',
      cat: 'Compose',
      desc: '列出 Compose 项目各服务使用的镜像、标签与镜像 ID，便于核对版本。',
      usage: 'docker compose images [服务...]',
      example: 'docker compose images\n# 列出服务镜像\n\ndocker compose images web\n# 只看 web 使用的镜像',
      opts: '-q, --quiet: 只输出镜像 ID\n--format 模板: 自定义输出格式\n服务...: 只看指定服务使用的镜像',
      tags: ['compose', 'images', '镜像', '版本']
    },
    {
      cmd: 'docker swarm init',
      title: '初始化 Swarm 集群',
      cat: '系统',
      desc: '把当前节点初始化为 Swarm 集群的管理节点，输出加入集群用的 token；--advertise-addr 指定对外通告地址。',
      usage: 'docker swarm init [--advertise-addr IP]',
      example: 'docker swarm init --advertise-addr 192.168.1.10\n# 初始化管理节点\n\ndocker swarm join-token worker\n# 查看 worker 加入命令\n\ndocker node ls\n# 查看集群节点\n\ndocker swarm join --token <token> 192.168.1.10:2377\n# 工作节点加入集群（token 由 swarm init 输出）\n\ndocker swarm leave -f\n# 节点强制离开集群',
      opts: '--advertise-addr IP: 对外通告的地址\n--listen-addr IP:端口: 监听地址，默认 0.0.0.0:2377\n--autolock: 启用自动锁定管理节点\ndocker swarm join-token worker|manager: 查看加入集群命令\ndocker node ls: 查看集群节点',
      tags: ['swarm', '集群', '初始化', '管理节点']
    },
    {
      cmd: 'docker service create',
      title: '创建 Swarm 服务',
      cat: '系统',
      desc: '在 Swarm 集群中创建服务，由编排器调度副本；支持 --replicas、--publish、--mount 等参数。',
      usage: 'docker service create [选项] 镜像 [命令]',
      example: 'docker service create --name web --replicas 3 --publish 8080:80 nginx:1.25\n# 创建 3 副本并发布端口\n\ndocker service create --name api --env APP_ENV=prod myapp:1.0\n# 带环境变量创建\n\ndocker service scale web=5\n# 将服务扩缩容到 5 个副本',
      opts: '--name 名称: 服务名称\n--replicas N: 副本数量\n-p, --publish 宿主:容器: 发布端口\n-e, --env KEY=VALUE: 环境变量\n--mount type=...: 挂载卷\n--network 网络: 接入网络\n--constraint 条件: 部署约束，如 node.role==worker\n--update-parallelism N: 并行更新的任务数\n镜像 [命令]: 服务镜像与启动命令',
      tags: ['service', 'swarm', '副本', '编排']
    },
    {
      cmd: 'docker service ls',
      title: '列出 Swarm 服务',
      cat: '系统',
      desc: '列出 Swarm 集群中的服务及其副本状态、镜像和发布端口。',
      usage: 'docker service ls',
      example: 'docker service ls\n# 列出全部服务\n\ndocker service ps web\n# 查看服务任务分布\n\ndocker service ls --format "table {{.Name}}\\t{{.Replicas}}"\n\ndocker service inspect web\n# 查看服务详细配置',
      opts: '-f, --filter 条件: 按条件过滤\n--format 模板: 自定义输出格式\n-q, --quiet: 只输出服务 ID\ndocker service ps 服务: 查看服务任务分布',
      tags: ['service', 'swarm', '列表', '副本']
    },
    {
      cmd: 'docker stack deploy',
      title: '部署 Swarm 栈',
      cat: '系统',
      desc: '按 compose 文件部署或更新一整套 Swarm 服务（stack），支持 -c 指定文件、--with-registry-auth 传递仓库凭据。',
      usage: 'docker stack deploy -c compose.yaml 栈名',
      example: 'docker stack deploy -c docker-compose.yml myapp\n# 部署或更新栈\n\ndocker stack services myapp\n# 查看栈内服务\n\ndocker stack rm myapp\n# 删除整个栈\n\ndocker stack ls\n# 列出所有栈\n\ndocker stack ps myapp\n# 查看栈内各任务运行在哪些节点',
      opts: '-c, --compose-file 文件: 指定 compose 文件，必需\n--with-registry-auth: 向节点传递仓库登录凭据\n--prune: 删除配置中不再需要的服务（较新版本）\n栈名: 栈的唯一名称\ndocker stack rm 栈名: 删除整个栈',
      tags: ['stack', 'swarm', '部署', 'compose']
    },
    {
      cmd: 'docker secret create',
      title: '创建 Swarm 密钥',
      cat: '系统',
      desc: '创建 Swarm secret，内容加密存放在管理节点，容器内以文件形式挂载；避免把密码写进镜像或环境变量。',
      usage: 'docker secret create 名称 文件',
      example: 'printf "s3cr3t" | docker secret create db_password -\n# 从标准输入创建\n\ndocker secret create tls_key ./server.key\n# 从文件创建\n\ndocker secret ls\n\ndocker secret ls\n# 列出所有密钥\n\ndocker secret rm db_password\n# 删除密钥',
      opts: '-l, --label KEY=VALUE: 添加标签\n名称: secret 名称\n文件: 内容文件路径，- 表示从标准输入读取\ndocker secret ls: 列出密钥\ndocker secret inspect 名称: 查看详情',
      tags: ['secret', '密钥', 'swarm', '安全']
    },
    {
      cmd: 'docker config create',
      title: '创建 Swarm 配置',
      cat: '系统',
      desc: '创建 Swarm 配置对象（非敏感配置），以文件形式挂载到服务容器，便于集中管理配置文件。',
      usage: 'docker config create 名称 文件',
      example: 'docker config create nginx_conf ./nginx.conf\n# 从文件创建配置\n\ndocker config ls\n# 查看配置列表\n\ndocker config inspect nginx_conf\n\ndocker config ls\n# 列出所有配置\n\ndocker config inspect nginx_conf\n# 查看配置内容',
      opts: '-l, --label KEY=VALUE: 添加标签\n名称: config 名称\n文件: 配置文件路径，- 表示从标准输入读取\ndocker config ls: 列出配置\ndocker config inspect 名称: 查看配置内容',
      tags: ['config', '配置', 'swarm', '挂载']
    },
    {
      cmd: 'docker run -v',
      title: '挂载卷或主机目录',
      cat: '容器',
      desc: '把宿主机目录或命名卷挂载到容器，:ro 只读、:rw 可写；命名卷由 Docker 管理，适合持久化数据。',
      usage: 'docker run -v 来源:目标[:ro] 镜像',
      example: 'docker run -d --name web -v /srv/html:/usr/share/nginx/html:ro nginx\n# 只读挂载静态目录\n\ndocker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:16\n# 使用命名卷持久化\n\ndocker volume ls\n# 查看命名卷',
      opts: '-v 来源:目标[:模式]: 挂载，来源可为宿主路径或命名卷\n:ro: 只读挂载\n:rw: 可写（默认）\n--mount type=volume|bind,source=...,target=...: 更明确的写法\n注意: Windows 路径建议用 D:/data 形式',
      tags: ['volume', '挂载', '持久化', '只读']
    },
    {
      cmd: 'docker run --network',
      title: '指定容器网络',
      cat: '容器',
      desc: '指定容器加入的网络，同一自定义网络内可通过容器名互相解析；--network host 直接使用宿主机网络。',
      usage: 'docker run --network 网络名 镜像',
      example: 'docker network create appnet\n# 先创建网络\n\ndocker run -d --name db --network appnet postgres:16\ndocker run -d --name api --network appnet myapp:1.0\n# 同网络内用容器名互访\n\ndocker run --rm --network host nginx\n# 使用宿主机网络（Linux）\n\ndocker run -d --name api --network mynet --network-alias api.myapp myapp:1.0\n# 在网络内额外指定别名，其他容器可用别名访问',
      opts: '--network 网络名: 加入指定网络\n--network host: 使用宿主机网络（Linux）\n--network none: 不使用任何网络\n--network-alias 别名: 网络内额外 DNS 别名\n--ip IP: 指定静态 IP（需自定义网络）',
      tags: ['network', '网络', '容器名', 'host']
    },
    {
      cmd: 'docker run --name',
      title: '指定容器名称',
      cat: '容器',
      desc: '为容器指定唯一名称，便于后续 start/stop/logs/exec 引用；名称重复会报错，需先删除同名容器。',
      usage: 'docker run --name 名称 镜像',
      example: 'docker run -d --name web nginx:1.25\n# 指定容器名\n\ndocker logs web\ndocker exec -it web sh\n# 直接用名称操作\n\ndocker rm -f web\n# 删除同名容器后重建',
      opts: '--name 名称: 容器名，主机内必须唯一\n注意: 同名容器已存在会报错，需先删除或改名\n用途: 之后可直接用名称执行 logs/exec/stop 等操作',
      tags: ['name', '命名', '容器', '引用']
    },
    {
      cmd: 'docker run --entrypoint',
      title: '覆盖镜像入口点',
      cat: '容器',
      desc: '覆盖镜像的 ENTRYPOINT，常用于临时进入 shell 或运行调试命令；注意它不会自动带上镜像原来的默认参数。',
      usage: 'docker run --entrypoint 可执行文件 镜像 [参数]',
      example: 'docker run -it --entrypoint sh nginx:1.25\n# 覆盖入口进入 shell\n\ndocker run --rm --entrypoint cat myapp:1.0 /etc/os-release\n# 直接执行指定命令\n\ndocker run --entrypoint /bin/bash -it myapp:1.0',
      opts: '--entrypoint 可执行文件: 覆盖镜像 ENTRYPOINT\n注意: 不会自动带上镜像原本的 CMD 默认参数\n镜像 [参数...]: 参数作为覆盖后入口的参数',
      tags: ['entrypoint', '入口', '覆盖', '调试']
    },
    {
      cmd: 'docker run --memory',
      title: '限制容器内存',
      cat: '容器',
      desc: '限制容器可用内存，如 512m、1g；超出限制时容器可能被 OOM Killer 终止，可用 --memory-swap 控制交换。',
      usage: 'docker run --memory 限制 镜像',
      example: 'docker run -d --name api --memory 512m myapp:1.0\n# 限制 512 MiB\n\ndocker run -d --memory 1g --memory-swap 1g redis:7\n# 同时限制内存与交换\n\ndocker stats api\n# 观察内存使用',
      opts: '--memory 限制: 内存上限，如 512m、1g\n--memory-swap 限制: 内存加交换的总上限\n--memory-reservation 限制: 软限制，内存紧张时优先回收\n--oom-kill-disable: 禁用 OOM Kill（谨慎使用）',
      tags: ['memory', '内存限制', '资源', 'oom']
    },
    {
      cmd: 'docker run --cpus',
      title: '限制容器 CPU',
      cat: '容器',
      desc: '限制容器可使用的 CPU 核数，如 1.5 表示最多 1.5 个核；配合 --cpu-shares 调整相对权重。',
      usage: 'docker run --cpus 核数 镜像',
      example: 'docker run -d --name api --cpus 1.5 myapp:1.0\n# 最多使用 1.5 个核\n\ndocker run -d --cpus 0.5 --memory 256m busybox sleep 3600\n# 半核加内存限制\n\ndocker stats --no-stream api',
      opts: '--cpus 核数: CPU 核数上限，如 1.5\n--cpu-shares 权重: 相对权重，默认 1024\n--cpuset-cpus CPU列表: 限定使用的核，如 0,1\n--cpu-quota / --cpu-period: 底层 CFS 配额参数',
      tags: ['cpus', 'CPU', '资源限制', '配额']
    },
    {
      cmd: 'docker run --env-file',
      title: '从文件加载环境变量',
      cat: '容器',
      desc: '从文件批量读取环境变量，文件每行 KEY=VALUE，支持 # 注释；比在命令行写多个 -e 更安全清晰。',
      usage: 'docker run --env-file 文件 镜像',
      example: 'docker run -d --name api --env-file .env.prod myapp:1.0\n# 从文件加载变量\n\n# .env.prod 示例\n# APP_ENV=prod\n# LOG_LEVEL=info\n\ndocker run --rm --env-file .env alpine env',
      opts: '--env-file 文件: 每行 KEY=VALUE，支持 # 注释\n-e KEY=VALUE: 可与单个环境变量混用\n注意: 空行或格式非法会导致容器启动失败',
      tags: ['env-file', '环境变量', '批量', '配置']
    },
    {
      cmd: 'docker run --health-cmd',
      title: '自定义健康检查',
      cat: '容器',
      desc: '自定义容器健康检查命令，配合 --health-interval、--health-retries、--health-timeout 控制探测节奏，状态见 docker ps 的 STATUS。',
      usage: 'docker run --health-cmd "命令" 镜像',
      example: 'docker run -d --name web \\\n  --health-cmd "curl -fsS http://localhost/ || exit 1" \\\n  --health-interval 10s --health-retries 3 nginx\n# 自定义健康检查\n\ndocker inspect --format "{{.State.Health.Status}}" web\n# 查看健康状态',
      opts: '--health-cmd "命令": 健康检查命令，返回 0 为健康\n--health-interval 时间: 探测间隔，如 10s\n--health-timeout 时间: 单次检查超时\n--health-retries N: 连续失败 N 次标记为 unhealthy\n--health-start-period 时间: 启动初期不计入失败次数',
      tags: ['health', '健康检查', '探活', '监控']
    },
    {
      cmd: 'docker exec -u',
      title: '以指定用户进入容器',
      cat: '容器',
      desc: '以指定用户（名称或 UID）在容器内执行命令，用于排查权限问题或以 root 进入受限容器。',
      usage: 'docker exec -u 用户 容器 命令',
      example: 'docker exec -u root -it web sh\n# 以 root 进入容器\n\ndocker exec -u 1000 web id\n# 以指定 UID 执行\n\ndocker exec -u www-data web ls -l /var/www',
      opts: '-u, --user 用户: 用户名或 UID，也可 UID:GID\n-it: 交互终端，进入 shell\n容器: 目标容器\n命令 [参数...]: 在容器内执行的命令',
      tags: ['exec', '用户', 'uid', '权限']
    },
    {
      cmd: 'docker build --platform',
      title: '指定构建目标平台',
      cat: '构建',
      desc: '指定构建目标平台（如 linux/amd64），在跨架构部署或配合 buildx 时使用；单平台构建可直接 --load。',
      usage: 'docker build --platform 平台 -t 镜像:标签 .',
      example: 'docker build --platform linux/amd64 -t myapp:amd64 .\n# 构建 amd64 镜像\n\ndocker build --platform linux/arm64 -t myapp:arm64 .\n# 构建 arm64 镜像\n\ndocker buildx build --platform linux/amd64,linux/arm64 -t myapp:multi --push .',
      opts: '--platform 平台: 如 linux/amd64、linux/arm64\n-t, --tag: 镜像名称与标签\n--load: 单平台构建后载入本地\n--push: 构建后直接推送到仓库\n注意: 跨平台运行需 QEMU / binfmt 支持',
      tags: ['build', 'platform', '架构', '跨平台']
    },
    {
      cmd: 'docker scan',
      title: '扫描镜像漏洞',
      cat: '镜像',
      desc: '调用 Snyk 扫描镜像中的已知漏洞（Docker Desktop 旧版功能，已逐步由 docker scout 取代）。',
      usage: 'docker scan 镜像[:标签]',
      example: 'docker scan nginx:1.25\n# 扫描镜像漏洞\n\ndocker scan --file Dockerfile myapp:1.0\n# 同时检查 Dockerfile\n\ndocker scout cves myapp:1.0\n# 新版可用 scout',
      opts: '--file Dockerfile: 同时检查 Dockerfile 中的依赖\n--severity 级别: 按严重级别过滤结果\n镜像[:标签]: 待扫描镜像\n说明: Docker Desktop 旧功能，已逐步由 docker scout 取代',
      tags: ['scan', '漏洞', '安全', 'snyk']
    },
    {
      cmd: 'docker trust',
      title: '镜像内容信任与签名',
      cat: '注册表',
      desc: '管理镜像内容信任（Docker Content Trust），为仓库配置签名密钥并对镜像签名，拉取时校验签名。',
      usage: 'docker trust key|signer|inspect|revoke ...',
      example: 'docker trust inspect --pretty myrepo/myapp:1.0\n# 查看签名信息\n\ndocker trust signer add --key alice.pub alice myrepo/myapp\n# 添加签名者\n\ndocker trust sign myrepo/myapp:1.0\n# 签名镜像',
      opts: 'docker trust inspect --pretty 镜像: 查看签名信息\ndocker trust sign 镜像: 为镜像签名\ndocker trust signer add --key 公钥 签名者 仓库: 添加签名者\ndocker trust revoke 镜像: 撤销签名\n说明: 设 DOCKER_CONTENT_TRUST=1 才会在拉取时校验',
      tags: ['trust', '签名', '内容信任', '安全']
    },
    {
      cmd: 'docker plugin',
      title: '管理 Docker 插件',
      cat: '系统',
      desc: '管理 Docker 插件（如卷、网络插件），支持安装、启用、禁用、查看与删除。',
      usage: 'docker plugin install|ls|enable|disable|rm ...',
      example: 'docker plugin ls\n# 列出已安装插件\n\ndocker plugin install vieux/sshfs\n# 安装卷插件\n\ndocker plugin enable vieux/sshfs\ndocker plugin inspect vieux/sshfs',
      opts: 'docker plugin ls: 列出已安装插件\ndocker plugin install 插件名: 安装插件\ndocker plugin enable / disable 插件名: 启用或禁用\ndocker plugin inspect 插件名: 查看详情\ndocker plugin rm 插件名: 删除插件',
      tags: ['plugin', '插件', 'volume', '扩展']
    },
    {
      cmd: 'docker events',
      title: '实时查看 Docker 事件',
      cat: '系统',
      desc: '实时输出 Docker 守护进程事件流（容器启停、镜像拉取等），可加 --filter 与 --since/--until 精确过滤。',
      usage: 'docker events [--filter 条件] [--since 时间]',
      example: 'docker events\n# 实时查看全部事件\n\ndocker events --filter type=container --filter event=die\n# 只看容器退出\n\ndocker events --since 10m --until 1m --filter type=image',
      opts: '-f, --filter 条件: 过滤，如 type=container、event=die\n--since / --until: 时间范围\n--format 模板: 自定义输出格式\n--details: 显示事件附加信息',
      tags: ['events', '事件', '监控', '排查']
    },
    {
      cmd: 'docker update',
      title: '更新运行中容器配置',
      cat: '容器',
      desc: '修改运行中容器的资源限制与重启策略，如内存、CPU、--restart；部分参数需要重新创建容器才能生效。',
      usage: 'docker update [选项] 容器...',
      example: 'docker update --memory 1g --memory-swap 1g api\n# 调整内存限制\n\ndocker update --cpus 2 api\n# 调整 CPU 配额\n\ndocker update --restart unless-stopped web\n# 修改重启策略\n\ndocker update --restart no web\n# 取消容器的自动重启策略',
      opts: '--memory 限制: 调整内存上限\n--cpus 核数: 调整 CPU 核数\n--restart 策略: 修改重启策略\n--cpu-shares 权重: 调整相对权重\n容器...: 目标容器，可多个\n注意: 仅部分参数可热更新，其余需重建容器',
      tags: ['update', '资源', '重启策略', '运行中']
    },
    {
      cmd: 'docker compose version / ls',
      title: '查看 Compose 版本与项目列表',
      cat: 'Compose',
      desc: '查看 Docker Compose 插件版本，或列出当前由 Compose 管理的项目。',
      usage: 'docker compose version | docker compose ls [选项]',
      example: 'docker compose version\n# 查看 Compose 插件版本\n\ndocker compose ls\n# 列出当前所有 Compose 项目及其状态\n\ndocker compose ls --format json\n# 以 JSON 输出，便于脚本解析',
      opts: 'docker compose version: 查看 Compose 插件版本\ndocker compose ls: 列出所有 Compose 项目\n--format json: 以 JSON 输出项目列表\n--all: 包含已停止的项目\n-f, --file 文件: 指定 compose 文件',
      tags: ['compose', 'version', 'ls', '项目']
    },
    {
      cmd: 'docker run --privileged',
      title: '以特权模式运行容器',
      cat: '容器',
      desc: '赋予容器接近宿主机的全部能力。仅用于确实需要内核能力的场景（如在容器内运行 Docker），会显著降低隔离性。',
      usage: 'docker run --privileged [选项] 镜像',
      example: 'docker run -d --privileged --name dind docker:dind\n# 在容器中运行 Docker Daemon（Docker-in-Docker）\n\ndocker run --rm --privileged ubuntu bash\n# 临时特权容器（权限极大，慎用）',
      opts: '--privileged: 赋予容器全部内核能力\n--cap-add 能力: 只添加指定能力，比特权模式更安全\n--device 设备路径: 暴露宿主机设备给容器\n警告: 特权模式显著降低隔离性，仅在必要时使用',
      tags: ['privileged', '特权', 'dind', '安全']
    },
    {
      cmd: 'docker run --shm-size',
      title: '设置容器共享内存大小',
      cat: '容器',
      desc: '调整容器内 /dev/shm 的大小，默认仅 64MB。运行 Chrome、Playwright 等浏览器时经常需要调大以避免崩溃。',
      usage: 'docker run --shm-size 大小 镜像',
      example: 'docker run --rm --shm-size 2g chromium:latest\n# 增大 /dev/shm，避免浏览器渲染进程崩溃\n\ndocker run -d --shm-size 512m --name app myapp:1.0\n# 按需调整共享内存上限',
      opts: '--shm-size 大小: /dev/shm 容量，如 2g、512m\n注意: 默认仅 64MB，Chrome、Playwright 等常需调大\n--ipc=host: 直接使用宿主机 IPC 命名空间（另一种方案）',
      tags: ['shm-size', '共享内存', 'chromium', '浏览器']
    },
    {
      cmd: 'docker run -w / --workdir',
      title: '指定容器工作目录',
      cat: '容器',
      desc: '设置容器启动后的当前工作目录；若配合 -v 挂载主机目录，可直接在该目录执行构建或测试命令。',
      usage: 'docker run -w 目录 [选项] 镜像 [命令]',
      example: 'docker run --rm -w /app node:20 pwd\n# 指定容器内工作目录\n\ndocker run --rm -v "$PWD:/app" -w /app node:20 npm install\n# 挂载当前目录并设为工作目录',
      opts: '-w, --workdir 目录: 容器内工作目录，不存在会自动创建\n-v 宿主目录:容器目录: 常配合挂载使用\n命令 [参数...]: 在该目录下执行',
      tags: ['workdir', '工作目录', 'w', '挂载']
    },
    {
      cmd: 'docker run -u / --user',
      title: '以指定用户运行容器',
      cat: '容器',
      desc: '以指定的用户名或 UID:GID 运行容器内进程，常用于避免容器写入的文件属主为 root。',
      usage: 'docker run -u 用户名|UID:GID [选项] 镜像 [命令]',
      example: 'docker run --rm -u 1000:1000 myapp:1.0 id\n# 以指定 UID:GID 运行\n\ndocker run --rm -u "$(id -u):$(id -g)" -v "$PWD:/app" -w /app node:20 npm test\n# 与当前主机用户保持一致（Linux / WSL）',
      opts: '-u, --user 用户: 用户名、UID 或 UID:GID\n说明: 避免容器写出的文件属主为 root\n"$(id -u):$(id -g)": 与当前主机用户一致（Linux / WSL）',
      tags: ['user', '用户', 'uid', '权限']
    },
    {
      cmd: 'docker run --add-host',
      title: '向容器 hosts 文件添加记录',
      cat: '容器',
      desc: '在容器的 /etc/hosts 中追加一条主机名映射，无需修改镜像即可让容器解析特定域名。',
      usage: 'docker run --add-host 主机名:IP [选项] 镜像',
      example: 'docker run --rm --add-host host.docker.internal:host-gateway alpine sh\n# 容器内访问宿主机（Linux，Docker 20.10+）\n\ndocker run --rm --add-host db:192.168.1.20 myapp:1.0\n# 手动指定数据库主机地址',
      opts: '--add-host 主机名:IP: 追加一条 /etc/hosts 记录，可多次\nhost.docker.internal:host-gateway: 容器内访问宿主机（20.10+）\n注意: 容器重建后需重新指定，或写入 compose 配置',
      tags: ['add-host', 'hosts', '解析', 'host-gateway']
    },
    {
      cmd: 'docker service update',
      title: '更新 Swarm 服务配置',
      cat: '系统',
      desc: '更新已存在服务的副本数、镜像、环境变量等配置，默认执行滚动更新；--rollback 可回退到上一版本。',
      usage: 'docker service update [选项] 服务',
      example: 'docker service update --replicas 3 web\n# 扩缩容到 3 个副本\n\ndocker service update --image myapp:2.0 web\n# 滚动更新镜像版本\n\ndocker service update --rollback web\n# 回滚到上一版本',
      opts: '--replicas N: 调整副本数量\n--image 镜像:标签: 滚动更新镜像版本\n--rollback: 回退到上一版本\n--update-parallelism N: 每批并行更新的任务数\n--update-delay 时间: 每批更新之间的间隔\n服务: 目标服务名',
      tags: ['service', 'update', 'swarm', '滚动更新']
    },
    {
      cmd: 'docker node ls',
      title: '查看 Swarm 集群节点',
      cat: '系统',
      desc: '列出 Swarm 集群中所有节点，显示身份、状态与可用性；管理节点前带星号。',
      usage: 'docker node ls | docker node inspect 节点',
      example: 'docker node ls\n# 列出集群节点（管理节点带 * 标记）\n\ndocker node inspect worker-1\n# 查看节点详情\n\ndocker node ps worker-1\n# 查看该节点上运行的任务',
      opts: 'docker node ls: 列出集群节点\ndocker node inspect 节点: 查看节点详情\ndocker node ps 节点: 查看节点上运行的任务\ndocker node promote / demote 节点: 提升或降级节点角色\n说明: 管理节点前带 * 标记',
      tags: ['node', 'swarm', '集群', '节点']
    }
  ];


  window.DockerData = { CATS: CATS, COMMANDS: COMMANDS };
})();
