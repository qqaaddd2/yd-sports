/**
 * 文件路径: backend/controllers/courseController.js
 * 功能: 课程新增、编辑、删除、查询
 */

const fs = require('fs');
const path = require('path');
const { dbPool } = require('../app');

/**
 * 获取课程列表
 */
exports.getCourseList = async (req, res, next) => {
  try {
    const [rows] = await dbPool.query('SELECT * FROM course ORDER BY sort ASC, id DESC');
    res.send({ code: 200, msg: '获取成功', data: rows });
  } catch (err) {
    console.error('获取课程列表失败:', err);
    next(err);
  }
};

/**
 * 获取单个课程详情
 */
exports.getCourseDetail = async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT * FROM course WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '课程不存在' });
    }
    res.send({ code: 200, msg: '获取成功', data: rows[0] });
  } catch (err) {
    next(err);
  }
};

/**
 * 新增课程
 */
exports.addCourse = async (req, res, next) => {
  try {
    const { title, price, duration, target, detail, sort, is_show } = req.body;
    if (!title || !price || !duration || !target || !detail) {
      return res.status(400).send({ code: 400, msg: '请填写完整课程信息' });
    }

    const cover = req.file ? `/uploads/${req.file.filename}` : '';
    const sql = `
      INSERT INTO course (title, price, duration, target, detail, sort, is_show, cover)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await dbPool.query(sql, [title, price, duration, target, detail, sort || 0, is_show || 1, cover]);

    res.send({ code: 200, msg: '新增课程成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 编辑课程
 */
exports.editCourse = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { title, price, duration, target, detail, sort, is_show } = req.body;

    const [rows] = await dbPool.query('SELECT cover FROM course WHERE id=?', [id]);
    if (rows.length === 0) {
      return res.status(404).send({ code: 404, msg: '课程不存在' });
    }

    let cover = rows[0].cover;
    if (req.file) {
      if (cover && fs.existsSync(path.join(__dirname, `../public${cover}`))) {
        fs.unlinkSync(path.join(__dirname, `../public${cover}`));
      }
      cover = `/uploads/${req.file.filename}`;
    }

    const sql = `
      UPDATE course SET title=?, price=?, duration=?, target=?, detail=?, sort=?, is_show=?, cover=? WHERE id=?
    `;
    await dbPool.query(sql, [title, price, duration, target, detail, sort, is_show, cover, id]);

    res.send({ code: 200, msg: '编辑课程成功' });
  } catch (err) {
    next(err);
  }
};

/**
 * 删除课程
 */
exports.deleteCourse = async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await dbPool.query('SELECT cover FROM course WHERE id=?', [id]);
    if (rows.length > 0 && rows[0].cover) {
      const coverPath = path.join(__dirname, `../public${rows[0].cover}`);
      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
    }
    await dbPool.query('DELETE FROM course WHERE id=?', [id]);
    res.send({ code: 200, msg: '删除课程成功' });
  } catch (err) {
    next(err);
  }
};
