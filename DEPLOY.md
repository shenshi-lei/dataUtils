# 服务器部署（Linux + systemd + Nginx + HTTPS）

项目默认仍是本地离线工具箱；只有「接口调试」的保存、代理和认证接口走服务端。公网部署时，服务端增加了会话登录与按用户隔离的工作区。

## 架构

```
访客 → Nginx(443 TLS) → 127.0.0.1:8080 Node
                          ├─ 会话 cookie（HttpOnly / Secure / SameSite=Lax）
                          └─ data/users/<用户名哈希>/api-client-workspace.json
```

Node 只监听回环地址（可用 `HOST` 环境变量改，但公网环境不要这样做），外部只能经 Nginx 访问。登录、密码校验、CSRF、限流都在 Node 里完成。

## 1. 准备

```bash
# Node 18+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx

# 专用系统账号，禁止登录
sudo useradd -r -s /usr/sbin/nologin datautils

# 部署到 /opt/datautils
sudo mkdir -p /opt/datautils
sudo git clone <你的仓库地址> /opt/datautils
# 或：sudo cp -r . /opt/datautils （从本地上传整个目录）

sudo chown -R datautils:datautils /opt/datautils/data
sudo chmod 750 /opt/datautils/data
```

项目零第三方依赖，**不需要 `npm install`**。

## 2. 创建账号

```bash
cd /opt/datautils
sudo -u datautils node scripts/manage-users.js add alice
sudo -u datautils node scripts/manage-users.js add bob
sudo -u datautils node scripts/manage-users.js list
```

密码不会回显；也可用 `PASSWORD='强密码' node scripts/manage-users.js add alice` 非交互传入。改密码用 `passwd`，删用户用 `remove`。

用户文件为 `data/users.json`（密码用 scrypt 加盐哈希，权限 600）。如果之前有单用户版遗留的 `data/api-client-workspace.json`，会在该用户第一次登录时自动复制到他自己的目录。

## 3. Nginx 与 HTTPS

把 `deploy/nginx.conf` 复制到 `/etc/nginx/sites-available/datautils`，改掉 `server_name`，然后：

```bash
sudo ln -s /etc/nginx/sites-available/datautils /etc/nginx/sites-enabled/datautils
sudo nginx -t
sudo certbot --nginx -d your.domain.com
sudo systemctl reload nginx
```

HTTPS 不只是为了加密：AES / SHA / JWT 依赖 WebCrypto，只有安全上下文才能用，局域网裸 HTTP 会直接报错。

## 4. systemd

```bash
sudo cp deploy/datautils.service /etc/systemd/system/datautils.service
sudo systemctl daemon-reload
sudo systemctl enable --now datautils
sudo systemctl status datautils
```

环境变量说明：

| 变量 | 默认 | 作用 |
|---|---|---|
| `PORT` | `8080` | 监听端口 |
| `HOST` | `127.0.0.1` | 监听地址；反代场景保持默认 |
| `ENABLE_SCRIPTS` | `false` | 是否允许 Pre-request / Tests 脚本 |
| `COOKIE_SECURE` | `true` | 内网纯 HTTP 调试时可设为 `false` |

**`ENABLE_SCRIPTS` 强烈建议保持 `false`。** 脚本在 Node 的 `vm` 里执行，`vm` 不是安全边界；多人共用服务器时不应让登录用户执行服务端代码。关闭后带脚本的请求会被 403 拒绝，其余请求正常。

## 5. 验证

```bash
curl -s https://your.domain.com/api/health        # {"ok":true,...}
curl -s -o /dev/null -w '%{http_code}\n' https://your.domain.com/api/workspace
# 未登录应为 401，登录页会拦截

# 用 alice 与 bob 分别登录，各保存一次工作区，确认：
ls -l /opt/datautils/data/users/*/api-client-workspace.json
# 两份内容互不影响

sudo journalctl -u datautils -f
```

## 6. 安全与运维要点

- **会话只存内存**：重启服务后所有人需重新登录（cookie 只是随机 id，无敏感信息）。
- **登录防爆破**：同一 IP + 用户名 15 分钟内失败 5 次即锁定；CSRF token 随 `/api/me` 下发，写操作必须带 `X-CSRF-Token`。
- **代理限流**：每用户每分钟 30 次；SSRF 防护保留（拒绝本机、内网、元数据地址及解析到内网的域名）。
- **数据明文**：`data/users.json` 与工作区里的环境变量、token 都是明文可读，备份也要加密存放；`data/` 已加入 `.gitignore`，且静态路由不对外。
- **备份**：定期打包 `data/`；文件属主是 `datautils`，不要给其它用户读权限。
- **本地用法不变**：双击 `index.html` 或 `npm start` 时，若没有后端会进入离线模式，登录页不显示，所有本地工具照常可用。

## 已知限制

- 没有注册功能，账号由管理员用 CLI 创建；没有"记住我"与改密页面（改密走 CLI）。
- 不提供用户级角色/权限，所有登录用户可用的工具一致；数据按用户隔离。
- 服务端代理不跟随重定向；取消请求只中断浏览器到代理这一段。
