/**
 * 文件路径: backend/routes/faqRouter.js
 * 模块说明: FAQ（常见问题）管理模块
 * 功能: 常见问题的新增、编辑、删除、查询
 */

const express = require('express');
const router = express.Router();
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

/**
 * 1️⃣ 获取 FAQ 列表
 * GET /api/faq/list
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM faq ORDER BY sort ASC, id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取 FAQ 列表失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 获取单条 FAQ 详情
 * GET /api/faq/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM faq WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: 'FAQ 不存在' });
    }
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    console.error('获取 FAQ 详情失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 新增 FAQ
 * POST /api/faq/add
 * Content-Type: application/json
 */
router.post('/add', authAdmin, async (req, res, next) => {
  try {
    const { question, answer, sort } = req.body;

    if (!question || !answer) {
      return res.status(400).send({ code: 400, msg: '问题和答案不能为空' });
    }

    const sql = 'INSERT INTO faq (question, answer, sort) VALUES (?, ?, ?)';
    await dbPool.query(sql, [question, answer, sort || 0]);

    res.send({ code: 200, msg: '新增 FAQ 成功' });
  } catch (err) {
    console.error('新增 FAQ 失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 编辑 FAQ
 * PUT /api/faq/edit/:id
 * Content-Type: application/json
 */
router.put('/edit/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { question, answer, sort } = req.body;

    const [rows] = await dbPool.query('SELECT id FROM faq WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: 'FAQ 不存在' });
    }

    const sql = 'UPDATE faq SET question=?, answer=?, sort=? WHERE id=?';
    await dbPool.query(sql, [question, answer, sort || 0, id]);

    res.send({ code: 200, msg: '编辑 FAQ 成功' });
  } catch (err) {
    console.error('编辑 FAQ 失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除 FAQ
 * DELETE /api/faq/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT id FROM faq WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: 'FAQ 不存在' });
    }

    await dbPool.query('DELETE FROM faq WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除 FAQ 成功' });
  } catch (err) {
    console.error('删除 FAQ 失败:', err);
    next(err);
  }
});

module.exports = router;
