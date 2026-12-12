# Docker 部署（GitHub Actions → GHCR → 服务器）

流程：代码推到 GitHub → Actions 自动构建镜像并推送到 `ghcr.io` → 服务器 `docker compose pull` 拉取并启动。容器只跑 Node，HTTPS 仍由宿主机现有的 Nginx/Caddy 终结（配置沿用 `deploy/nginx.conf`，不用改）。

## 1. 准备 GitHub

1. 把代码提交并推送到 GitHub 仓库。
2. 进入仓库 **Settings → Actions → General → Workflow permissions**，选 **Read and write permissions**，这样 `GITHUB_TOKEN` 才有 `packages: write` 权限。
3. 推送后打开 **Actions** 页，等 `Build and publish Docker image` 跑完。成功后在仓库右侧的 **Packages** 里能看到 `ghcr.io/你的账号/你的仓库`。

镜像标签规则：默认分支打 `latest`，分支名、tag、`sha` 也会各打一个。公开仓库的镜像默认可匿名拉取；**私有仓库**需要在服务器上登录：

```bash
# 在 GitHub → Settings → Developer settings → Personal access tokens 创建
# 只需 read:packages 权限
echo '<PAT>' | docker login ghcr.io -u 你的账号 --password-stdin
```

## 2. 服务器部署

```bash
# 安装 Docker（已有可跳过）
curl -fsSL https://get.docker.com | sudo sh

# 建部署目录
sudo mkdir -p /opt/datautils-docker
cd /opt/datautils-docker

# 只需要 compose 文件，不需要完整源码
sudo cp <仓库>/docker-compose.yml .
sudo cp <仓库>/.env.example .env
sudo vi .env        # IMAGE=ghcr.io/你的账号/你的仓库:latest（仓库名必须小写）
```

宿主机 Nginx/Caddy 保持 `deploy/nginx.conf` 的配置，反代到 `127.0.0.1:8080` 即可。容器映射写死了 `127.0.0.1:8080:8080`，外部无法绕过反代直连。

启动：

```bash
docker compose pull
docker compose up -d
docker compose ps
docker compose logs -f datautils
curl -s http://127.0.0.1:8080/api/health    # {"ok":true,...}
```

## 3. 创建账号

账号存在持久化数据卷里，第一次部署后创建：

```bash
docker compose exec datautils node scripts/manage-users.js add alice
docker compose exec datautils node scripts/manage-users.js add bob
docker compose exec datautils node scripts/manage-users.js list
```

密码交互式输入、不回显；也可用环境变量非交互传入：

```bash
docker compose exec -T -e PASSWORD='强密码' datautils node scripts/manage-users.js add alice
```

然后访问 `https://你的域名/`，会看到登录页。

## 4. 数据与持久化

- 工作区和账号在命名卷 `datautils-data` 里（容器内 `/app/data`），对应宿主机路径可用 `docker volume inspect datautils-data` 查看。
- 容器以 `node` 用户运行（UID 1000），对 `/app/data` 有写权限。
- 想改用宿主机目录方便直接查看/备份，把 compose 里的命名卷改成注释里的 `./data:/app/data`，并在宿主机执行一次 `chown -R 1000:1000 ./data`。
- 备份示例：

```bash
cd /opt/datautils-docker
docker run --rm -v datautils-data:/data -v "$PWD":/backup alpine \
  tar czf /backup/datautils-data.tgz -C /data .
```

里面包含环境变量、token 等明文，备份文件要加密存放。

## 5. 更新与回滚

```bash
cd /opt/datautils-docker
docker compose pull
docker compose up -d          # 数据卷不受影响
docker image prune -f         # 清理旧镜像
```

回滚：把 `.env` 里的 `IMAGE` 改成旧标签（如 `:sha-xxxxxxx`），再 `up -d`。注意会话只存内存，重启后所有人需重新登录。

## 6. 环境变量

| 变量 | compose 默认值 | 说明 |
|---|---|---|
| `IMAGE` | 占位地址 | 在 `.env` 里改成你的 GHCR 镜像 |
| `HOST` | `0.0.0.0` | 容器内必须监听所有网卡，否则映射端口连不上 |
| `PORT` | `8080` | 容器内监听端口 |
| `COOKIE_SECURE` | `true` | 有 HTTPS 时保持；纯内网 HTTP 调试可设 `false` |
| `ENABLE_SCRIPTS` | `false` | 多人环境保持关闭，`vm` 不是安全边界 |

## 7. 本地先试构建

推 GitHub 之前可以在本地验证镜像能跑：

```bash
docker build -t datautils:test .
docker run --rm -p 127.0.0.1:18080:8080 \
  -e HOST=0.0.0.0 -e COOKIE_SECURE=false datautils:test
# 另开终端：curl http://127.0.0.1:18080/api/health
```

本地裸 HTTP 时登录页能用，但 AES / JWT 等依赖 WebCrypto 的工具在远程 HTTP 下不可用；正式环境必须经 HTTPS 访问。

## 8. 常见问题

- **Actions 报 `denied: installation not allowed to Write packages`**：第 1 步的 Workflow permissions 没改成 Read and write。
- **服务器 `docker pull` 报 unauthorized**：仓库是私有的，需要 PAT + `docker login ghcr.io`；或把仓库可见性改成 Public。
- **容器起来但外部连不上**：确认 `HOST=0.0.0.0`、端口映射写的是 `127.0.0.1:8080:8080`，且宿主机反代配置指向 8080。
- **登录页不显示**：说明 `/api/me` 请求失败，可能是反代没把请求转过来，或浏览器访问的是静态文件而非 Node 服务。
- **工作区保存失败**：检查数据卷权限；若用 bind mount，确认宿主机 `./data` 属主是 UID 1000。
