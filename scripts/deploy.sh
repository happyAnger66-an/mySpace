#!/usr/bin/env bash
#
# 云服务器一键部署：安装依赖、重建原生模块、构建生产包。
# 用法（在项目仓库根目录执行，或任意路径：bash scripts/deploy.sh）：
#   chmod +x scripts/deploy.sh
#   ./scripts/deploy.sh
#   ./scripts/deploy.sh --pull              # 若存在 .git，先 git pull
#   ./scripts/deploy.sh --skip-install      # 跳过 npm ci（仅当依赖未变时）
#   ./scripts/deploy.sh --pm2-restart         # 构建后 pm2 restart
#   ./scripts/deploy.sh --pull --pm2-restart  # 拉代码 + 构建 + 重启 PM2
#
# 依赖：Node.js >= 18、npm；可选 git、pm2。
# 首次上线前请配置环境变量（可复制 .env.example 为 .env.production 等），
# 并保证 data/ 目录可写（SQLite 访问量统计）。
#

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export NODE_ENV=production

PULL=0
SKIP_INSTALL=0
PM2_ACTION=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --pull) PULL=1 ;;
    --skip-install) SKIP_INSTALL=1 ;;
    --pm2-restart) PM2_ACTION="restart" ;;
    --pm2-start) PM2_ACTION="start" ;;
    -h|--help)
      grep '^#' "$0" | grep -v '^#!/' | sed 's/^# //' | sed 's/^#//' | head -40
      exit 0
      ;;
    *)
      echo "未知参数: $1" >&2
      exit 1
      ;;
  esac
  shift
done

echo "[deploy] 目录: $ROOT"

if [[ "${PULL}" -eq 1 ]]; then
  if [[ -d "${ROOT}/.git" ]]; then
    echo "[deploy] git pull --ff-only"
    git -C "${ROOT}" pull --ff-only
  else
    echo "[deploy] 无 .git 目录，跳过 git pull"
  fi
fi

if [[ "${SKIP_INSTALL}" -eq 0 ]]; then
  echo "[deploy] npm ci"
  npm ci
  echo "[deploy] npm rebuild better-sqlite3（Linux 服务器必需）"
  npm rebuild better-sqlite3 || {
    echo "[deploy] 警告: better-sqlite3 重建失败，若运行时报 native 错误请检查 build-essential / python3" >&2
  }
fi

mkdir -p "${ROOT}/logs"

echo "[deploy] npm run build"
npm run build

case "${PM2_ACTION}" in
  restart)
    if command -v pm2 >/dev/null 2>&1; then
      if pm2 describe myspace-blog >/dev/null 2>&1; then
        echo "[deploy] pm2 restart myspace-blog"
        pm2 restart myspace-blog
      else
        echo "[deploy] PM2 中无进程 myspace-blog，执行 pm2 start"
        pm2 start "${ROOT}/ecosystem.config.cjs"
      fi
    else
      echo "[deploy] 未安装 pm2，跳过。安装: npm i -g pm2" >&2
    fi
    ;;
  start)
    if command -v pm2 >/dev/null 2>&1; then
      echo "[deploy] pm2 start ecosystem.config.cjs"
      pm2 start "${ROOT}/ecosystem.config.cjs"
      echo "[deploy] 可选: pm2 save && pm2 startup（开机自启）"
    else
      echo "[deploy] 未安装 pm2" >&2
    fi
    ;;
esac

echo "[deploy] 完成。"
echo "[deploy] 前台启动: cd ${ROOT} && NODE_ENV=production npm start"
echo "[deploy] 默认端口 3000；修改端口: PORT=8080 npm start 或设置 .env"
