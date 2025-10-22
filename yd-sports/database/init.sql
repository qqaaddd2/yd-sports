-- =======================================================
-- 英动体育管理系统 初始化数据库脚本
-- 作者：王江浩（英动体育）
-- 服务器：47.108.220.6
-- 数据库密码：*13421893219Wjh
-- 默认管理员账号：胡继英2025 / hujiying2025
-- =======================================================

-- 1️⃣ 创建数据库
CREATE DATABASE IF NOT EXISTS yd_sports
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE yd_sports;

-- 2️⃣ 管理员表
DROP TABLE IF EXISTS admin;
CREATE TABLE admin (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '管理员ID',
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '管理员账号',
  password VARCHAR(255) NOT NULL COMMENT '加密后的密码',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- 默认管理员（密码为hujiying2025加密后）
INSERT INTO admin (username, password)
VALUES ('胡继英2025', '$2a$10$hzxLHKQu6M1aYzW7a9HIAOedYgOTby6x4MgFeLzli0VLxZfXb2gqK');

-- 3️⃣ 教练表
DROP TABLE IF EXISTS coach;
CREATE TABLE coach (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '教练姓名',
  title VARCHAR(100) DEFAULT '' COMMENT '职称或头衔',
  specialty VARCHAR(255) DEFAULT '' COMMENT '擅长项目',
  intro TEXT COMMENT '简介',
  avatar VARCHAR(255) DEFAULT '' COMMENT '头像路径',
  sort INT DEFAULT 0 COMMENT '排序（越小越靠前）',
  is_show TINYINT DEFAULT 1 COMMENT '是否展示（1展示，0隐藏）',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练表';

-- 4️⃣ 课程表
DROP TABLE IF EXISTS course;
CREATE TABLE course (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL COMMENT '课程名称',
  price DECIMAL(10,2) DEFAULT 0 COMMENT '课程价格',
  duration VARCHAR(100) DEFAULT '' COMMENT '课时/周期',
  target VARCHAR(255) DEFAULT '' COMMENT '适合人群',
  detail TEXT COMMENT '课程详情',
  cover VARCHAR(255) DEFAULT '' COMMENT '课程封面图路径',
  sort INT DEFAULT 0 COMMENT '排序',
  is_show TINYINT DEFAULT 1 COMMENT '是否展示',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程表';

-- 5️⃣ 优势表
DROP TABLE IF EXISTS advantage;
CREATE TABLE advantage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL COMMENT '优势标题',
  `desc` TEXT COMMENT '优势描述',
  sort INT DEFAULT 0 COMMENT '排序（数字越小越靠前）',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='网站优势表';

-- 6️⃣ 常见问题 FAQ 表
DROP TABLE IF EXISTS faq;
CREATE TABLE faq (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL COMMENT '问题',
  answer TEXT COMMENT '答案',
  sort INT DEFAULT 0 COMMENT '排序',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='常见问题表';

-- 7️⃣ 用户评价表
DROP TABLE IF EXISTS comment;
CREATE TABLE comment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL COMMENT '评价人姓名',
  avatar VARCHAR(255) DEFAULT '' COMMENT '头像路径',
  content TEXT COMMENT '评价内容',
  course VARCHAR(100) DEFAULT '' COMMENT '所报课程',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户评价表';

-- 8️⃣ 预约记录表
DROP TABLE IF EXISTS reservation;
CREATE TABLE reservation (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '预约人姓名',
  phone VARCHAR(50) NOT NULL COMMENT '联系电话',
  course_name VARCHAR(100) DEFAULT '' COMMENT '预约课程名称',
  reserve_date VARCHAR(50) DEFAULT '' COMMENT '期望日期',
  remark TEXT COMMENT '备注',
  status TINYINT DEFAULT 0 COMMENT '状态(0待处理 1已联系 2已完成)',
  remind TINYINT DEFAULT 0 COMMENT '是否提醒(0否 1是)',
  create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约表';

-- 9️⃣ 初始数据样例（可选）
INSERT INTO advantage (title, `desc`, sort) VALUES
('专业团队', '拥有资深教练团队，全部持证上岗。', 1),
('科学训练', '根据不同年龄阶段制定个性化训练计划。', 2),
('安全保障', '训练环境安全规范，实时监控，安心托付。', 3);

INSERT INTO faq (question, answer, sort) VALUES
('报名后可以退款吗？', '课程开始前3天可全额退款。', 1),
('上课时间可以调整吗？', '如需调整请提前2天联系管理员。', 2);

INSERT INTO course (title, price, duration, target, detail, cover, sort, is_show) VALUES
('中考体育冲刺班', 1980.00, '14天', '初三学生', '全程强化训练，针对中考项目专项提升。', '', 1, 1),
('少儿体适能启蒙班', 880.00, '8天', '6~10岁儿童', '提升协调性、反应力、爆发力。', '', 2, 1);

-- =======================================================
-- ✅ 初始化完成
-- 数据库名：yd_sports
-- 管理员账号：胡继英2025
-- 管理员密码：hujiying2025
-- =======================================================
