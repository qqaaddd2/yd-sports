/**
 * 文件路径: backend/routes/advantageRouter.js
 * 模块说明: 我们的优势管理模块
 * 功能: 优势信息增删改查（纯文本）
 */

const express = require('express');
const router = express.Router();
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

/**
 * 1️⃣ 获取优势列表
 * GET /api/advantage/list
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM advantage ORDER BY sort ASC, id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取优势列表失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 获取单条优势详情
 * GET /api/advantage/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM advantage WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '优势不存在' });
    }
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    console.error('获取优势详情失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 新增优势
 * POST /api/advantage/add
 * Content-Type: application/json
 */
router.post('/add', authAdmin, async (req, res, next) => {
  try {
    const { title, desc, sort } = req.body;

    if (!title || !desc) {
      return res.status(400).send({ code: 400, msg: '标题和描述不能为空' });
    }

    const sql = 'INSERT INTO advantage (title, `desc`, sort) VALUES (?, ?, ?)';
    await dbPool.query(sql, [title, desc, sort || 0]);

    res.send({ code: 200, msg: '新增优势成功' });
  } catch (err) {
    console.error('新增优势失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 编辑优势
 * PUT /api/advantage/edit/:id
 * Content-Type: application/json
 */
router.put('/edit/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { title, desc, sort } = req.body;

    const [rows] = await dbPool.query('SELECT id FROM advantage WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '优势不存在' });
    }

    const sql = 'UPDATE advantage SET title=?, `desc`=?, sort=? WHERE id=?';
    await dbPool.query(sql, [title, desc, sort || 0, id]);

    res.send({ code: 200, msg: '编辑优势成功' });
  } catch (err) {
    console.error('编辑优势失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除优势
 * DELETE /api/advantage/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT id FROM advantage WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '优势不存在' });
    }

    await dbPool.query('DELETE FROM advantage WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除优势成功' });
  } catch (err) {
    console.error('删除优势失败:', err);
    next(err);
  }
});

module.exports = router;
