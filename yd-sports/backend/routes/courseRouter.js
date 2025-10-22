/**
 * 文件路径: backend/routes/courseRouter.js
 * 模块说明: 课程管理模块
 * 功能: 新增课程、编辑课程、删除课程、课程列表、课程详情
 */

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

// ===================== 文件上传配置 =====================
const uploadDir = path.join(__dirname, '../public/uploads/course');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `course_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({ storage });

// ===================== 路由定义 =====================

/**
 * 1️⃣ 获取课程列表
 * GET /api/course/list
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM course ORDER BY sort ASC, id DESC');
    const result = rows.map(course => ({
      ...course,
      cover: course.cover ? `http://aliyun.jianghao.xyz:3001${course.cover}` : null
    }));
    res.send({ code: 200, msg: '获取成功', data: result });
  } catch (err) {
    console.error('获取课程列表失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 获取课程详情
 * GET /api/course/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM course WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '课程不存在' });
    }
    const course = rows[0];
    if (course.cover) {
      course.cover = `http://aliyun.jianghao.xyz:3001${course.cover}`;
    }
    res.send({ code: 200, msg: '获取成功', data: course });
  } catch (err) {
    console.error('获取课程详情失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 新增课程
 * POST /api/course/add
 * Content-Type: multipart/form-data
 */
router.post('/add', authAdmin, upload.single('cover'), async (req, res, next) => {
  try {
    const { title, price, duration, target, detail, sort, is_show } = req.body;
    const file = req.file;

    if (!title || !price || !duration || !target || !file) {
      return res.status(400).send({ code: 400, msg: '标题、价格、时长、目标及封面为必填项' });
    }

    const coverUrl = `/uploads/course/${file.filename}`;
    const sql = `
      INSERT INTO course (title, price, duration, target, detail, sort, is_show, cover)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await dbPool.query(sql, [
      title,
      price,
      duration,
      target,
      detail || '',
      sort || 0,
      is_show || 1,
      coverUrl
    ]);

    res.send({ code: 200, msg: '新增课程成功' });
  } catch (err) {
    console.error('新增课程失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 编辑课程
 * PUT /api/course/edit/:id
 * Content-Type: multipart/form-data
 */
router.put('/edit/:id', authAdmin, upload.single('cover'), async (req, res, next) => {
  try {
    const id = req.params.id;
    const { title, price, duration, target, detail, sort, is_show } = req.body;

    const [rows] = await dbPool.query('SELECT cover FROM course WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '课程不存在' });
    }

    let coverUrl = rows[0].cover;
    if (req.file) {
      coverUrl = `/uploads/course/${req.file.filename}`;
      const oldPath = path.join(__dirname, '../public', rows[0].cover);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const sql = `
      UPDATE course
      SET title=?, price=?, duration=?, target=?, detail=?, sort=?, is_show=?, cover=?
      WHERE id=?
    `;
    await dbPool.query(sql, [
      title,
      price,
      duration,
      target,
      detail || '',
      sort || 0,
      is_show || 1,
      coverUrl,
      id
    ]);

    res.send({ code: 200, msg: '编辑课程成功' });
  } catch (err) {
    console.error('编辑课程失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除课程
 * DELETE /api/course/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT cover FROM course WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '课程不存在' });
    }

    const oldPath = path.join(__dirname, '../public', rows[0].cover);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);

    await dbPool.query('DELETE FROM course WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除课程成功' });
  } catch (err) {
    console.error('删除课程失败:', err);
    next(err);
  }
});

module.exports = router;
