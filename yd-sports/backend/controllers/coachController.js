/**
 * 文件路径: backend/controllers/coachController.js
 */

const fs = require('fs');
const path = require('path');
const { dbPool } = require('../app');

/**
 * 获取教练列表
 */
exports.getCoachList = async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM coach ORDER BY sort ASC, id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取教练列表失败:', err);
    next(err);
  }
};

/**
 * 获取详情
 */
exports.getCoachDetail = async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM coach WHERE id = ?', [id]);
    if (rows.length === 0)
      return res.status(404).send({ code: 404, msg: '教练不存在' });
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * 新增教练
 */
exports.addCoach = async (req, res, next) => {
  try {
    const { name, title, specialty, intro, sort, is_show } = req.body;
    let avatar = '';
    if (req.file) avatar = `/uploads/${req.file.filename}`;
    await dbPool.query(
      'INSERT INTO coach (name, title, specialty, intro, sort, is_show, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, title, specialty, intro, sort || 0, is_show || 1, avatar]
    );
    res.send({ code: 200, msg: '新增教练成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 编辑教练
 */
exports.editCoach = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { name, title, specialty, intro, sort, is_show } = req.body;
    const [rows] = await dbPool.query('SELECT avatar FROM coach WHERE id=?', [id]);
    if (rows.length === 0) return res.status(404).send({ code: 404, msg: '教练不存在' });

    let avatar = rows[0].avatar;
    if (req.file) {
      if (avatar && fs.existsSync(path.join(__dirname, `../public${avatar}`))) {
        fs.unlinkSync(path.join(__dirname, `../public${avatar}`));
      }
      avatar = `/uploads/${req.file.filename}`;
    }

    await dbPool.query(
      'UPDATE coach SET name=?, title=?, specialty=?, intro=?, sort=?, is_show=?, avatar=? WHERE id=?',
      [name, title, specialty, intro, sort, is_show, avatar, id]
    );
    res.send({ code: 200, msg: '编辑成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 删除教练
 */
exports.deleteCoach = async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT avatar FROM coach WHERE id=?', [id]);
    if (rows.length > 0 && rows[0].avatar) {
      const avatarPath = path.join(__dirname, `../public${rows[0].avatar}`);
      if (fs.existsSync(avatarPath)) fs.unlinkSync(avatarPath);
    }
    await dbPool.query('DELETE FROM coach WHERE id=?', [id]);
    res.send({ code: 200, msg: '删除成功' });
  } catch (err) {
    next(err);
  }
};
