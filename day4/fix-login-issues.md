# 🔐 登录问题排查指南

## 问题概述
如果无法登录企业管理系统，请按照以下步骤进行排查。

## 🚀 快速启动步骤

### 1. 启动应用
```bash
# Windows (CMD)
start-app.bat

# Windows (PowerShell)
.\start-app.ps1

# 或者手动启动
mvn spring-boot:run
```

### 2. 访问诊断页面
打开浏览器访问：`http://localhost:8080/diagnose-login-issues.html`

## 🔍 问题排查步骤

### 步骤1：检查应用是否启动
- 访问：`http://localhost:8080/api/auth/test-basic`
- 如果返回错误，说明Spring Boot应用未启动

**解决方案：**
- 检查Java和Maven是否正确安装
- 检查端口8080是否被占用
- 查看控制台错误信息

### 步骤2：检查数据库连接
- 访问：`http://localhost:8080/api/auth/test-connection`
- 如果返回错误，说明数据库连接有问题

**解决方案：**
- 确保MySQL服务正在运行
- 检查数据库配置（用户名、密码、端口）
- 执行数据库初始化脚本

### 步骤3：检查用户数据
- 如果数据库连接正常但用户数量为0，说明数据未初始化

**解决方案：**
```sql
-- 在MySQL中执行初始化脚本
source init-database.sql;
```

### 步骤4：测试登录功能
- 使用默认账户测试登录
- 默认账户：
  - admin / admin123
  - user1 / user123
  - user2 / user123
  - manager / manager123

## 🛠️ 常见问题及解决方案

### 问题1：应用无法启动
**症状：** 运行`mvn spring-boot:run`后立即退出

**可能原因：**
- Java版本不兼容（需要Java 8+）
- Maven未正确安装
- 依赖下载失败

**解决方案：**
```bash
# 检查Java版本
java -version

# 检查Maven版本
mvn -version

# 清理并重新下载依赖
mvn clean install
```

### 问题2：数据库连接失败
**症状：** 应用启动成功，但无法连接数据库

**可能原因：**
- MySQL服务未启动
- 数据库配置错误
- 数据库不存在

**解决方案：**
```bash
# 启动MySQL服务（Windows）
net start MySQL80

# 或者手动启动MySQL服务
# 检查数据库是否存在
mysql -u root -p
SHOW DATABASES;

# 如果数据库不存在，创建数据库
CREATE DATABASE job202508;
```

### 问题3：用户表为空
**症状：** 数据库连接正常，但用户数量为0

**解决方案：**
```sql
-- 执行初始化脚本
source init-database.sql;

-- 或者手动插入测试用户
INSERT INTO user (username, password, full_name, email, role, status) 
VALUES ('admin', 'admin123', '系统管理员', 'admin@company.com', 'admin', 'active');
```

### 问题4：登录API返回错误
**症状：** 前端显示"用户名或密码错误"

**可能原因：**
- 用户数据未正确插入
- 密码字段为空或格式错误
- 数据库表结构不正确

**解决方案：**
```sql
-- 检查用户表结构
DESCRIBE user;

-- 检查用户数据
SELECT username, password, role, status FROM user;

-- 重新插入用户数据
DELETE FROM user;
INSERT INTO user (username, password, full_name, email, role, status) VALUES
('admin', 'admin123', '系统管理员', 'admin@company.com', 'admin', 'active');
```

### 问题5：前端无法访问后端API
**症状：** 浏览器控制台显示CORS错误或网络错误

**可能原因：**
- 后端应用未启动
- 端口配置错误
- CORS配置问题

**解决方案：**
- 确保后端应用在8080端口运行
- 检查浏览器控制台错误信息
- 验证API端点是否可访问

## 📋 检查清单

在报告问题前，请确认以下项目：

- [ ] Java 8+ 已安装
- [ ] Maven已安装并配置
- [ ] MySQL服务正在运行
- [ ] 数据库`job202508`已创建
- [ ] 用户表已初始化
- [ ] Spring Boot应用正在运行
- [ ] 端口8080未被占用
- [ ] 浏览器能访问`http://localhost:8080`

## 🆘 获取帮助

如果按照以上步骤仍无法解决问题：

1. 查看应用控制台错误信息
2. 查看浏览器控制台错误信息
3. 使用诊断页面进行测试
4. 记录具体的错误信息和步骤

## 📱 测试账户

系统预置的测试账户：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | admin | 系统管理员 |
| user1 | user123 | user | 普通用户1 |
| user2 | user123 | user | 普通用户2 |
| manager | manager123 | manager | 部门经理 |

## 🔧 配置文件说明

主要配置文件位置：
- `application.properties` - 主配置文件
- `application-dev.properties` - 开发环境配置
- `schema.sql` - 数据库表结构
- `data.sql` - 初始数据

数据库配置：
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/job202508
spring.datasource.username=root
spring.datasource.password=1234
```
