#!/bin/bash
set -e

# ===============================================
# 英动上门体育 HTTPS 一键部署脚本（直接使用 pem/key）
# 作者：ChatGPT（王江浩专用专版）
# ===============================================

DOMAIN="aliyun.jianghao.xyz"
PROJECT_DIR="/var/www/yd-sports"
NGINX_SSL_DIR="/etc/nginx/ssl/${DOMAIN}"
NGINX_CONF="/etc/nginx/sites-available/yd-sports.conf"

echo "🚀 [1/5] 开始 HTTPS 证书直接部署..."

# 确保 Nginx 已安装
if ! command -v nginx &> /dev/null; then
  echo "⚙️ 安装 nginx 中..."
  sudo apt update && sudo apt install -y nginx
fi

# 创建证书目录
sudo mkdir -p "$NGINX_SSL_DIR"

# 拷贝证书文件
if [ -f "${PROJECT_DIR}/${DOMAIN}.pem" ] && [ -f "${PROJECT_DIR}/${DOMAIN}.key" ]; then
  sudo cp "${PROJECT_DIR}/${DOMAIN}.pem" "${NGINX_SSL_DIR}/fullchain.pem"
  sudo cp "${PROJECT_DIR}/${DOMAIN}.key" "${NGINX_SSL_DIR}/privkey.pem"
  echo "✅ 已成功拷贝证书文件："
  echo " - 公钥：${NGINX_SSL_DIR}/fullchain.pem"
  echo " - 私钥：${NGINX_SSL_DIR}/privkey.pem"
else
  echo "❌ 未找到 ${DOMAIN}.pem 或 ${DOMAIN}.key 文件，请检查路径。"
  exit 1
fi

# 写入 Nginx 配置
echo "🛠️ [2/5] 写入 Nginx 配置文件..."

sudo bash -c "cat > ${NGINX_CONF}" <<EOF
# ==============================================================
# 英动上门体育 - HTTPS 配置（直接使用手动证书）
# ==============================================================

server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${DOMAIN} www.${DOMAIN};

    root ${PROJECT_DIR}/frontend;
    index index.html;

    ssl_certificate ${NGINX_SSL_DIR}/fullchain.pem;
    ssl_certificate_key ${NGINX_SSL_DIR}/privkey.pem;
    ssl_session_timeout 5m;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 前端静态资源
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # 后端 API 转发
    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }

    # 上传目录
    location /uploads/ {
        alias ${PROJECT_DIR}/backend/public/uploads/;
        autoindex off;
        expires 30d;
    }

    access_log /var/log/nginx/yd-sports-access.log;
    error_log  /var/log/nginx/yd-sports-error.log;
}
EOF

# 启用配置并重启 Nginx
echo "🔁 [3/5] 验证并重载 Nginx..."
sudo ln -sf ${NGINX_CONF} /etc/nginx/sites-enabled/yd-sports.conf
sudo nginx -t && sudo systemctl reload nginx

# 启动 Node 后端
echo "🚦 [4/5] 检查 PM2/Node 状态..."
if command -v pm2 &> /dev/null; then
  pm2 start ${PROJECT_DIR}/ecosystem.config.js || pm2 restart yd-sports-backend
  pm2 save
else
  echo "⚠️ 未检测到 PM2，可手动启动："
  echo "   cd ${PROJECT_DIR}/backend && node app.js &"
fi

# 检查状态
echo "🟢 [5/5] 检查服务状态..."
sudo ss -tulnp | grep -E 'nginx|node' || echo "⚠️ 未检测到端口监听，请检查服务。"

echo "✅ 部署完成！网站已启用 HTTPS："
echo "👉 https://${DOMAIN}"
