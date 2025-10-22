/**
 * 文件路径: backend/routes/commentRouter.js
 * 模块说明: 学员评价管理模块（含头像上传）
 * 功能: 获取评价列表、新增、编辑、删除
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

// ===================== 文件上传配置 =====================
const uploadDir = path.join(__dirname, '../public/uploads/comment');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `comment_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ storage });

// ===================== 路由定义 =====================

/**
 * 1️⃣ 获取评价列表
 * GET /api/comment/list
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM comment ORDER BY id DESC');
    const result = rows.map(item => ({
      ...item,
      avatar: item.avatar
        ? `http://aliyun.jianghao.xyz:3001${item.avatar}`
        : null
    }));
    res.send({ code: 200, msg: '获取成功', data: result });
  } catch (err) {
    console.error('获取评价列表失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 获取评价详情
 * GET /api/comment/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM comment WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '评价不存在' });
    }
    const comment = rows[0];
    if (comment.avatar) {
      comment.avatar = `http://aliyun.jianghao.xyz:3001${comment.avatar}`;
    }
    res.send({ code: 200, msg: '获取成功', data: comment });
  } catch (err) {
    console.error('获取评价详情失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 新增评价
 * POST /api/comment/add
 * Content-Type: multipart/form-data
 */
router.post('/add', authAdmin, upload.single('avatar'), async (req, res, next) => {
  try {
    const { username, content, course } = req.body;
    const file = req.file;

    if (!username || !content || !course || !file) {
      return res.status(400).send({ code: 400, msg: '姓名、课程、内容与头像为必填项' });
    }

    const avatarUrl = `/uploads/comment/${file.filename}`;
    const sql = `
      INSERT INTO comment (username, avatar, content, course)
      VALUES (?, ?, ?, ?)
    `;
    await dbPool.query(sql, [username, avatarUrl, content, course]);
    res.send({ code: 200, msg: '新增评价成功' });
  } catch (err) {
    console.error('新增评价失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 编辑评价
 * PUT /api/comment/edit/:id
 * Content-Type: multipart/form-data
 */
router.put('/edit/:id', authAdmin, upload.single('avatar'), async (req, res, next) => {
  try {
    const { username, content, course } = req.body;
    const id = req.params.id;

    const [rows] = await dbPool.query('SELECT avatar FROM comment WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '评价不存在' });
    }

    let avatarUrl = rows[0].avatar;
    if (req.file) {
      avatarUrl = `/uploads/comment/${req.file.filename}`;
      // 删除旧文件
      const oldPath = path.join(__dirname, '../public', rows[0].avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const sql = `
      UPDATE comment
      SET username=?, avatar=?, content=?, course=?
      WHERE id=?
    `;
    await dbPool.query(sql, [username, avatarUrl, content, course, id]);
    res.send({ code: 200, msg: '编辑评价成功' });
  } catch (err) {
    console.error('编辑评价失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除评价
 * DELETE /api/comment/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;

    const [rows] = await dbPool.query('SELECT avatar FROM comment WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '评价不存在' });
    }

    const avatarPath = path.join(__dirname, '../public', rows[0].avatar);
    if (fs.existsSync(avatarPath)) fs.unlinkSync(avatarPath);

    await dbPool.query('DELETE FROM comment WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除评价成功' });
  } catch (err) {
    console.error('删除评价失败:', err);
    next(err);
  }
});

module.exports = router;
