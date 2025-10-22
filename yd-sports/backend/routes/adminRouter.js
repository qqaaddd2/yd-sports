/**
 * adminRouter.js
 * 管理员路由（修正版）
 */
const express = require('express');
const router = express.Router();

// 示例：登录接口（可删除或修改）
router.get('/test', (req, res) => {
  res.json({ message: 'admin router test ok' });
});

module.exports = router;
