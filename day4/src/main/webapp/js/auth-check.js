/**
 * 通用登录状态检查模块
 * 用于在所有页面中检查用户是否已登录
 */

// 登录状态检查类
class AuthChecker {
    constructor() {
        this.isLoggedIn = false;
        this.currentUser = null;
        console.log('AuthChecker 初始化开始...');
        this.init();
    }

    // 初始化
    init() {
        console.log('AuthChecker 开始初始化...');
        this.checkLoginStatus();
        // 不在这里设置全局检查，避免与app.js冲突
        console.log('AuthChecker 初始化完成');
    }

    // 检查登录状态
    checkLoginStatus() {
        console.log('检查登录状态...');
        const userStr = localStorage.getItem('user');
        console.log('localStorage中的用户信息:', userStr);
        
        if (userStr) {
            try {
                this.currentUser = JSON.parse(userStr);
                this.isLoggedIn = true;
                console.log('✅ 用户已登录:', this.currentUser.username);
            } catch (e) {
                console.error('❌ 解析用户信息失败:', e);
                this.clearUserInfo();
            }
        } else {
            this.isLoggedIn = false;
            this.currentUser = null;
            console.log('❌ 用户未登录');
        }
    }

    // 获取当前用户
    getCurrentUser() {
        return this.currentUser;
    }

    // 检查是否已登录
    isUserLoggedIn() {
        return this.isLoggedIn;
    }

    // 清除用户信息
    clearUserInfo() {
        console.log('清除用户信息');
        localStorage.removeItem('user');
        this.isLoggedIn = false;
        this.currentUser = null;
    }

    // 登出
    logout() {
        console.log('用户登出');
        this.clearUserInfo();
        window.location.href = '/login.html';
    }

    // 刷新登录状态
    refreshLoginStatus() {
        this.checkLoginStatus();
    }
}

// 创建全局实例
const authChecker = new AuthChecker();

// 导出到全局作用域
window.authChecker = authChecker;
