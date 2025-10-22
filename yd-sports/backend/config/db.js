/**
 * 数据库连接模块
 * 英动上门体育 - MySQL连接配置
 */

const mysql = require('mysql2');

// 创建连接池
const pool = mysql.createPool({
  host: '47.108.220.6',          // 数据库主机
  user: 'root',                  // 数据库用户名
  password: '*13421893219Wjh',   // 数据库密码
  database: 'yd_sports',         // 数据库名称（与 init.sql 中一致）
  port: 3306,                    // MySQL 默认端口
  waitForConnections: true,
  connectionLimit: 10,           // 最大连接数
  queueLimit: 0
});

// 封装Promise查询方法
const db = pool.promise();

/**
 * 通用查询方法
 * @param {string} sql - SQL语句
 * @param {Array} params - 参数数组
 * @returns Promise<any>
 */
async function query(sql, params = []) {
  try {
    const [rows] = await db.query(sql, params);
    return rows;
  } catch (err) {
    console.error('❌ 数据库查询错误:', err.message);
    throw err;
  }
}

module.exports = { db, query };
