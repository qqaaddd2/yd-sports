/**
 * 英动上门体育 - 学员评价控制器
 * 功能：评论增删改查 + 头像上传
 */

const path = require('path');
const fs = require('fs');
const { query } = require('../config/db');

// ====================================================
// 1. 获取评论列表（后台/官网公用）
// ====================================================
exports.getCommentList = async (req, res) => {
  try {
    const sql = `
      SELECT id, username, course, content, avatar
      FROM comment
      ORDER BY id DESC
    `;
    const rows = await query(sql);
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('❌ 获取评价列表失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 2. 获取单条评论详情
// ====================================================
exports.getCommentDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(`SELECT * FROM comment WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return res.json({ code: 404, msg: '未找到该评价' });
    }
    res.json({ code: 200, data: rows[0] });
  } catch (err) {
    console.error('❌ 获取评价详情失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 3. 新增评论（带头像上传）
// ====================================================
exports.addComment = async (req, res) => {
  try {
    const { username, course, content } = req.body;
    const file = req.file;

    if (!username || !course || !content) {
      return res.json({ code: 400, msg: '请填写完整的评价信息' });
    }
    if (!file) {
      return res.json({ code: 400, msg: '请上传头像图片' });
    }

    // 构建头像路径
    const avatarUrl = `/uploads/comment/${file.filename}`;

    await query(
      `
      INSERT INTO comment (username, course, content, avatar, created_at)
      VALUES (?, ?, ?, ?, NOW())
      `,
      [username, course, content, avatarUrl]
    );

    res.json({ code: 200, msg: '新增评价成功' });
  } catch (err) {
    console.error('❌ 新增评价失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 4. 编辑评论（可选更新头像）
// ====================================================
exports.editComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, course, content } = req.body;
    const file = req.file;

    // 查询原有数据
    const oldRows = await query(`SELECT avatar FROM comment WHERE id = ?`, [id]);
    if (oldRows.length === 0) {
      return res.json({ code: 404, msg: '评价不存在' });
    }

    let avatarUrl = oldRows[0].avatar;
    // 如果上传了新头像，替换旧文件
    if (file) {
      const newPath = `/uploads/comment/${file.filename}`;
      const oldPath = path.join(__dirname, `../../public${avatarUrl}`);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      avatarUrl = newPath;
    }

    await query(
      `
      UPDATE comment 
      SET username=?, course=?, content=?, avatar=?, updated_at=NOW()
      WHERE id=?
      `,
      [username, course, content, avatarUrl, id]
    );

    res.json({ code: 200, msg: '编辑评价成功' });
  } catch (err) {
    console.error('❌ 编辑评价失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};

// ====================================================
// 5. 删除评论
// ====================================================
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    // 删除前移除头像文件
    const rows = await query(`SELECT avatar FROM comment WHERE id = ?`, [id]);
    if (rows.length > 0) {
      const avatarPath = path.join(__dirname, `../../public${rows[0].avatar}`);
      if (fs.existsSync(avatarPath)) fs.unlinkSync(avatarPath);
    }

    await query(`DELETE FROM comment WHERE id = ?`, [id]);
    res.json({ code: 200, msg: '删除评价成功' });
  } catch (err) {
    console.error('❌ 删除评价失败:', err);
    res.json({ code: 500, msg: '服务器错误' });
  }
};
