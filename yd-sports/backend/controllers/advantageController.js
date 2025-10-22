/**
 * 文件路径: backend/controllers/advantageController.js
 * 功能: 管理网站首页“我们的优势”部分
 */

const { dbPool } = require('../app');

/**
 * 获取优势列表
 */
exports.getAdvList = async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM advantage ORDER BY sort ASC, id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * 获取详情
 */
exports.getAdvDetail = async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM advantage WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '优势不存在' });
    }
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * 新增优势
 */
exports.addAdv = async (req, res, next) => {
  try {
    const { title, desc, sort } = req.body;
    if (!title || !desc) {
      return res.status(400).send({ code: 400, msg: '标题和描述不能为空' });
    }

    await dbPool.query('INSERT INTO advantage (title, `desc`, sort) VALUES (?, ?, ?)', [
      title,
      desc,
      sort || 0,
    ]);
    res.send({ code: 200, msg: '新增优势成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 编辑优势
 */
exports.editAdv = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { title, desc, sort } = req.body;
    await dbPool.query('UPDATE advantage SET title=?, `desc`=?, sort=? WHERE id=?', [
      title,
      desc,
      sort,
      id,
    ]);
    res.send({ code: 200, msg: '编辑优势成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 删除优势
 */
exports.deleteAdv = async (req, res, next) => {
  try {
    const id = req.params.id;
    await dbPool.query('DELETE FROM advantage WHERE id=?', [id]);
    res.send({ code: 200, msg: '删除优势成功' });
  } catch (err) {
    next(err);
  }
};
