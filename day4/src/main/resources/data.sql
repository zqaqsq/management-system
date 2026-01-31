-- 插入默认用户数据
INSERT IGNORE INTO `user` (username, password, full_name, email, role, status, created_at, updated_at) VALUES
('admin', 'admin123', '系统管理员', 'admin@company.com', 'admin', 'active', NOW(), NOW()),
('user1', 'user123', '普通用户1', 'user1@company.com', 'user', 'active', NOW(), NOW()),
('user2', 'user123', '普通用户2', 'user2@company.com', 'user', 'active', NOW(), NOW()),
('manager', 'manager123', '部门经理', 'manager@company.com', 'manager', 'active', NOW(), NOW());

-- 插入默认部门数据
INSERT IGNORE INTO department (department_name, description) VALUES
('技术部', '负责产品开发和维护'),
('销售部', '负责市场销售和客户关系'),
('人事部', '负责人力资源管理'),
('财务部', '负责财务管理和预算控制');

-- 插入默认员工数据
INSERT IGNORE INTO employee (name, age, gender, position, department_id, phone, status) VALUES
('张三', 28, 'male', '软件工程师', 1, '13800138001', 'active'),
('李四', 32, 'female', '销售经理', 2, '13800138002', 'active'),
('王五', 35, 'male', '人事主管', 3, '13800138003', 'active'),
('赵六', 29, 'female', '财务专员', 4, '13800138004', 'active');

-- 插入默认客户数据
INSERT IGNORE INTO customer (customer_name, contact_person, phone, email, status) VALUES
('ABC公司', '陈经理', '13900139001', 'chen@abc.com', 'active'),
('XYZ企业', '刘总', '13900139002', 'liu@xyz.com', 'active'),
('DEF集团', '王总监', '13900139003', 'wang@def.com', 'active');
