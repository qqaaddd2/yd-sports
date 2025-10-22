/**
 * 文件路径: backend/routes/reservationRouter.js
 * 模块说明: 用户预约管理模块
 * 功能: 用户预约新增、查询、状态更新、删除
 */

const express = require('express');
const router = express.Router();
const { dbPool } = require('../app');
const { authAdmin } = require('../middleware/authMiddleware');

/**
 * 1️⃣ 前台提交预约
 * POST /api/reservation/add
 * Content-Type: application/json
 */
router.post('/add', async (req, res, next) => {
  try {
    const { name, phone, course_name, reserve_date, remark } = req.body;

    if (!name || !phone) {
      return res.status(400).send({ code: 400, msg: '姓名和电话不能为空' });
    }

    const sql = `
      INSERT INTO reservation (name, phone, course_name, reserve_date, remark)
      VALUES (?, ?, ?, ?, ?)
    `;
    await dbPool.query(sql, [name, phone, course_name || '', reserve_date || '', remark || '']);

    res.send({ code: 200, msg: '预约提交成功，我们将尽快与您联系！' });
  } catch (err) {
    console.error('新增预约失败:', err);
    next(err);
  }
});

/**
 * 2️⃣ 后台：获取预约列表
 * GET /api/reservation/list
 * 支持查询不同状态（status: 0待处理 / 1已联系 / 2已完成）
 */
router.get('/list', authAdmin, async (req, res, next) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM reservation';
    const params = [];

    if (status !== undefined) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await dbPool.query(sql, params);

    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取预约列表失败:', err);
    next(err);
  }
});

/**
 * 3️⃣ 获取单条预约详情
 * GET /api/reservation/detail/:id
 */
router.get('/detail/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM reservation WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '预约记录不存在' });
    }
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    console.error('获取预约详情失败:', err);
    next(err);
  }
});

/**
 * 4️⃣ 更新预约状态
 * PUT /api/reservation/status/:id
 * Body: { status: 1 }
 */
router.put('/status/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (![0, 1, 2].includes(Number(status))) {
      return res.status(400).send({ code: 400, msg: '状态值无效' });
    }

    const [rows] = await dbPool.query('SELECT id FROM reservation WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '预约记录不存在' });
    }

    await dbPool.query('UPDATE reservation SET status = ? WHERE id = ?', [status, id]);
    res.send({ code: 200, msg: '预约状态更新成功' });
  } catch (err) {
    console.error('更新预约状态失败:', err);
    next(err);
  }
});

/**
 * 5️⃣ 删除预约记录
 * DELETE /api/reservation/delete/:id
 */
router.delete('/delete/:id', authAdmin, async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT id FROM reservation WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '预约记录不存在' });
    }

    await dbPool.query('DELETE FROM reservation WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除预约记录成功' });
  } catch (err) {
    console.error('删除预约记录失败:', err);
    next(err);
  }
});

module.exports = router;
