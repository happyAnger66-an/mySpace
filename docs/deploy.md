# 安装与部署说明

本文说明如何在 Linux 云服务器上部署 **mySpace** 博客（Next.js 应用）。

## 1. 环境要求

| 依赖 | 说明 |
|------|------|
| **Node.js** | 建议 **18.x 或 20.x LTS**（与本地开发一致） |
| **npm** | 随 Node 安装即可 |
| **Git** | 若使用仓库拉取代码则需要 |
| **编译工具** | `better-sqlite3` 含原生模块，需能本地编译；Debian/Ubuntu 示例：`sudo apt install -y build-essential python3` |

可选：

- **PM2**：进程守护与开机自启（推荐生产环境）
- **Nginx / Caddy**：反向代理与 HTTPS（可选，见下文）

## 2. 获取代码

```bash
cd /var/www   # 或你的部署目录
git clone <你的仓库地址> mySpace
cd mySpace
```

若已克隆，更新时使用：

```bash
cd /path/to/mySpace
git pull --ff-only
```

## 3. 环境变量

在项目根目录创建 `.env.production` 或 `.env`（Next.js 会按环境加载），可参考仓库中的 `.env.example`。

建议至少配置：

| 变量 | 说明 |
|------|------|
| `NEXT_PUBLIC_SITE_URL` | 站点对外访问的 **https 完整根地址**（无尾部 `/`），用于 OG、canonical 等，如 `https://blog.example.com` |
| `DATABASE_PATH` | 可选；SQLite 数据库路径，默认项目下 `./data/views.sqlite`。自定义时请保证目录可写、进程有权限 |

评论（Giscus）、其他 `NEXT_PUBLIC_*` 按需从 `.env.example` 拷贝并填写。

## 4. 一键部署脚本

项目提供 `scripts/deploy.sh`，在项目**根目录**执行：

```bash
chmod +x scripts/deploy.sh   # 首次
./scripts/deploy.sh
```

等价命令：

```bash
npm run deploy
```

脚本会依次：

1. `npm ci`（依据 `package-lock.json` 安装依赖）
2. `npm rebuild better-sqlite3`（Linux 上编译原生模块，失败时会警告）
3. `npm run build`（Next 构建 + Pagefind 索引）
4. 自动创建 `logs/` 目录（供 PM2 日志使用）

### 常用参数

| 参数 | 含义 |
|------|------|
| `--pull` | 若存在 `.git`，先执行 `git pull --ff-only` |
| `--skip-install` | 跳过 `npm ci`（依赖未变化、仅改内容时可加快发布） |
| `--pm2-restart` | 构建完成后：若已安装 PM2，则重启应用名 `myspace-blog`；若尚未创建则执行 `pm2 start ecosystem.config.cjs` |
| `--pm2-start` | 构建完成后执行 `pm2 start ecosystem.config.cjs` |

典型发版流程：

```bash
./scripts/deploy.sh --pull --pm2-restart
```

## 5. PM2 常驻与日志

配置文件：**`ecosystem.config.cjs`**（与 `package.json` 同级）。

首次启动：

```bash
cd /path/to/mySpace
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup   # 按屏幕提示配置 systemd 开机自启
```

- 进程名：**myspace-blog**
- 默认端口：**3000**（可在 `ecosystem.config.cjs` 的 `env.PORT` 修改）
- 日志目录：`logs/pm2-out.log`、`logs/pm2-error.log`

常用命令：

```bash
pm2 status
pm2 logs myspace-blog
pm2 restart myspace-blog
```

未使用 PM2 时，可在项目根目录前台运行：

```bash
NODE_ENV=production npm start
```

默认监听 `3000`；临时改端口：`PORT=8080 npm start`。

## 6. 数据与权限

- 访问量统计使用 **SQLite**，默认路径为项目下 **`data/views.sqlite`**。
- 请确保运行 Node 的用户对 **`data/`** 目录有读写权限；若使用自定义 `DATABASE_PATH`，同理保证父目录可写。

## 7. Nginx 反向代理示例（可选）

将域名 HTTPS 流量反向代理到本机 `127.0.0.1:3000`，示例片段：

```nginx
server {
    listen 443 ssl;
    server_name blog.example.com;

    # ssl_certificate / ssl_certificate_key 略

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection upgrade;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

配置完成后，将 `NEXT_PUBLIC_SITE_URL` 设为对应的 `https://blog.example.com`。

## 8. 常见问题

**构建或启动报错：找不到 better-sqlite3 原生模块**

- 在服务器上执行：`npm rebuild better-sqlite3`
- 确认已安装 `build-essential`、Python 等编译依赖；Node 主版本尽量与构建环境一致。

**Pagefind 搜索无索引**

- 确保执行过 `npm run build`（脚本已包含 Pagefind 生成步骤）。
- 确认 `public/pagefind/` 在构建产物中存在。

**端口被占用**

- 修改 `PORT` 或 `ecosystem.config.cjs` 中的 `PORT`，并同步 Nginx `proxy_pass` 的目标端口。

---

发布流程小结：**装环境 → 配 `.env` → `./scripts/deploy.sh --pull --pm2-restart` →（可选）Nginx + HTTPS**。
