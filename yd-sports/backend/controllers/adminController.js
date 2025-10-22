/**
 * 文件路径: backend/controllers/adminController.js
 * 功能: 管理员登录与信息接口
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { dbPool } = require('../app');

const JWT_SECRET = 'ydsports_2025_secret_key';

/**
 * 管理员登录
 */
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).send({ code: 400, msg: '用户名和密码不能为空' });

    const [rows] = await dbPool.query('SELECT * FROM admin WHERE username = ?', [username]);
    if (rows.length === 0)
      return res.status(401).send({ code: 401, msg: '账号不存在' });

    const admin = rows[0];
    const valid = await bcrypt.compare(password, admin.password);
    if (!valid)
      return res.status(401).send({ code: 401, msg: '密码错误' });

    const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '7d' });

    res.send({
      code: 200,
      msg: '登录成功',
      data: { token, adminInfo: { id: admin.id, username: admin.username } }
    });
  } catch (err) {
    console.error('管理员登录失败:', err);
    next(err);
  }
};

/**
 * 获取管理员列表
 */
exports.getAdminList = async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT id, username, create_time FROM admin ORDER BY id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取管理员列表失败:', err);
    next(err);
  }
};

/**
 * 新增管理员
 */
exports.addAdmin = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).send({ code: 400, msg: '用户名或密码不能为空' });

    const [exist] = await dbPool.query('SELECT id FROM admin WHERE username = ?', [username]);
    if (exist.length > 0)
      return res.status(400).send({ code: 400, msg: '该用户名已存在' });

    const hashedPwd = await bcrypt.hash(password, 10);
    await dbPool.query('INSERT INTO admin (username, password) VALUES (?, ?)', [username, hashedPwd]);
    res.send({ code: 200, msg: '新增管理员成功' });
  } catch (err) {
    console.error('新增管理员失败:', err);
    next(err);
  }
};

/**
 * 删除管理员
 */
exports.deleteAdmin = async (req, res, next) => {
  try {
    const id = req.params.id;
    await dbPool.query('DELETE FROM admin WHERE id = ?', [id]);
    res.send({ code: 200, msg: '删除成功' });
  } catch (err) {
    console.error('删除管理员失败:', err);
    next(err);
  }
};
