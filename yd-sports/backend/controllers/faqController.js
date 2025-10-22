/**
 * 英动上门体育 - 常见问题（FAQ）控制器
 * 功能：FAQ 增删改查
 */

const { query } = require('../config/db');

// ====================================================
// 1. 获取 FAQ 列表（官网/后台共用）
// ====================================================
exports.getFaqList = async (req, res) => {
  try {
    const sql = `
      SELECT id, question, answer, sort
      FROM faq
      ORDER BY sort ASC, id DESC
    `;
    const rows = await query(sql);
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('❌ 获取FAQ列表失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 2. 获取单个 FAQ 详情（后台编辑用）
// ====================================================
exports.getFaqDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(`SELECT * FROM faq WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return res.json({ code: 404, msg: '未找到FAQ记录' });
    }
    res.json({ code: 200, data: rows[0] });
  } catch (err) {
    console.error('❌ 获取FAQ详情失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 3. 新增 FAQ
// ====================================================
exports.addFaq = async (req, res) => {
  try {
    const { question, answer, sort } = req.body;

    if (!question || !answer) {
      return res.json({ code: 400, msg: '问题与答案不能为空' });
    }

    await query(
      `INSERT INTO faq (question, answer, sort, created_at) VALUES (?, ?, ?, NOW())`,
      [question, answer, sort || 0]
    );

    res.json({ code: 200, msg: '新增FAQ成功' });
  } catch (err) {
    console.error('❌ 新增FAQ失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 4. 编辑 FAQ
// ====================================================
exports.editFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, sort } = req.body;

    const result = await query(`UPDATE faq SET question=?, answer=?, sort=?, updated_at=NOW() WHERE id=?`, [
      question,
      answer,
      sort || 0,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.json({ code: 404, msg: 'FAQ不存在' });
    }

    res.json({ code: 200, msg: '编辑FAQ成功' });
  } catch (err) {
    console.error('❌ 编辑FAQ失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 5. 删除 FAQ
// ====================================================
exports.deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(`DELETE FROM faq WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.json({ code: 404, msg: 'FAQ不存在' });
    }

    res.json({ code: 200, msg: '删除FAQ成功' });
  } catch (err) {
    console.error('❌ 删除FAQ失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};
