/**
 * PM2 配置：cd 到项目根目录后执行
 *   pm2 start ecosystem.config.cjs
 *   pm2 save
 * 部署脚本带 --pm2-restart 时会 restart 或首次 start。
 */
const path = require("path");

module.exports = {
  apps: [
    {
      name: "myspace-blog",
      cwd: __dirname,
      script: path.join(__dirname, "node_modules/next/dist/bin/next"),
      args: "start",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
      },
      error_file: path.join(__dirname, "logs/pm2-error.log"),
      out_file: path.join(__dirname, "logs/pm2-out.log"),
      merge_logs: true,
      time: true,
    },
  ],
};
