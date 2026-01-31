/**
 * 会话管理器 - 处理用户会话和页面关闭事件
 */
class SessionManager {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    init() {
        if (this.isInitialized) return;
        
        console.log('初始化会话管理器...');
        
        // 监听页面关闭事件
        this.setupPageCloseListener();
        
        // 监听页面隐藏事件
        this.setupVisibilityListener();
        
        // 监听存储变化
        this.setupStorageListener();
        
        this.isInitialized = true;
        console.log('✅ 会话管理器初始化完成');
    }

    setupPageCloseListener() {
        // 使用 pagehide 事件替代 beforeunload，更可靠
        window.addEventListener('pagehide', (event) => {
            // 只有在真正的页面关闭时才清理数据
            if (event.persisted === false) {
                console.log('页面即将关闭，清理会话数据...');
                this.cleanupSession();
            }
        });
    }

    setupVisibilityListener() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('页面隐藏，设置清理定时器...');
                // 延迟10秒后清理，避免页面跳转时误清理
                setTimeout(() => {
                    if (document.hidden) {
                        console.log('页面仍然隐藏，清理会话数据...');
                        this.cleanupSession();
                    }
                }, 10000);
            }
        });
    }

    setupStorageListener() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'user') {
                console.log('检测到用户登录状态变化');
                // 可以在这里添加额外的处理逻辑
            }
        });
    }

    cleanupSession() {
        console.log('开始清理会话数据...');
        
        try {
            // 清理登录状态
            localStorage.removeItem('user');
            console.log('✅ 登录状态已清理');
            
            // 清理表单数据
            this.cleanupFormData();
            
            // 清理其他会话数据
            this.cleanupSessionData();
            
        } catch (error) {
            console.error('清理会话数据时出错:', error);
        }
    }

    cleanupFormData() {
        try {
            // 清理所有输入框
            const inputs = document.querySelectorAll('input[type="text"], input[type="password"], input[type="email"], textarea, select');
            inputs.forEach(input => {
                if (input.type === 'checkbox' || input.type === 'radio') {
                    input.checked = false;
                } else {
                    input.value = '';
                }
            });
            
            // 清理所有表单
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                form.reset();
            });
            
            // 清理sessionStorage中的表单数据
            const keysToRemove = [];
            for (let i = 0; i < sessionStorage.length; i++) {
                const key = sessionStorage.key(i);
                if (key && (key.startsWith('form_') || key.startsWith('temp_'))) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => {
                sessionStorage.removeItem(key);
            });
            
            console.log('✅ 表单数据已清理');
        } catch (error) {
            console.error('清理表单数据时出错:', error);
        }
    }

    cleanupSessionData() {
        try {
            // 清理其他会话相关的数据
            const sessionKeys = ['temp_data', 'draft_data', 'cache_data'];
            sessionKeys.forEach(key => {
                if (sessionStorage.getItem(key)) {
                    sessionStorage.removeItem(key);
                }
            });
            
            console.log('✅ 会话数据已清理');
        } catch (error) {
            console.error('清理会话数据时出错:', error);
        }
    }

    // 手动清理会话（供外部调用）
    manualCleanup() {
        console.log('手动清理会话数据...');
        this.cleanupSession();
    }

    // 检查会话状态
    checkSessionStatus() {
        const user = localStorage.getItem('user');
        if (user) {
            try {
                const userData = JSON.parse(user);
                console.log('当前用户会话:', userData.username);
                return true;
            } catch (e) {
                console.error('解析用户数据失败:', e);
                localStorage.removeItem('user');
                return false;
            }
        }
        return false;
    }
}

// 创建全局实例
window.sessionManager = new SessionManager();
console.log('会话管理器已创建:', window.sessionManager);
