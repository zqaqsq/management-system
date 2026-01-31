-- 企业管理系统数据库初始化脚本
-- 请确保MySQL服务正在运行，并且有权限创建数据库

-- 1. 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS `job202508` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 2. 使用数据库
USE `job202508`;

-- 3. 删除已存在的表（如果存在）
DROP TABLE IF EXISTS `customer`;
DROP TABLE IF EXISTS `employee`;
DROP TABLE IF EXISTS `department`;
DROP TABLE IF EXISTS `user`;

-- 4. 创建用户表
CREATE TABLE `user` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(100) NOT NULL,
    `full_name` VARCHAR(100),
    `email` VARCHAR(100),
    `role` VARCHAR(20) DEFAULT 'user',
    `status` VARCHAR(20) DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. 创建部门表
CREATE TABLE `department` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `department_name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 6. 创建员工表
CREATE TABLE `employee` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `age` INT,
    `gender` VARCHAR(10),
    `position` VARCHAR(100),
    `department_id` BIGINT,
    `phone` VARCHAR(20),
    `status` VARCHAR(20) DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`department_id`) REFERENCES `department`(`id`)
);

-- 7. 创建客户表
CREATE TABLE `customer` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `customer_name` VARCHAR(100) NOT NULL,
    `contact_person` VARCHAR(100),
    `phone` VARCHAR(20),
    `email` VARCHAR(100),
    `address` VARCHAR(200),
    `status` VARCHAR(20) DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 8. 插入默认用户数据
INSERT INTO `user` (`username`, `password`, `full_name`, `email`, `role`, `status`) VALUES
('admin', 'admin123', '系统管理员', 'admin@company.com', 'admin', 'active'),
('user1', 'user123', '普通用户1', 'user1@company.com', 'user', 'active'),
('user2', 'user123', '普通用户2', 'user2@company.com', 'user', 'active'),
('manager', 'manager123', '部门经理', 'manager@company.com', 'manager', 'active');

-- 9. 插入默认部门数据
INSERT INTO `department` (`department_name`, `description`) VALUES
('技术部', '负责产品开发和维护'),
('销售部', '负责市场销售和客户关系'),
('人事部', '负责人力资源管理'),
('财务部', '负责财务管理和预算控制');

-- 10. 插入默认员工数据
INSERT INTO `employee` (`name`, `age`, `gender`, `position`, `department_id`, `phone`, `status`) VALUES
('张三', 28, 'male', '软件工程师', 1, '13800138001', 'active'),
('李四', 32, 'female', '销售经理', 2, '13800138002', 'active'),
('王五', 35, 'male', '人事主管', 3, '13800138003', 'active'),
('赵六', 29, 'female', '财务专员', 4, '13800138004', 'active');

-- 11. 插入默认客户数据
INSERT INTO `customer` (`customer_name`, `contact_person`, `phone`, `email`, `status`) VALUES
('ABC公司', '陈经理', '13900139001', 'chen@abc.com', 'active'),
('XYZ企业', '刘总', '13900139002', 'liu@xyz.com', 'active'),
('DEF集团', '王总监', '13900139003', 'wang@def.com', 'active');

-- 12. 验证数据插入
SELECT '用户表数据:' AS '表名', COUNT(*) AS '记录数' FROM `user`
UNION ALL
SELECT '部门表数据:', COUNT(*) FROM `department`
UNION ALL
SELECT '员工表数据:', COUNT(*) FROM `employee`
UNION ALL
SELECT '客户表数据:', COUNT(*) FROM `customer`;

-- 13. 显示用户信息（不显示密码）
SELECT `username`, `full_name`, `email`, `role`, `status` FROM `user`;

-- 完成提示
SELECT '数据库初始化完成！' AS '状态';
