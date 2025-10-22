/**
 * 文件路径: backend/routes/coachRouter.js
 * 模块说明: 教练管理模块
 * 功能: 教练信息的新增、编辑、删除、查询
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

// ===================== 文件上传配置 =====================
const uploadDir = path.join(__dirname, '../public/uploads/coach');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `coach_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ storage });

// ===================== 路由定义 =====================

/**
 * 1️⃣ 获取教练列表
 * GET /api/coach/list
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM coach ORDER BY sort ASC, id DESC');
    const result = rows.map(coach => ({
      ...coach,
      avatar: coach.avatar ? `http://aliyun.jianghao.xyz:3001${coach.avatar}` : null
    }));
    res.send({ code: 200, msg: '获取成功', data: result });
  } catch (err) {
    console.error('获取教练列表失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 获取教练详情
 * GET /api/coach/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM coach WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '教练不存在' });
    }
    const coach = rows[0];
    if (coach.avatar) {
      coach.avatar = `http://aliyun.jianghao.xyz:3001${coach.avatar}`;
    }
    res.send({ code: 200, msg: '获取成功', data: coach });
  } catch (err) {
    console.error('获取教练详情失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 新增教练
 * POST /api/coach/add
 * Content-Type: multipart/form-data
 */
router.post('/add', authAdmin, upload.single('avatar'), async (req, res, next) => {
  try {
    const { name, title, intro, sort, is_show } = req.body;
    const file = req.file;

    if (!name || !title || !intro || !file) {
      return res.status(400).send({ code: 400, msg: '姓名、职称、简介与头像为必填项' });
    }

    const avatarUrl = `/uploads/coach/${file.filename}`;
    const sql = `
      INSERT INTO coach (name, title, intro, sort, is_show, avatar)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await dbPool.query(sql, [name, title, intro, sort || 0, is_show || 1, avatarUrl]);

    res.send({ code: 200, msg: '新增教练成功' });
  } catch (err) {
    console.error('新增教练失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 编辑教练
 * PUT /api/coach/edit/:id
 * Content-Type: multipart/form-data
 */
router.put('/edit/:id', authAdmin, upload.single('avatar'), async (req, res, next) => {
  try {
    const id = req.params.id;
    const { name, title, intro, sort, is_show } = req.body;

    const [rows] = await dbPool.query('SELECT avatar FROM coach WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '教练不存在' });
    }

    let avatarUrl = rows[0].avatar;
    if (req.file) {
      avatarUrl = `/uploads/coach/${req.file.filename}`;
      const oldPath = path.join(__dirname, '../public', rows[0].avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const sql = `
      UPDATE coach
      SET name=?, title=?, intro=?, sort=?, is_show=?, avatar=?
      WHERE id=?
    `;
    await dbPool.query(sql, [name, title, intro, sort || 0, is_show || 1, avatarUrl, id]);

    res.send({ code: 200, msg: '编辑教练成功' });
  } catch (err) {
    console.error('编辑教练失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除教练
 * DELETE /api/coach/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT avatar FROM coach WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '教练不存在' });
    }

    const oldPath = path.join(__dirname, '../public', rows[0].avatar);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

    await dbPool.query('DELETE FROM coach WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除教练成功' });
  } catch (err) {
    console.error('删除教练失败:', err);
    next(err);
  }
});

module.exports = router;
