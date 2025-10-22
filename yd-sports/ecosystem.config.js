/**
 * 英动上门体育 - PM2 启动配置文件
 * 文件路径：/ecosystem.config.js
 * 启动命令：pm2 start ecosystem.config.js
 */

module.exports = {
  apps: [
    {
      name: 'yd-sports-backend',                 // 应用名称
      script: './backend/app.js',                // 启动文件路径
      cwd: '/var/www/yd-sports',                 // 工作目录
      instances: 1,                              // 实例数（可改为 'max' 启用多核）
      exec_mode: 'fork',                         // 运行模式（fork/cluster）
      watch: false,                              // 禁用监听
      autorestart: true,                         // 异常自动重启
      max_memory_restart: '1G',                  // 内存超限重启
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        DB_HOST: '47.108.220.6',
        DB_USER: 'root',
        DB_PASSWORD: '*13421893219Wjh',
        DB_NAME: 'yd_sports',
        JWT_SECRET: 'hujiying2025',
      },
      error_file: '/var/www/yd-sports/logs/err.log',
      out_file: '/var/www/yd-sports/logs/out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
