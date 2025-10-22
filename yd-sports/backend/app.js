/**
 * ==============================================================
 * 英动上门体育 - Node.js 主入口文件 (app.js)
 * ==============================================================
 * 功能：
 *  - Express 后端核心
 *  - 统一加载所有模块路由
 *  - 统一上传文件中间件
 *  - 支持 JWT 登录校验、CORS、静态文件托管
 *  - 与 Nginx/PM2 配置完全匹配
 * ==============================================================
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');
const dotenv = require('dotenv');
const router = express.Router();
const courseController = require('../controllers/courseController');
dotenv.config();

// =============================================
// 应用初始化
// =============================================
const app = express();
const PORT = process.env.PORT || 3001;

// =============================================
// 中间件配置
// =============================================
app.use(cors()); // 允许跨域
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// =============================================
// 静态文件目录
// =============================================
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// =============================================
// 上传文件目录（头像、课程封面、评价头像等）
// =============================================
const uploadDirs = [
  path.join(__dirname, 'public/uploads/course'),
  path.join(__dirname, 'public/uploads/coach'),
  path.join(__dirname, 'public/uploads/comment'),
];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// =============================================
// 全局 Multer 配置（图片上传）
// =============================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 根据 URL 自动分类存储
    if (req.originalUrl.includes('/coach')) {
      cb(null, path.join(__dirname, 'public/uploads/coach'));
    } else if (req.originalUrl.includes('/course')) {
      cb(null, path.join(__dirname, 'public/uploads/course'));
    } else if (req.originalUrl.includes('/comment')) {
      cb(null, path.join(__dirname, 'public/uploads/comment'));
    } else {
      cb(null, path.join(__dirname, 'public/uploads'));
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  },
});

const upload = multer({ storage });
module.exports.upload = upload;

// =============================================
// JWT 校验中间件
// =============================================
const { authAdmin } = require('./middleware/authMiddleware');

// =============================================
// 导入各路由模块
// =============================================
const adminRouter = require('./routes/adminRouter');
const courseRouter = require('./routes/courseRouter');
const coachRouter = require('./routes/coachRouter');
const advantageRouter = require('./routes/advantageRouter');
const faqRouter = require('./routes/faqRouter');
const reservationRouter = require('./routes/reservationRouter');
const commentRouter = require('./routes/commentRouter');

// =============================================
// 路由挂载（所有接口前缀统一为 /api/...）
// =============================================
app.use('/api/admin', adminRouter);
app.use('/api/course', courseRouter);
app.use('/api/coach', coachRouter);
app.use('/api/advantage', advantageRouter);
app.use('/api/faq', faqRouter);
app.use('/api/reservation', reservationRouter);
app.use('/api/comment', commentRouter);

// =============================================
// 健康检查接口
// =============================================
app.get('/', (req, res) => {
  res.send('✅ 英动上门体育后端服务已启动！');
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'yd-sports-backend',
    timestamp: new Date().toISOString(),
  });
});

// =============================================
// 404 处理
// =============================================
app.use((req, res, next) => {
  res.status(404).json({ code: 404, msg: '接口不存在' });
});

// =============================================
// 全局错误捕获
// =============================================
app.use((err, req, res, next) => {
  console.error('❌ 全局错误捕获：', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误' });
});

// =============================================
// 启动服务
// =============================================
app.listen(PORT, () => {
  console.log(`🚀 服务器已启动: http://127.0.0.1:${PORT}`);
});

// =============================================
// 环境变量示例（用于 ecosystem.config.js 或 .env）
// =============================================
// DB_HOST=47.108.220.6
// DB_USER=root
// DB_PASSWORD=*13421893219Wjh
// DB_NAME=yd_sports
// JWT_SECRET=hujiying2025
// PORT=3001
