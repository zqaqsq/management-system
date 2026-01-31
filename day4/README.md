# 企业管理系统登录问题解决方案

## 问题描述
用户反馈账号密码正确但无法登录的问题。

## 快速解决方案

### 1. 一键修复（推荐）
运行 `fix-login.bat` 脚本，它会：
- 检查Java和Maven环境
- 释放被占用的端口
- 检查MySQL服务状态
- 清理并重新编译项目
- 启动Spring Boot应用

### 2. 手动启动
如果一键修复不工作，可以手动执行：
```bash
# Windows
start-app.bat

# PowerShell
start-app.ps1
```

## 诊断工具

### 登录问题诊断页面
打开 `diagnose-login-issues.html` 页面，它会：
- 测试基本连接
- 检查数据库连接
- 验证用户表状态
- 测试用户数据
- 提供登录测试功能

### 访问方式
应用启动后，访问：
- 主页面：http://localhost:8080
- 登录页面：http://localhost:8080/login.html
- 诊断页面：http://localhost:8080/diagnose-login-issues.html

## 数据库配置

### 数据库初始化
如果数据库有问题，执行 `init-database.sql` 脚本：
```sql
mysql -u root -p1234 < init-database.sql
```

### 默认用户账号
| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| user1 | user123 | 普通用户 |
| user2 | user123 | 普通用户 |
| manager | manager123 | 部门经理 |

## 常见问题排查

### 问题1：应用无法启动
**症状**：端口8080被占用
**解决**：运行 `fix-login.bat` 自动释放端口

### 问题2：数据库连接失败
**症状**：登录时显示"系统错误"
**解决**：
1. 确保MySQL服务正在运行
2. 检查数据库连接配置
3. 执行 `init-database.sql` 初始化数据库

### 问题3：用户名密码错误
**症状**：显示"用户名或密码错误"
**解决**：
1. 使用诊断工具检查用户表
2. 确认使用正确的测试账号
3. 检查数据库中的用户数据

### 问题4：页面无法访问
**症状**：浏览器显示连接错误
**解决**：
1. 确认Spring Boot应用已启动
2. 检查端口8080是否被占用
3. 查看应用控制台日志

## 系统要求

- Java 8 或更高版本
- Maven 3.6 或更高版本
- MySQL 8.0 或更高版本
- Windows 10/11 或 Linux/macOS

## 文件说明

- `fix-login.bat` - 一键修复脚本（Windows）
- `start-app.bat` - 应用启动脚本（Windows）
- `start-app.ps1` - 应用启动脚本（PowerShell）
- `init-database.sql` - 数据库初始化脚本
- `diagnose-login-issues.html` - 登录问题诊断页面
- `登录功能修复说明.md` - 详细的问题分析和解决方案

## 技术支持

如果问题仍然存在：
1. 运行诊断工具收集错误信息
2. 检查应用控制台日志
3. 确认所有服务正常运行
4. 提供详细的错误信息和系统环境

## 注意事项

- 确保MySQL服务正在运行
- 检查防火墙设置是否阻止连接
- 生产环境建议使用加密密码
- 定期备份数据库数据
