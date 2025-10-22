/**
 * 英动上门体育 - 预约控制器
 * 负责处理前台预约提交与后台管理操作
 */

const { query } = require('../config/db');

// ====================================================
// 1. 前台接口：提交预约表单
// ====================================================
exports.submitReservation = async (req, res) => {
  try {
    const { name, phone, course_id, reserve_date, note } = req.body;

    // 基本字段校验
    if (!name || !phone) {
      return res.json({ code: 400, msg: '请填写姓名和联系电话' });
    }

    // 插入数据库
    const sql = `
      INSERT INTO reservation (name, phone, course_id, reserve_date, note, status, remind, created_at)
      VALUES (?, ?, ?, ?, ?, '待处理', 0, NOW())
    `;
    await query(sql, [name, phone, course_id || null, reserve_date || null, note || '']);

    res.json({ code: 200, msg: '预约提交成功！' });
  } catch (err) {
    console.error('❌ 提交预约失败:', err);
    res.json({ code: 500, msg: '服务器错误，提交失败' });
  }
};

// ====================================================
// 2. 后台接口：获取预约列表（支持筛选）
// ====================================================
exports.getReservationList = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `
      SELECT r.*, c.title AS course_title
      FROM reservation r
      LEFT JOIN course c ON r.course_id = c.id
    `;
    const params = [];

    if (status) {
      sql += ' WHERE r.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY r.created_at DESC';
    const rows = await query(sql, params);

    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('❌ 获取预约列表失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 3. 后台接口：获取单个预约详情
// ====================================================
exports.getReservationDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      `
      SELECT r.*, c.title AS course_title 
      FROM reservation r 
      LEFT JOIN course c ON r.course_id = c.id 
      WHERE r.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.json({ code: 404, msg: '未找到该预约记录' });
    }

    res.json({ code: 200, data: rows[0] });
  } catch (err) {
    console.error('❌ 获取预约详情失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 4. 后台接口：更新预约状态（待处理→已联系→已完成）
// ====================================================
exports.updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['待处理', '已联系', '已完成'].includes(status)) {
      return res.json({ code: 400, msg: '非法的状态值' });
    }

    await query(`UPDATE reservation SET status = ? WHERE id = ?`, [status, id]);
    res.json({ code: 200, msg: '状态更新成功' });
  } catch (err) {
    console.error('❌ 更新预约状态失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 5. 后台接口：标记提醒状态（布尔切换）
// ====================================================
exports.updateRemindStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { remind } = req.body;

    const newRemind = remind ? 1 : 0;
    await query(`UPDATE reservation SET remind = ? WHERE id = ?`, [newRemind, id]);
    res.json({ code: 200, msg: '提醒状态已更新' });
  } catch (err) {
    console.error('❌ 更新提醒状态失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 6. 后台接口：删除预约记录
// ====================================================
exports.deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    await query(`DELETE FROM reservation WHERE id = ?`, [id]);
    res.json({ code: 200, msg: '预约记录已删除' });
  } catch (err) {
    console.error('❌ 删除预约记录失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};
