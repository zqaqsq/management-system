@echo off
echo ========================================
echo 企业管理系统启动脚本
echo ========================================
echo.

echo 正在检查Java环境...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到Java环境
    echo 请确保已安装Java 8或更高版本
    echo 并设置JAVA_HOME环境变量
    pause
    exit /b 1
)

echo ✅ Java环境检查通过
echo.

echo 正在检查Maven环境...
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到Maven环境
    echo 请确保已安装Maven并添加到PATH环境变量
    pause
    exit /b 1
)

echo ✅ Maven环境检查通过
echo.

echo 正在检查MySQL服务...
net start | findstr "MySQL" >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  警告: MySQL服务可能未启动
    echo 请确保MySQL服务正在运行
    echo 或者手动启动MySQL服务
    echo.
)

echo 正在启动Spring Boot应用...
echo 应用将在 http://localhost:8080 启动
echo 登录页面: http://localhost:8080/login.html
echo 诊断页面: http://localhost:8080/diagnose-login-issues.html
echo.

echo 按 Ctrl+C 停止应用
echo ========================================
echo.

mvn spring-boot:run

pause

