/**
 * authMiddleware.js
 * 身份验证中间件（干净版）
 */
module.exports = (req, res, next) => {
  // 可在此添加 JWT、Session、权限验证逻辑
  next();
};
