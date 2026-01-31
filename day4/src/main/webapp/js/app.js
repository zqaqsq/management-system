// 企业管理系统 JavaScript 文件

// API基础URL配置
const API_BASE_URL = 'http://localhost:8080/api';

// 全局变量
let currentView = 'employees';
let currentData = {
    employees: [],
    departments: [],
    customers: [],
    orders: []
};

// 分页相关变量
let currentPage = {
    employees: 1,
    departments: 1,
    customers: 1,
    orders: 1
};
const pageSize = 10;

// 防抖函数 - 用于优化筛选性能
let filterTimeouts = {};
function debounceFilter(filterFunction, delay) {
    if (filterTimeouts[filterFunction]) {
        clearTimeout(filterTimeouts[filterFunction]);
    }
    filterTimeouts[filterFunction] = setTimeout(() => {
        window[filterFunction]();
    }, delay);
}

// 防止重复跳转的标志
let isRedirecting = false;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 延迟检查登录状态，给页面充分时间加载
    setTimeout(() => {
        checkLoginStatus();
    }, 500);
});

// 检查登录状态
function checkLoginStatus() {
    // 如果正在跳转，直接返回
    if (isRedirecting) {
        console.log('正在跳转中，跳过权限检查');
        return;
    }
    
    // 如果当前在登录页面，不执行权限检查
    const currentPath = window.location.pathname;
    if (currentPath === '/login.html' || currentPath === '/simple-test.html' || currentPath === '/debug-login.html') {
        console.log('当前在登录页面，跳过权限检查');
        return;
    }
    
    console.log('开始检查登录状态...');
    const userStr = localStorage.getItem('user');
    
    if (!userStr) {
        // 未登录，跳转到登录页面
        console.log('用户未登录，跳转到登录页面');
        isRedirecting = true;
        window.location.href = '/login.html';
        return;
    }
    
    try {
        const user = JSON.parse(userStr);
        if (!user || !user.username) {
            // 用户数据无效，清除并跳转到登录页面
            localStorage.removeItem('user');
            console.log('用户数据无效，跳转到登录页面');
            isRedirecting = true;
            window.location.href = '/login.html';
            return;
        }
        
        // 已登录，初始化应用
        console.log('用户已登录，初始化应用:', user.username);
        initializeApp();
    } catch (error) {
        console.error('解析用户数据失败:', error);
        // 清除无效的用户数据
        localStorage.removeItem('user');
        console.log('解析用户数据失败，跳转到登录页面');
        isRedirecting = true;
        window.location.href = '/login.html';
    }
}

// 初始化应用
function initializeApp() {
    console.log('开始初始化应用...');
    
    // 隐藏加载提示
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'none';
        console.log('隐藏加载提示');
    }
    
    // 显示主界面内容
    const mainContent = document.querySelector('.main-content');
    const sidebar = document.querySelector('.sidebar');
    
    if (sidebar) {
        sidebar.style.display = 'block';
        console.log('显示侧边栏');
    }
    
    if (mainContent) {
        mainContent.style.display = 'block';
        console.log('显示主内容区域');
    }
    
    // 初始化各个组件
    initializeSidebar();
    initializeHeader();
    loadInitialData();
    initializeEventListeners();
    initializeForms();
    
    console.log('应用初始化完成');
}

// 初始化侧边栏
function initializeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const mainContent = document.querySelector('.main-content');
    
    // 侧边栏折叠/展开
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
            
            // 更新logo文本显示
            const logoText = document.querySelector('.logo-text');
            if (logoText) {
                logoText.style.display = sidebar.classList.contains('collapsed') ? 'none' : 'block';
            }
            
            // 在折叠时隐藏所有子菜单
            if (sidebar.classList.contains('collapsed')) {
                document.querySelectorAll('.nav-submenu').forEach(submenu => {
                    submenu.classList.remove('expanded');
                });
                document.querySelectorAll('.nav-arrow').forEach(arrow => {
                    arrow.classList.remove('expanded');
                });
            }
        });
    }
    
    // 确保所有子菜单默认收起
    document.querySelectorAll('.nav-submenu').forEach(submenu => {
        submenu.classList.remove('expanded');
    });
    document.querySelectorAll('.nav-arrow').forEach(arrow => {
        arrow.classList.remove('expanded');
    });
    
    // 导航项点击事件
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有激活状态
            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.submenu-item').forEach(item => item.classList.remove('active'));
            
            // 添加当前激活状态
            this.classList.add('active');
            
            // 切换视图
            const target = this.getAttribute('data-target');
            if (target) {
                switchView(target);
            }
        });
    });
    
    // 子菜单展开/折叠
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const arrow = item.querySelector('.nav-arrow');
        const submenu = item.querySelector('.nav-submenu');
        
        if (arrow && submenu) {
            // 为导航链接添加点击事件，展开/收起子菜单
            const navLink = item.querySelector('.nav-link');
            navLink.addEventListener('click', function(e) {
                e.preventDefault();
                
                // 如果侧边栏已折叠，不允许展开子菜单
                if (sidebar.classList.contains('collapsed')) {
                    return;
                }
                
                // 切换展开状态
                const isExpanded = submenu.classList.contains('expanded');
                
                if (isExpanded) {
                    // 收起子菜单
                    arrow.classList.remove('expanded');
                    submenu.classList.remove('expanded');
                    console.log('收起子菜单:', item.querySelector('.nav-link').getAttribute('data-target'));
                } else {
                    // 展开子菜单
                    arrow.classList.add('expanded');
                    submenu.classList.add('expanded');
                    console.log('展开子菜单:', item.querySelector('.nav-link').getAttribute('data-target'));
                }
            });
            
            // 为箭头添加点击事件，与导航链接功能相同
            arrow.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // 如果侧边栏已折叠，不允许展开子菜单
                if (sidebar.classList.contains('collapsed')) {
                    return;
                }
                
                // 切换展开状态
                const isExpanded = submenu.classList.contains('expanded');
                
                if (isExpanded) {
                    // 收起子菜单
                    arrow.classList.remove('expanded');
                    submenu.classList.remove('expanded');
                    console.log('收起子菜单:', item.querySelector('.nav-link').getAttribute('data-target'));
                } else {
                    // 展开子菜单
                    arrow.classList.add('expanded');
                    submenu.classList.add('expanded');
                    console.log('展开子菜单:', item.querySelector('.nav-link').getAttribute('data-target'));
                }
            });
        }
    });
    
    // 子菜单项点击事件
    const submenuItems = document.querySelectorAll('.submenu-item');
    submenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // 移除所有激活状态
            submenuItems.forEach(i => i.classList.remove('active'));
            
            // 添加当前激活状态
            this.classList.add('active');
            
            // 执行对应操作
            const action = this.getAttribute('data-action');
            if (action) {
                executeAction(action);
            }
        });
    });
    
    // 确保子菜单正确显示
    ensureSubmenuVisibility();
}

// 确保子菜单可见性
function ensureSubmenuVisibility() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const submenu = item.querySelector('.nav-submenu');
        const arrow = item.querySelector('.nav-arrow');
        
        if (submenu && arrow) {
            // 检查是否应该展开
            const shouldExpand = item.querySelector('.nav-link').classList.contains('active') || 
                               item.querySelector('.submenu-item.active');
            
            if (shouldExpand) {
                submenu.classList.add('expanded');
                arrow.classList.add('expanded');
            }
        }
    });
}

// 初始化顶部导航
function initializeHeader() {
    const searchInput = document.querySelector('#search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.trim();
            if (query.length > 0) {
                searchData(query);
            } else {
                loadCurrentViewData();
            }
        });
    }
    
    // 显示用户信息
    displayUserInfo();
    
    // 添加退出登录事件监听器
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
}

// 显示用户信息
function displayUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userNameElement = document.querySelector('.header-user span');
    if (userNameElement && user.username) {
        userNameElement.textContent = user.username;
    }
}

// 提交登录表单
async function submitLoginForm(form) {
    const username = form.querySelector('#login-username').value.trim();
    const password = form.querySelector('#login-password').value.trim();
    
    if (!username || !password) {
        showNotification('请输入用户名和密码', 'error');
        return;
    }
    
    // 显示加载状态
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '登录中...';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // 登录成功，保存用户信息
            localStorage.setItem('user', JSON.stringify(result.user));
            showNotification('登录成功！', 'success');
            
            // 清空登录表单
            form.reset();
            
            // 隐藏登录弹窗并显示主界面
            hideLoginModal();
            
            // 初始化应用
            initializeApp();
        } else {
            // 显示错误信息
            showNotification(result.message || '登录失败，请检查用户名和密码', 'error');
            
            // 清空密码字段
            form.querySelector('#login-password').value = '';
        }
    } catch (error) {
        console.error('登录请求失败:', error);
        showNotification('网络错误，请稍后重试', 'error');
        
        // 清空密码字段
        form.querySelector('#login-password').value = '';
    } finally {
        // 恢复按钮状态
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        localStorage.removeItem('user');
        // 完全重置应用状态
        resetAppState();
        // 显示登录界面
        showLoginInterface();
    }
}

// 重置应用状态
function resetAppState() {
    // 清空当前数据
    currentData = {
        employees: [],
        departments: [],
        customers: []
    };
    
    // 重置分页
    currentPage = {
        employees: 1,
        departments: 1,
        customers: 1
    };
    
    // 重置当前视图
    currentView = 'employees';
    
    // 清空筛选器
    clearAllFilters();
}

// 清空所有筛选器
function clearAllFilters() {
    // 清空员工筛选器
    const empNameFilter = document.getElementById('employee-name-filter');
    const empDeptFilter = document.getElementById('employee-department-filter');
    const empStatusFilter = document.getElementById('employee-status-filter');
    const empGenderFilter = document.getElementById('employee-gender-filter');
    
    if (empNameFilter) empNameFilter.value = '';
    if (empDeptFilter) empDeptFilter.value = '';
    if (empStatusFilter) empStatusFilter.value = '';
    if (empGenderFilter) empStatusFilter.value = '';
    
    // 清空部门筛选器
    const deptNameFilter = document.getElementById('department-name-filter');
    
    if (deptNameFilter) deptNameFilter.value = '';
    
    // 清空客户筛选器
    const custNameFilter = document.getElementById('customer-name-filter');
    const custContactFilter = document.getElementById('customer-contact-filter');
    const custStatusFilter = document.getElementById('customer-status-filter');
    const custPhoneFilter = document.getElementById('customer-phone-filter');
    
    if (custNameFilter) custNameFilter.value = '';
    if (custContactFilter) custContactFilter.value = '';
    if (custStatusFilter) custStatusFilter.value = '';
    if (custPhoneFilter) custPhoneFilter.value = '';
}

// 显示登录弹窗
function showLoginModal() {
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'flex';
        loginModal.style.zIndex = '9999';
        loginModal.classList.add('show');
        // 隐藏主界面内容
        const mainContent = document.querySelector('.main-content');
        const sidebar = document.querySelector('.sidebar');
        if (mainContent) mainContent.style.display = 'none';
        if (sidebar) sidebar.style.display = 'none';
    }
}

// 显示登录界面（退出登录后使用）
function showLoginInterface() {
    // 隐藏主界面内容
    const mainContent = document.querySelector('.main-content');
    const sidebar = document.querySelector('.sidebar');
    if (mainContent) mainContent.style.display = 'none';
    if (sidebar) sidebar.style.display = 'none';
    
    // 显示登录弹窗
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'flex';
        loginModal.style.zIndex = '9999';
        loginModal.classList.add('show');
        
        // 清空登录表单
        const loginForm = document.getElementById('login-form');
        if (loginModal) {
            loginForm.reset();
        }
        
        // 清空错误信息
        const errorElements = loginModal.querySelectorAll('.error-message');
        errorElements.forEach(el => el.remove());
    }
}

// 隐藏登录弹窗
function hideLoginModal() {
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'none';
        loginModal.classList.remove('show');
        // 显示主界面内容
        const mainContent = document.querySelector('.main-content');
        const sidebar = document.querySelector('.sidebar');
        if (mainContent) mainContent.style.display = 'block';
        if (sidebar) sidebar.style.display = 'block';
    }
}

// 初始化表单
function initializeForms() {
    // 登录表单
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitLoginForm(this);
        });
    }
    
    // 员工表单
    const employeeForm = document.getElementById('employee-form');
    if (employeeForm) {
        employeeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitEmployeeForm(this);
        });
    }
    
    // 部门表单
    const departmentForm = document.getElementById('department-form');
    if (departmentForm) {
        departmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitDepartmentForm(this);
        });
    }
    
    // 客户表单
    const customerForm = document.getElementById('customer-form');
    if (customerForm) {
        customerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitCustomerForm(this);
        });
    }
    
    // 订单表单
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitOrderForm(this);
        });
    }
}

// 加载初始数据
function loadInitialData() {
    Promise.all([
        loadDepartments(),
        loadEmployees(),
        loadCustomers()
    ]).then(() => {
        // 确保统计数据已加载
        Promise.all([
            loadEmployeeStats(),
            loadDepartmentStats(),
            loadCustomerStats()
        ]).catch(error => {
            console.error('加载统计数据失败:', error);
        });
        
        switchView('employees');
    }).catch(error => {
        console.error('加载初始数据失败:', error);
        showNotification('数据加载失败', 'error');
    });
}

// 初始化事件监听器
function initializeEventListeners() {
    // 模态框关闭事件
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal') || e.target.classList.contains('modal-close')) {
            closeModal(e.target.closest('.modal'));
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                closeModal(openModal);
            }
        }
    });
}

// 切换视图
function switchView(viewName) {
    currentView = viewName;
    
    // 隐藏所有视图
    document.querySelectorAll('.view-content').forEach(view => {
        view.classList.add('hidden');
    });
    
    // 显示当前视图
    const currentViewElement = document.getElementById(`${viewName}-view`);
    if (currentViewElement) {
        currentViewElement.classList.remove('hidden');
        
        // 更新页面标题
        updatePageTitle(viewName);
        
        // 加载对应数据
        loadCurrentViewData();
    }
}

// 更新页面标题
function updatePageTitle(viewName) {
    const titles = {
        'employees': '员工管理',
        'departments': '部门管理',
        'customers': '客户管理',
        'orders': '订单管理'
    };
    
    const descriptions = {
        'employees': '管理员工信息，包括基本信息、部门分配、状态管理等',
        'departments': '管理部门信息，包括部门名称、描述、员工数量等',
        'customers': '管理客户信息，包括客户名称、联系人、合作状态等',
        'orders': '管理订单信息，包括订单编号、客户信息、订单金额、订单状态等'
    };
    
    const pageTitle = document.querySelector('.page-title');
    const pageDescription = document.querySelector('.page-description');
    
    if (pageTitle) {
        pageTitle.textContent = titles[viewName] || '企业管理';
    }
    
    if (pageDescription) {
        pageDescription.textContent = descriptions[viewName] || '';
    }
}

// 加载当前视图数据
function loadCurrentViewData() {
    switch (currentView) {
        case 'employees':
            loadEmployees();
            break;
        case 'departments':
            loadDepartments();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'orders':
            loadOrders();
            break;
    }
}

// 确保筛选器选项正确初始化
function ensureFilterOptionsInitialized() {
    // 确保部门筛选器显示所有部门
    if (currentData.departments && currentData.departments.length > 0) {
        const departmentFilter = document.getElementById('employee-department-filter');
        if (departmentFilter && departmentFilter.options.length <= 1) {
            initializeFilters();
        }
    }
}

// 加载员工数据
async function loadEmployees() {
    try {
        const response = await fetch(`${API_BASE_URL}/employees?page=${currentPage.employees - 1}&size=${pageSize}`);
        if (!response.ok) throw new Error('加载员工数据失败');
        
        const data = await response.json();
        currentData.employees = data.content || data;
        renderEmployees(currentData.employees);
        
        // 确保筛选器选项正确初始化
        ensureFilterOptionsInitialized();
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('employees', data.totalElements, totalPages, currentPage.employees);
        } else {
            // 如果没有分页信息，假设所有数据都在当前页面
            updatePagination('employees', currentData.employees.length, 1, 1);
        }
        
        // 加载完整的统计数据（用于统计卡片显示）
        loadEmployeeStats();
    } catch (error) {
        console.error('加载员工数据失败:', error);
        showNotification('加载员工数据失败', 'error');
    }
}

// 加载员工统计数据（完整数据，不分页）
async function loadEmployeeStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/employees?size=10000`); // 获取所有员工数据
        if (!response.ok) throw new Error('加载员工统计数据失败');
        
        const data = await response.json();
        const allEmployees = data.content || data;
        
        // 更新统计信息
        updateEmployeeStats(allEmployees);
    } catch (error) {
        console.error('加载员工统计数据失败:', error);
        // 如果获取完整数据失败，使用当前页面数据作为备选
        updateEmployeeStats(currentData.employees);
    }
}

// 加载部门数据
async function loadDepartments() {
    try {
        const response = await fetch(`${API_BASE_URL}/departments?page=${currentPage.departments - 1}&size=${pageSize}`);
        if (!response.ok) throw new Error('加载部门数据失败');
        
        const data = await response.json();
        currentData.departments = data.content || data;
        renderDepartments(currentData.departments);
        updateDepartmentOptions(currentData.departments);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('departments', data.totalElements, totalPages, currentPage.departments);
        } else {
            // 如果没有分页信息，假设所有数据都在当前页面
            updatePagination('departments', currentData.departments.length, 1, 1);
        }
        
        // 加载完整的统计数据（用于统计卡片显示）
        loadDepartmentStats();
    } catch (error) {
        console.error('加载部门数据失败:', error);
        showNotification('加载部门数据失败', 'error');
    }
}

// 加载部门统计数据（完整数据，不分页）
async function loadDepartmentStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/departments?size=10000`); // 获取所有部门数据
        if (!response.ok) throw new Error('加载部门统计数据失败');
        
        const data = await response.json();
        const allDepartments = data.content || data;
        
        // 更新统计信息
        updateDepartmentStats(allDepartments);
    } catch (error) {
        console.error('加载部门统计数据失败:', error);
        // 如果获取完整数据失败，使用当前页面数据作为备选
        updateDepartmentStats(currentData.departments);
    }
}

// 加载客户数据
async function loadCustomers() {
    try {
        const response = await fetch(`${API_BASE_URL}/customers?page=${currentPage.customers - 1}&size=${pageSize}`);
        if (!response.ok) throw new Error('加载客户数据失败');
        
        const data = await response.json();
        currentData.customers = data.content || data;
        renderCustomers(currentData.customers);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('customers', data.totalElements, totalPages, currentPage.customers);
        } else {
            // 如果没有分页信息，假设所有数据都在当前页面
            updatePagination('customers', currentData.customers.length, 1, 1);
        }
        
        // 加载完整的统计数据（用于统计卡片显示）
        loadCustomerStats();
    } catch (error) {
        console.error('加载客户数据失败:', error);
        showNotification('加载客户数据失败', 'error');
    }
}

// 加载客户统计数据（完整数据，不分页）
async function loadCustomerStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/customers?size=10000`); // 获取所有客户数据
        if (!response.ok) throw new Error('加载客户统计数据失败');
        
        const data = await response.json();
        const allCustomers = data.content || data;
        
        // 更新统计信息
        updateCustomerStats(allCustomers);
    } catch (error) {
        console.error('加载客户统计数据失败:', error);
        // 如果获取完整数据失败，使用当前页面数据作为备选
        updateCustomerStats(currentData.customers);
    }
}

// 渲染员工数据
function renderEmployees(employees) {
    const tbody = document.getElementById('employees-table-body');
    if (!tbody) return;
    
    if (!employees || employees.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    <div class="empty-state">
                        <div class="empty-state-icon">
                            <i class="fa fa-users"></i>
                        </div>
                        <div class="empty-state-title">暂无员工数据</div>
                        <div class="empty-state-description">请点击"新增员工"添加数据</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = employees.map(emp => `
        <tr class="table-row-hover">
            <td class="id-column">${emp.id}</td>
            <td class="name-column">
                ${emp.name || '-'}
            </td>
            <td>
                ${emp.age || '-'}
            </td>
            <td>
                <span class="gender-badge ${
                    emp.gender === 'male' ? 'gender-male' :
                    emp.gender === 'female' ? 'gender-female' : ''
                }">
                    <i class="fa ${
                        emp.gender === 'male' ? 'fa-mars' :
                        emp.gender === 'female' ? 'fa-venus' : 'fa-question'
                    }"></i>
                    ${emp.gender === 'male' ? '男' : emp.gender === 'female' ? '女' : '-'}
                </span>
            </td>
            <td>
                ${emp.position || '-'}
            </td>
            <td>
                <span class="department-badge">
                    ${getDepartmentName(emp.departmentId) || '-'}
                </span>
            </td>
            <td>
                ${emp.phone || '-'}
            </td>
            <td>
                <span class="status-badge ${
                    emp.status === 'active' ? 'status-active' :
                    emp.status === 'inactive' ? 'status-inactive' :
                    emp.status === 'on_leave' ? 'status-on-leave' : ''
                }">
                    ${emp.status === 'active' ? '在职' : emp.status === 'inactive' ? '离职' : emp.status === 'on_leave' ? '休假' : '-'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn action-btn-edit" onclick="editEmployee(${emp.id})" title="编辑">
                        编辑
                    </button>
                    <button class="action-btn action-btn-delete" onclick="deleteEmployee(${emp.id})" title="删除">
                        删除
                    </button>
                    <button class="action-btn action-btn-view" onclick="viewEmployeeDetails(${emp.id})" title="详情">
                        详情
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    // 更新数据统计
    updateEmployeeStats(currentData.employees);
}

// 渲染部门数据
function renderDepartments(departments) {
    const tbody = document.getElementById('departments-table-body');
    if (!tbody) return;
    
    if (!departments || departments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    <div class="empty-state">
                        <div class="empty-state-icon">
                            <i class="fa fa-sitemap"></i>
                        </div>
                        <div class="empty-state-title">暂无部门数据</div>
                        <div class="empty-state-description">请点击"新增部门"添加数据</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = departments.map(dept => `
        <tr class="table-row-hover">
            <td class="id-column">${dept.id}</td>
            <td class="name-column">
                ${dept.departmentName || '-'}
            </td>
            <td>
                ${dept.description || '-'}
            </td>
            <td>
                <span class="department-badge">
                    ${getEmployeeCountByDepartment(dept.id)} 人
                </span>
            </td>
            <td>
                ${formatDate(dept.createdAt) || '-'}
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn action-btn-edit" onclick="editDepartment(${dept.id})" title="编辑">
                        编辑
                    </button>
                    <button class="action-btn action-btn-delete" onclick="deleteDepartment(${dept.id})" title="删除">
                        删除
                    </button>
                    <button class="action-btn action-btn-view" onclick="viewDepartmentDetails(${dept.id})" title="详情">
                        详情
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    // 更新数据统计
    updateDepartmentStats(currentData.departments);
}

// 渲染客户数据
function renderCustomers(customers) {
    const tbody = document.getElementById('customers-table-body');
    if (!tbody) return;
    
    if (!customers || customers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <div class="empty-state-icon">
                            <i class="fa fa-handshake-o"></i>
                        </div>
                        <div class="empty-state-title">暂无客户数据</div>
                        <div class="empty-state-description">请点击"新增客户"添加数据</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = customers.map(customer => `
        <tr class="table-row-hover">
            <td class="id-column">${customer.id}</td>
            <td class="name-column">
                ${customer.customerName || '-'}
            </td>
            <td>
                ${customer.contactPerson || '-'}
            </td>
            <td>
                ${customer.phone || '-'}
            </td>
            <td>
                <span class="status-badge ${
                    customer.status === 'active' ? 'status-cooperation' :
                    customer.status === 'inactive' ? 'status-terminated' :
                    customer.status === 'pending' ? 'status-negotiating' : ''
                }">
                    ${customer.status === 'active' ? '合作中' : customer.status === 'inactive' ? '已终止' : customer.status === 'pending' ? '洽谈中' : '-'}
                </span>
            </td>
            <td>
                ${customer.email || '-'}
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn action-btn-edit" onclick="editCustomer(${customer.id})" title="编辑">
                        编辑
                    </button>
                    <button class="action-btn action-btn-delete" onclick="deleteCustomer(${customer.id})" title="删除">
                        删除
                    </button>
                    <button class="action-btn action-btn-view" onclick="viewCustomerDetails(${customer.id})" title="详情">
                        详情
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    // 更新数据统计
    updateCustomerStats(currentData.customers);
}

// 更新部门选项
function updateDepartmentOptions(departments) {
    const departmentSelects = document.querySelectorAll('select[name="departmentId"]');
    departmentSelects.forEach(select => {
        select.innerHTML = '<option value="">请选择部门</option>' +
            departments.map(dept => `<option value="${dept.id}">${dept.departmentName}</option>`).join('');
    });
}

// 获取部门名称
function getDepartmentName(departmentId) {
    const department = currentData.departments.find(dept => dept.id === departmentId);
    return department ? department.departmentName : null;
}

// 获取部门员工数量
function getEmployeeCountByDepartment(departmentId) {
    return currentData.employees.filter(emp => emp.departmentId === departmentId).length;
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

// 搜索数据
function searchData(query) {
    switch (currentView) {
        case 'employees':
            searchEmployees(query);
            break;
        case 'departments':
            searchDepartments(query);
            break;
        case 'customers':
            searchCustomers(query);
            break;
        case 'orders':
            searchOrders(query);
            break;
    }
}

// 搜索员工
async function searchEmployees(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees/search?name=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('搜索失败');
        
        const data = await response.json();
        currentData.employees = data.content;
        currentPage.employees = data.number + 1; // 当前页码从0开始，加1
        renderEmployees(currentData.employees);
    } catch (error) {
        console.error('搜索员工失败:', error);
        showNotification('搜索失败', 'error');
    }
}

// 搜索部门
async function searchDepartments(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/departments/name/${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('搜索失败');
        
        const department = await response.json();
        renderDepartments([department]);
    } catch (error) {
        console.error('搜索部门失败:', error);
        showNotification('搜索失败', 'error');
    }
}

// 搜索客户
async function searchCustomers(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/customers/search?name=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('搜索失败');
        
        const data = await response.json();
        currentData.customers = data.content;
        currentPage.customers = data.number + 1; // 当前页码从0开始，加1
        renderCustomers(currentData.customers);
    } catch (error) {
        console.error('搜索客户失败:', error);
        showNotification('搜索失败', 'error');
    }
}

// 执行侧边栏操作
function executeAction(action) {
    switch (action) {
        // 员工管理操作
        case 'add-employee':
            showEmployeeModal();
            break;
        case 'edit-employee':
            showEmployeeEditModal();
            break;
        case 'delete-employee':
            showEmployeeDeleteModal();
            break;
        case 'get-employee':
            showEmployeeQueryModal();
            break;
        case 'list-employees':
            switchView('employees');
            loadEmployees();
            break;
            
        // 部门管理操作
        case 'add-department':
            showDepartmentModal();
            break;
        case 'edit-department':
            showDepartmentEditModal();
            break;
        case 'delete-department':
            showDepartmentDeleteModal();
            break;
        case 'get-department':
            showDepartmentQueryModal();
            break;
        case 'list-departments':
            switchView('departments');
            loadDepartments();
            break;
            
        // 客户管理操作
        case 'add-customer':
            showCustomerModal();
            break;
        case 'edit-customer':
            showCustomerEditModal();
            break;
        case 'delete-customer':
            showCustomerDeleteModal();
            break;
        case 'get-customer':
            showCustomerQueryModal();
            break;
        case 'list-customers':
            switchView('customers');
            loadCustomers();
            break;
            
        // 订单管理操作
        case 'add-order':
            showOrderModal();
            break;
        case 'edit-order':
            showOrderEditModal();
            break;
        case 'delete-order':
            showOrderDeleteModal();
            break;
        case 'get-order':
            showOrderQueryModal();
            break;
        case 'list-orders':
            switchView('orders');
            loadOrders();
            break;
            
        default:
            console.log('未知操作:', action);
    }
}

// 显示员工模态框
function showEmployeeModal(employee = null) {
    const modal = document.getElementById('employee-modal');
    const title = document.getElementById('employee-modal-title');
    const form = document.getElementById('employee-form');
    
    if (employee) {
        // 编辑模式
        title.textContent = '编辑员工';
        form.dataset.editMode = 'true';
        form.dataset.employeeId = employee.id;
        
        // 填充表单数据
        Object.keys(employee).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) input.value = employee[key];
        });
    } else {
        // 新增模式
        title.textContent = '新增员工';
        form.dataset.editMode = 'false';
        form.dataset.employeeId = '';
        form.reset();
    }
    
    modal.classList.add('show');
}

// 显示部门模态框
function showDepartmentModal(department = null) {
    const modal = document.getElementById('department-modal');
    const title = document.getElementById('department-modal-title');
    const form = document.getElementById('department-form');
    
    if (department) {
        // 编辑模式
        title.textContent = '编辑部门';
        form.dataset.editMode = 'true';
        form.dataset.departmentId = department.id;
        
        // 填充表单数据
        Object.keys(department).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) input.value = department[key];
        });
    } else {
        // 新增模式
        title.textContent = '新增部门';
        form.dataset.editMode = 'false';
        form.dataset.departmentId = '';
        form.reset();
    }
    
    modal.classList.add('show');
}

// 显示客户模态框
function showCustomerModal(customer = null) {
    const modal = document.getElementById('customer-modal');
    const title = document.getElementById('customer-modal-title');
    const form = document.getElementById('customer-form');
    
    if (customer) {
        // 编辑模式
        title.textContent = '编辑客户';
        form.dataset.editMode = 'true';
        form.dataset.customerId = customer.id;
        
        // 填充表单数据
        Object.keys(customer).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) input.value = customer[key];
        });
    } else {
        // 新增模式
        title.textContent = '新增客户';
        form.dataset.editMode = 'false';
        form.dataset.customerId = '';
        form.reset();
    }
    
    modal.classList.add('show');
}

// 关闭模态框
function closeModal(modal) {
    if (modal) {
        modal.classList.remove('show');
    }
}

// 提交员工表单
async function submitEmployeeForm(form) {
    const formData = new FormData(form);
    const isEdit = form.dataset.editMode === 'true';
    const employeeId = form.dataset.employeeId;
    
    const data = {
        name: formData.get('name'),
        age: parseInt(formData.get('age')),
        gender: formData.get('gender'),
        position: formData.get('position'),
        departmentId: parseInt(formData.get('departmentId')),
        phone: formData.get('phone'),
        status: formData.get('status') || 'active'
    };
    
    try {
        let response;
        let url;
        
        if (isEdit && employeeId) {
            // 编辑模式：使用PUT方法更新现有员工
            url = `${API_BASE_URL}/employees/${employeeId}`;
            response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            // 新增模式：使用POST方法创建新员工
            url = `${API_BASE_URL}/employees`;
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (!response.ok) {
            const errorMessage = isEdit ? '更新员工失败' : '添加员工失败';
            throw new Error(errorMessage);
        }
        
        const successMessage = isEdit ? '员工更新成功' : '员工添加成功';
        showNotification(successMessage, 'success');
        closeModal(document.getElementById('employee-modal'));
        loadEmployees();
        
        // 重置表单状态
        form.dataset.editMode = 'false';
        form.dataset.employeeId = '';
        form.reset();
    } catch (error) {
        console.error('员工操作失败:', error);
        const errorMessage = isEdit ? '更新员工失败' : '添加员工失败';
        showNotification(errorMessage, 'error');
    }
}

// 提交部门表单
async function submitDepartmentForm(form) {
    const formData = new FormData(form);
    const isEdit = form.dataset.editMode === 'true';
    const departmentId = form.dataset.departmentId;
    
    const data = {
        departmentName: formData.get('departmentName'),
        description: formData.get('description')
    };
    
    try {
        let response;
        let url;
        
        if (isEdit && departmentId) {
            // 编辑模式：使用PUT方法更新现有部门
            url = `${API_BASE_URL}/departments/${departmentId}`;
            response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            // 新增模式：使用POST方法创建新部门
            url = `${API_BASE_URL}/departments`;
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (!response.ok) {
            const errorMessage = isEdit ? '更新部门失败' : '添加部门失败';
            throw new Error(errorMessage);
        }
        
        const successMessage = isEdit ? '部门更新成功' : '部门添加成功';
        showNotification(successMessage, 'success');
        closeModal(document.getElementById('department-modal'));
        loadDepartments();
        
        // 重置表单状态
        form.dataset.editMode = 'false';
        form.dataset.departmentId = '';
        form.reset();
    } catch (error) {
        console.error('部门操作失败:', error);
        const errorMessage = isEdit ? '更新部门失败' : '添加部门失败';
        showNotification(errorMessage, 'error');
    }
}

// 提交客户表单
async function submitCustomerForm(form) {
    const formData = new FormData(form);
    const isEdit = form.dataset.editMode === 'true';
    const customerId = form.dataset.customerId;
    
    const data = {
        customerName: formData.get('customerName'),
        contactPerson: formData.get('contactPerson'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        status: formData.get('status') || 'active'
    };
    
    try {
        let response;
        let url;
        
        if (isEdit && customerId) {
            // 编辑模式：使用PUT方法更新现有客户
            url = `${API_BASE_URL}/customers/${customerId}`;
            response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            // 新增模式：使用POST方法创建新客户
            url = `${API_BASE_URL}/customers`;
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (!response.ok) {
            const errorMessage = isEdit ? '更新客户失败' : '添加客户失败';
            throw new Error(errorMessage);
        }
        
        const successMessage = isEdit ? '客户更新成功' : '客户添加成功';
        showNotification(successMessage, 'success');
        closeModal(document.getElementById('customer-modal'));
        loadCustomers();
        
        // 重置表单状态
        form.dataset.editMode = 'false';
        form.dataset.customerId = '';
        form.reset();
    } catch (error) {
        console.error('客户操作失败:', error);
        const errorMessage = isEdit ? '更新客户失败' : '添加客户失败';
        showNotification(errorMessage, 'error');
    }
}

// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 6px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    // 设置背景色
    const colors = {
        success: '#00B42A',
        error: '#F53F3F',
        warning: '#FF7D00',
        info: '#165DFF'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    notification.textContent = message;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// 编辑员工
function editEmployee(id) {
    const employee = currentData.employees.find(emp => emp.id === id);
    if (employee) {
        showEmployeeModal(employee);
    }
}

// 删除员工
async function deleteEmployee(id) {
    if (!confirm('确定要删除这个员工吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('删除失败');
        
        showNotification('员工删除成功', 'success');
        loadEmployees();
    } catch (error) {
        console.error('删除员工失败:', error);
        showNotification('删除失败', 'error');
    }
}

// 编辑部门
function editDepartment(id) {
    const department = currentData.departments.find(dept => dept.id === id);
    if (department) {
        showDepartmentModal(department);
    }
}

// 删除部门
async function deleteDepartment(id) {
    if (!confirm('确定要删除这个部门吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/departments/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('删除失败');
        
        showNotification('部门删除成功', 'success');
        loadDepartments();
    } catch (error) {
        console.error('删除部门失败:', error);
        showNotification('删除失败', 'error');
    }
}

// 编辑客户
function editCustomer(id) {
    const customer = currentData.customers.find(cust => cust.id === id);
    if (customer) {
        showCustomerModal(customer);
    }
}

// 删除客户
async function deleteCustomer(id) {
    if (!confirm('确定要删除这个客户吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('删除失败');
        
        showNotification('客户删除成功', 'success');
        loadCustomers();
    } catch (error) {
        console.error('删除客户失败:', error);
        showNotification('删除失败', 'error');
    }
}

// 显示员工编辑模态框
function showEmployeeEditModal() {
    const modal = document.getElementById('employee-modal');
    const title = document.getElementById('employee-modal-title');
    const form = document.getElementById('employee-form');
    
    title.textContent = '编辑员工';
    form.reset();
    
    // 显示员工选择列表
    if (currentData.employees.length === 0) {
        showNotification('请先加载员工数据', 'warning');
        return;
    }
    
    // 创建员工选择下拉框
    const selectHtml = `
        <div class="form-group">
            <label class="form-label">选择员工 <span class="text-red-500">*</span></label>
            <select id="employee-select" class="form-input" required>
                <option value="">请选择员工</option>
                ${currentData.employees.map(emp => 
                    `<option value="${emp.id}">${emp.id} - ${emp.name} (${emp.position})</option>`
                ).join('')}
            </select>
        </div>
    `;
    
    // 在表单开头插入选择框
    const firstGroup = form.querySelector('.form-group');
    if (firstGroup) {
        firstGroup.insertAdjacentHTML('beforebegin', selectHtml);
    }
    
    // 监听选择变化
    const select = document.getElementById('employee-select');
    select.addEventListener('change', function() {
        const employeeId = this.value;
        if (employeeId) {
            const employee = currentData.employees.find(emp => emp.id == employeeId);
            if (employee) {
                // 填充表单数据
                Object.keys(employee).forEach(key => {
                    const input = form.querySelector(`[name="${key}"]`);
                    if (input) input.value = employee[key];
                });
            }
        }
    });
    
    modal.classList.add('show');
}

// 显示员工删除模态框
function showEmployeeDeleteModal() {
    if (currentData.employees.length === 0) {
        showNotification('请先加载员工数据', 'warning');
        return;
    }
    
    const employeeId = prompt('请输入要删除的员工ID：');
    if (employeeId) {
        deleteEmployee(employeeId);
    }
}

// 显示员工查询模态框
function showEmployeeQueryModal() {
    const employeeId = prompt('请输入要查询的员工ID：');
    if (employeeId) {
        queryEmployeeById(employeeId);
    }
}

// 显示部门编辑模态框
function showDepartmentEditModal() {
    const modal = document.getElementById('department-modal');
    const title = document.getElementById('department-modal-title');
    const form = document.getElementById('department-form');
    
    title.textContent = '编辑部门';
    form.reset();
    
    if (currentData.departments.length === 0) {
        showNotification('请先加载部门数据', 'warning');
        return;
    }
    
    const selectHtml = `
        <div class="form-group">
            <label class="form-label">选择部门 <span class="text-red-500">*</span></label>
            <select id="department-select" class="form-input" required>
                <option value="">请选择部门</option>
                ${currentData.departments.map(dept => 
                    `<option value="${dept.id}">${dept.id} - ${dept.departmentName}</option>`
                ).join('')}
            </select>
        </div>
    `;
    
    const firstGroup = form.querySelector('.form-group');
    if (firstGroup) {
        firstGroup.insertAdjacentHTML('beforebegin', selectHtml);
    }
    
    const select = document.getElementById('department-select');
    select.addEventListener('change', function() {
        const departmentId = this.value;
        if (departmentId) {
            const department = currentData.departments.find(dept => dept.id == departmentId);
            if (department) {
                Object.keys(department).forEach(key => {
                    const input = form.querySelector(`[name="${key}"]`);
                    if (input) input.value = department[key];
                });
            }
        }
    });
    
    modal.classList.add('show');
}

// 显示部门删除模态框
function showDepartmentDeleteModal() {
    if (currentData.departments.length === 0) {
        showNotification('请先加载部门数据', 'warning');
        return;
    }
    
    const departmentId = prompt('请输入要删除的部门ID：');
    if (departmentId) {
        deleteDepartment(departmentId);
    }
}

// 显示部门查询模态框
function showDepartmentQueryModal() {
    const departmentId = prompt('请输入要查询的部门ID：');
    if (departmentId) {
        queryDepartmentById(departmentId);
    }
}

// 显示客户编辑模态框
function showCustomerEditModal() {
    const modal = document.getElementById('customer-modal');
    const title = document.getElementById('customer-modal-title');
    const form = document.getElementById('customer-form');
    
    title.textContent = '编辑客户';
    form.reset();
    
    if (currentData.customers.length === 0) {
        showNotification('请先加载客户数据', 'warning');
        return;
    }
    
    const selectHtml = `
        <div class="form-group">
            <label class="form-label">选择客户 <span class="text-red-500">*</span></label>
            <select id="customer-select" class="form-input" required>
                <option value="">请选择客户</option>
                ${currentData.customers.map(cust => 
                    `<option value="${cust.id}">${cust.id} - ${cust.customerName}</option>`
                ).join('')}
            </select>
        </div>
    `;
    
    const firstGroup = form.querySelector('.form-group');
    if (firstGroup) {
        firstGroup.insertAdjacentHTML('beforebegin', selectHtml);
    }
    
    const select = document.getElementById('customer-select');
    select.addEventListener('change', function() {
        const customerId = this.value;
        if (customerId) {
            const customer = currentData.customers.find(cust => cust.id == customerId);
            if (customer) {
                Object.keys(customer).forEach(key => {
                    const input = form.querySelector(`[name="${key}"]`);
                    if (input) input.value = customer[key];
                });
            }
        }
    });
    
    modal.classList.add('show');
}

// 显示客户删除模态框
function showCustomerDeleteModal() {
    if (currentData.customers.length === 0) {
        showNotification('请先加载客户数据', 'warning');
        return;
    }
    
    const customerId = prompt('请输入要删除的客户ID：');
    if (customerId) {
        deleteCustomer(customerId);
    }
}

// 显示客户查询模态框
function showCustomerQueryModal() {
    const customerId = prompt('请输入要查询的客户ID：');
    if (customerId) {
        queryCustomerById(customerId);
    }
}

// 根据ID查询员工
async function queryEmployeeById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const employee = await response.json();
        
        // 显示查询结果
        showQueryResult('员工查询结果', employee);
    } catch (error) {
        showNotification(`查询员工失败: ${error.message}`, 'error');
    }
}

// 根据ID查询部门
async function queryDepartmentById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/departments/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const department = await response.json();
        
        // 显示查询结果
        showQueryResult('部门查询结果', department);
    } catch (error) {
        showNotification(`查询部门失败: ${error.message}`, 'error');
    }
}

// 根据ID查询客户
async function queryCustomerById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/customers/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const customer = await response.json();
        
        // 显示查询结果
        showQueryResult('客户查询结果', customer);
    } catch (error) {
        showNotification(`查询客户失败: ${error.message}`, 'error');
    }
}

// 显示查询结果
function showQueryResult(title, data) {
    // 创建结果模态框
    const modalHtml = `
        <div id="query-result-modal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">${title}</h3>
                    <button class="modal-close" onclick="closeModal(document.getElementById('query-result-modal'))">&times;</button>
                </div>
                <div class="modal-body">
                    <pre style="background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto;">${JSON.stringify(data, null, 2)}</pre>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeModal(document.getElementById('query-result-modal'))">关闭</button>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('query-result-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = document.getElementById('query-result-modal');
    modal.classList.add('show');
}

// 更新员工统计信息
function updateEmployeeStats(employees) {
    const statsContainer = document.getElementById('employee-stats');
    if (!statsContainer) return;
    
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(emp => emp.status === 'active').length;
    const inactiveEmployees = employees.filter(emp => emp.status === 'inactive').length;
    const onLeaveEmployees = employees.filter(emp => emp.status === 'on_leave').length;
    
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">总员工数</span>
                    <div class="stat-card-icon employees">
                        <i class="fa fa-users"></i>
                    </div>
                </div>
                <div class="stat-card-value">${totalEmployees}</div>
                <div class="stat-card-change positive">
                    <span>正常</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">在职员工</span>
                    <div class="stat-card-icon customers"></div>
                </div>
                <div class="stat-card-value">${activeEmployees}</div>
                <div class="stat-card-change positive">
                    <span>正常</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">离职员工</span>
                    <div class="stat-card-icon revenue"></div>
                </div>
                <div class="stat-card-value">${inactiveEmployees}</div>
                <div class="stat-card-change negative">
                    <span>离职</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">休假员工</span>
                    <div class="stat-card-icon departments"></div>
                </div>
                <div class="stat-card-value">${onLeaveEmployees}</div>
                <div class="stat-card-change neutral">
                    <span>休假</span>
                </div>
            </div>
        </div>
    `;
}

// 更新部门统计信息
function updateDepartmentStats(departments) {
    const statsContainer = document.getElementById('department-stats');
    if (!statsContainer) return;
    
    const totalDepartments = departments.length;
    
    // 获取所有员工数据来计算总员工数
    loadAllEmployeesForStats().then(allEmployees => {
        const totalEmployees = allEmployees.length;
        
        statsContainer.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-card-header">
                        <span class="stat-card-title">总部门数</span>
                        <div class="stat-card-icon departments"></div>
                    </div>
                    <div class="stat-card-value">${totalDepartments}</div>
                    <div class="stat-card-change positive">
                        <span>完善</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header">
                        <span class="stat-card-title">总员工数</span>
                        <div class="stat-card-icon employees"></div>
                    </div>
                    <div class="stat-card-value">${totalEmployees}</div>
                    <div class="stat-card-change positive">
                        <span>壮大</span>
                    </div>
                </div>
            </div>
        `;
    });
}

// 获取所有员工数据用于统计（不分页）
async function loadAllEmployeesForStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/employees?size=10000`);
        if (!response.ok) throw new Error('获取员工统计数据失败');
        
        const data = await response.json();
        return data.content || data;
    } catch (error) {
        console.error('获取员工统计数据失败:', error);
        return currentData.employees || [];
    }
}

// 更新客户统计信息
function updateCustomerStats(customers) {
    const statsContainer = document.getElementById('customer-stats');
    if (!statsContainer) return;
    
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(cust => cust.status === 'active').length;
    const inactiveCustomers = customers.filter(cust => cust.status === 'inactive').length;
    const pendingCustomers = customers.filter(cust => cust.status === 'pending').length;
    
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">总客户数</span>
                    <div class="stat-card-icon customers">
                        <i class="fa fa-handshake-o"></i>
                    </div>
                </div>
                <div class="stat-card-value">${totalCustomers}</div>
                <div class="stat-card-change positive">
                    <i class="fa fa-arrow-up"></i>
                    <span>增长</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">合作中</span>
                    <div class="stat-card-icon employees"></div>
                </div>
                <div class="stat-card-value">${activeCustomers}</div>
                <div class="stat-card-change positive">
                    <span>合作</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">已终止</span>
                    <div class="stat-card-icon revenue"></div>
                </div>
                <div class="stat-card-value">${inactiveCustomers}</div>
                <div class="stat-card-change negative">
                    <span>终止</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-header">
                    <span class="stat-card-title">洽谈中</span>
                    <div class="stat-card-icon departments"></div>
                </div>
                <div class="stat-card-value">${pendingCustomers}</div>
                <div class="stat-card-change neutral">
                    <span>洽谈</span>
                </div>
            </div>
        </div>
    `;
}

// 导出员工数据
function exportEmployees() {
    if (!currentData.employees || currentData.employees.length === 0) {
        showNotification('暂无数据可导出', 'warning');
        return;
    }
    
    const csvContent = generateEmployeeCSV(currentData.employees);
    downloadCSV(csvContent, '员工数据.csv');
    showNotification('员工数据导出成功', 'success');
}

// 导出部门数据
function exportDepartments() {
    if (!currentData.departments || currentData.departments.length === 0) {
        showNotification('暂无数据可导出', 'warning');
        return;
    }
    
    const csvContent = generateDepartmentCSV(currentData.departments);
    downloadCSV(csvContent, '部门数据.csv');
    showNotification('部门数据导出成功', 'success');
}

// 导出客户数据
function exportCustomers() {
    if (!currentData.customers || currentData.customers.length === 0) {
        showNotification('暂无数据可导出', 'warning');
        return;
    }
    
    const csvContent = generateCustomerCSV(currentData.customers);
    downloadCSV(csvContent, '客户数据.csv');
    showNotification('客户数据导出成功', 'success');
}

// 生成员工CSV内容
function generateEmployeeCSV(employees) {
    const headers = ['ID', '姓名', '年龄', '性别', '职位', '部门', '电话', '状态'];
    const rows = employees.map(emp => [
        emp.id,
        emp.name || '',
        emp.age || '',
        emp.gender === 'male' ? '男' : emp.gender === 'female' ? '女' : '',
        emp.position || '',
        getDepartmentName(emp.departmentId) || '',
        emp.phone || '',
        emp.status === 'active' ? '在职' : emp.status === 'inactive' ? '离职' : emp.status === 'on_leave' ? '休假' : ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}

// 生成部门CSV内容
function generateDepartmentCSV(departments) {
    const headers = ['ID', '部门名称', '描述', '员工数量', '创建时间'];
    const rows = departments.map(dept => [
        dept.id,
        dept.departmentName || '',
        dept.description || '',
        getEmployeeCountByDepartment(dept.id),
        formatDate(dept.createdTime)
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}

// 生成客户CSV内容
function generateCustomerCSV(customers) {
    const headers = ['ID', '客户名称', '联系人', '电话', '邮箱', '状态'];
    const rows = customers.map(cust => [
        cust.id,
        cust.customerName || '',
        cust.contactPerson || '',
        cust.phone || '',
        cust.email || '',
        cust.status === 'active' ? '合作中' : cust.status === 'inactive' ? '已终止' : cust.status === 'pending' ? '洽谈中' : ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}

// 下载CSV文件
function downloadCSV(content, filename) {
    const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 查看员工详情
async function viewEmployeeDetails(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/employees/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const employee = await response.json();
        
        showEmployeeDetailsModal(employee);
    } catch (error) {
        showNotification(`获取员工详情失败: ${error.message}`, 'error');
    }
}

// 查看部门详情
async function viewDepartmentDetails(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/departments/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const department = await response.json();
        
        showDepartmentDetailsModal(department);
    } catch (error) {
        showNotification(`获取部门详情失败: ${error.message}`, 'error');
    }
}

// 查看客户详情
async function viewCustomerDetails(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/customers/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const customer = await response.json();
        
        showCustomerDetailsModal(customer);
    } catch (error) {
        showNotification(`获取客户详情失败: ${error.message}`, 'error');
    }
}

// 显示员工详情模态框
function showEmployeeDetailsModal(employee) {
    const modalHtml = `
        <div id="employee-details-modal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">员工详情</h3>
                    <button class="modal-close" onclick="closeModal(document.getElementById('employee-details-modal'))">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">ID</label>
                            <p class="text-lg font-medium">${employee.id}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">姓名</label>
                            <p class="text-lg font-medium">${employee.name || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">年龄</label>
                            <p class="text-lg">${employee.age || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">性别</label>
                            <p class="text-lg">${employee.gender === 'male' ? '男' : employee.gender === 'female' ? '女' : '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">职位</label>
                            <p class="text-lg">${employee.position || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">部门</label>
                            <p class="text-lg">${getDepartmentName(employee.departmentId) || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">电话</label>
                            <p class="text-lg">${employee.phone || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">状态</label>
                            <p class="text-lg">
                                <span class="px-2 py-1 rounded-full text-xs ${
                                    employee.status === 'active' ? 'bg-green-100 text-green-800' :
                                    employee.status === 'inactive' ? 'bg-red-100 text-red-800' :
                                    employee.status === 'on_leave' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                }">
                                    ${employee.status === 'active' ? '在职' : employee.status === 'inactive' ? '离职' : employee.status === 'on_leave' ? '休假' : '-'}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeModal(document.getElementById('employee-details-modal'))">关闭</button>
                    <button class="btn btn-primary" onclick="editEmployee(${employee.id})">编辑</button>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('employee-details-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = document.getElementById('employee-details-modal');
    modal.classList.add('show');
}

// 显示部门详情模态框
function showDepartmentDetailsModal(department) {
    const modalHtml = `
        <div id="department-details-modal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">部门详情</h3>
                    <button class="modal-close" onclick="closeModal(document.getElementById('department-details-modal'))">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">ID</label>
                            <p class="text-lg font-medium">${department.id}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">部门名称</label>
                            <p class="text-lg font-medium">${department.departmentName || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">描述</label>
                            <p class="text-lg">${department.description || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">员工数量</label>
                            <p class="text-lg">${getEmployeeCountByDepartment(department.id)} 人</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">创建时间</label>
                            <p class="text-lg">${formatDate(department.createdTime)}</p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeModal(document.getElementById('department-details-modal'))">关闭</button>
                    <button class="btn btn-primary" onclick="editDepartment(${department.id})">编辑</button>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('department-details-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = document.getElementById('department-details-modal');
    modal.classList.add('show');
}

// 显示客户详情模态框
function showCustomerDetailsModal(customer) {
    const modalHtml = `
        <div id="customer-details-modal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">客户详情</h3>
                    <button class="modal-close" onclick="closeModal(document.getElementById('customer-details-modal'))">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">ID</label>
                            <p class="text-lg font-medium">${customer.id}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">客户名称</label>
                            <p class="text-lg font-medium">${customer.customerName || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">联系人</label>
                            <p class="text-lg">${customer.contactPerson || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">电话</label>
                            <p class="text-lg">${customer.phone || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">邮箱</label>
                            <p class="text-lg">${customer.email || '-'}</p>
                        </div>
                        <div class="form-group">
                            <label class="form-label">状态</label>
                            <p class="text-lg">
                                <span class="px-2 py-1 rounded-full text-xs ${
                                    customer.status === 'active' ? 'bg-green-100 text-green-800' :
                                    customer.status === 'inactive' ? 'bg-red-100 text-red-800' :
                                    customer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                }">
                                    ${customer.status === 'active' ? '合作中' : customer.status === 'inactive' ? '已终止' : customer.status === 'pending' ? '洽谈中' : '-'}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeModal(document.getElementById('customer-details-modal'))">关闭</button>
                    <button class="btn btn-primary" onclick="editCustomer(${customer.id})">编辑</button>
                </div>
            </div>
        </div>
    `;
    
    // 移除已存在的模态框
    const existingModal = document.getElementById('customer-details-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 添加新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // 显示模态框
    const modal = document.getElementById('customer-details-modal');
    modal.classList.add('show');
}

// 筛选功能 - 从数据库查询筛选后的数据
async function filterEmployees() {
    console.log('开始筛选员工数据...');
    
    const nameFilter = document.getElementById('employee-name-filter').value;
    const departmentFilter = document.getElementById('employee-department-filter').value;
    const statusFilter = document.getElementById('employee-status-filter').value;
    const genderFilter = document.getElementById('employee-gender-filter').value;
    
    console.log('筛选条件:', {
        name: nameFilter,
        department: departmentFilter,
        status: statusFilter,
        gender: genderFilter
    });
    
    try {
        // 构建查询参数
        const params = new URLSearchParams();
        params.append('page', '0'); // 重置到第一页
        params.append('size', '1000'); // 获取更多数据，确保筛选结果完整
        
        if (nameFilter && nameFilter.trim()) {
            params.append('name', nameFilter.trim());
            console.log('添加姓名筛选:', nameFilter.trim());
        }
        if (departmentFilter && departmentFilter.trim()) {
            params.append('departmentId', departmentFilter);
            console.log('添加部门筛选:', departmentFilter);
        }
        if (statusFilter && statusFilter.trim()) {
            params.append('status', statusFilter);
            console.log('添加状态筛选:', statusFilter);
        }
        if (genderFilter && genderFilter.trim()) {
            params.append('gender', genderFilter);
            console.log('添加性别筛选:', genderFilter);
        }
        
        const url = `${API_BASE_URL}/employees?${params.toString()}`;
        console.log('筛选请求URL:', url);
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`筛选查询失败: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('筛选响应数据:', data);
        
        // 更新当前数据
        currentData.employees = data.content || data;
        console.log('筛选后的员工数量:', currentData.employees.length);
        
        // 渲染筛选结果
        renderEmployees(currentData.employees);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('employees', data.totalElements, totalPages, 1);
            currentPage.employees = 1; // 重置到第一页
            console.log('更新分页信息:', { totalElements: data.totalElements, totalPages });
        }
        
        // 显示筛选结果通知
        const filterCount = currentData.employees.length;
        const totalCount = data.totalElements || filterCount;
        showNotification(`筛选完成，找到 ${filterCount} 条记录（共 ${totalCount} 条）`, 'success');
        
        // 更新统计信息
        updateEmployeeStats(currentData.employees);
        
    } catch (error) {
        console.error('筛选查询失败:', error);
        showNotification(`筛选查询失败: ${error.message}`, 'error');
        
        // 如果筛选失败，回退到加载所有数据
        console.log('筛选失败，回退到加载所有数据...');
        await loadEmployees();
    }
}

// 筛选部门 - 从数据库查询筛选后的数据
async function filterDepartments() {
    console.log('开始筛选部门数据...');
    
    const nameFilter = document.getElementById('department-name-filter').value;
    
    console.log('部门筛选条件:', { name: nameFilter });
    
    try {
        // 构建查询参数
        const params = new URLSearchParams();
        params.append('page', '0'); // 重置到第一页
        params.append('size', '1000'); // 获取更多数据
        
        if (nameFilter && nameFilter.trim()) {
            params.append('departmentName', nameFilter.trim());
            console.log('添加部门名称筛选:', nameFilter.trim());
        }
        
        const url = `${API_BASE_URL}/departments?${params.toString()}`;
        console.log('部门筛选请求URL:', url);
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`部门筛选查询失败: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('部门筛选响应数据:', data);
        
        // 更新当前数据
        currentData.departments = data.content || data;
        console.log('筛选后的部门数量:', currentData.departments.length);
        
        // 渲染筛选结果
        renderDepartments(currentData.departments);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('departments', data.totalElements, totalPages, 1);
            currentPage.departments = 1; // 重置到第一页
        }
        
        // 显示筛选结果通知
        const filterCount = currentData.departments.length;
        const totalCount = data.totalElements || filterCount;
        showNotification(`部门筛选完成，找到 ${filterCount} 条记录（共 ${totalCount} 条）`, 'success');
        
        // 更新统计信息
        updateDepartmentStats(currentData.departments);
        
    } catch (error) {
        console.error('部门筛选查询失败:', error);
        showNotification(`部门筛选查询失败: ${error.message}`, 'error');
        
        // 如果筛选失败，回退到加载所有数据
        console.log('部门筛选失败，回退到加载所有数据...');
        await loadDepartments();
    }
}

// 筛选客户 - 从数据库查询筛选后的数据
async function filterCustomers() {
    console.log('开始筛选客户数据...');
    
    const nameFilter = document.getElementById('customer-name-filter').value;
    const contactFilter = document.getElementById('customer-contact-filter').value;
    const statusFilter = document.getElementById('customer-status-filter').value;
    const phoneFilter = document.getElementById('customer-phone-filter').value;
    
    console.log('客户筛选条件:', {
        name: nameFilter,
        contact: contactFilter,
        status: statusFilter,
        phone: phoneFilter
    });
    
    try {
        // 构建查询参数
        const params = new URLSearchParams();
        params.append('page', '0'); // 重置到第一页
        params.append('size', '1000'); // 获取更多数据
        
        if (nameFilter && nameFilter.trim()) {
            params.append('customerName', nameFilter.trim());
            console.log('添加客户名称筛选:', nameFilter.trim());
        }
        if (contactFilter && contactFilter.trim()) {
            params.append('contactPerson', contactFilter.trim());
            console.log('添加联系人筛选:', contactFilter.trim());
        }
        if (statusFilter && statusFilter.trim()) {
            params.append('status', statusFilter);
            console.log('添加状态筛选:', statusFilter);
        }
        if (phoneFilter && phoneFilter.trim()) {
            params.append('phone', phoneFilter.trim());
            console.log('添加电话筛选:', phoneFilter.trim());
        }
        
        const url = `${API_BASE_URL}/customers?${params.toString()}`;
        console.log('客户筛选请求URL:', url);
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`客户筛选查询失败: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('客户筛选响应数据:', data);
        
        // 更新当前数据
        currentData.customers = data.content || data;
        console.log('筛选后的客户数量:', currentData.customers.length);
        
        // 渲染筛选结果
        renderCustomers(currentData.customers);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('customers', data.totalElements, totalPages, 1);
            currentPage.customers = 1; // 重置到第一页
        }
        
        // 显示筛选结果通知
        const filterCount = currentData.customers.length;
        const totalCount = data.totalElements || filterCount;
        showNotification(`客户筛选完成，找到 ${filterCount} 条记录（共 ${totalCount} 条）`, 'success');
        
        // 更新统计信息
        updateCustomerStats(currentData.customers);
        
    } catch (error) {
        console.error('客户筛选查询失败:', error);
        showNotification(`客户筛选查询失败: ${error.message}`, 'error');
        
        // 如果筛选失败，回退到加载所有数据
        console.log('客户筛选失败，回退到加载所有数据...');
        await loadCustomers();
    }
}

// 重置筛选器函数
async function resetEmployeeFilters() {
    document.getElementById('employee-name-filter').value = '';
    document.getElementById('employee-department-filter').value = '';
    document.getElementById('employee-status-filter').value = '';
    document.getElementById('employee-gender-filter').value = '';
    await filterEmployees();
    showNotification('员工筛选已重置', 'info');
}

async function resetDepartmentFilters() {
    document.getElementById('department-name-filter').value = '';
    await filterDepartments();
    showNotification('部门筛选已重置', 'info');
}

async function resetCustomerFilters() {
    document.getElementById('customer-name-filter').value = '';
    document.getElementById('customer-contact-filter').value = '';
    document.getElementById('customer-status-filter').value = '';
    document.getElementById('customer-phone-filter').value = '';
    await filterCustomers();
    showNotification('客户筛选已重置', 'info');
}

// 初始化筛选器选项
function initializeFilters() {
    // 初始化部门筛选器选项 - 显示所有部门
    if (currentData.departments && currentData.departments.length > 0) {
        const departmentFilter = document.getElementById('employee-department-filter');
        if (departmentFilter) {
            // 清空现有选项
            departmentFilter.innerHTML = '<option value="">全部部门</option>';
            
            // 添加所有部门选项
            currentData.departments.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept.id; // 使用部门ID作为值
                option.textContent = dept.departmentName; // 显示部门名称
                departmentFilter.appendChild(option);
            });
        }
    }
}

// 分页相关函数
function changePage(type, action) {
    let newPage = currentPage[type];
    
    switch (action) {
        case 'first':
            newPage = 1;
            break;
        case 'prev':
            newPage = Math.max(1, currentPage[type] - 1);
            break;
        case 'next':
            newPage = currentPage[type] + 1;
            break;
        case 'last':
            // 这里需要从后端获取总页数，暂时设为100
            newPage = 100;
            break;
    }
    
    if (newPage !== currentPage[type]) {
        currentPage[type] = newPage;
        loadDataByType(type);
    }
}

function goToPage(type) {
    const pageInput = document.getElementById(`${type}-page-input`);
    const page = parseInt(pageInput.value);
    
    if (page && page > 0) {
        currentPage[type] = page;
        loadDataByType(type);
    } else {
        showNotification('请输入有效的页码', 'error');
    }
}

function loadDataByType(type) {
    switch (type) {
        case 'employees':
            loadEmployees();
            break;
        case 'departments':
            loadDepartments();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'orders':
            loadOrders();
            break;
    }
}

function updatePagination(type, totalElements, totalPages, currentPageNum) {
    const start = totalElements > 0 ? (currentPageNum - 1) * pageSize + 1 : 0;
    const end = Math.min(currentPageNum * pageSize, totalElements);
    
    // 更新分页信息
    document.getElementById(`${type}-start`).textContent = start;
    document.getElementById(`${type}-end`).textContent = end;
    document.getElementById(`${type}-total`).textContent = totalElements;
    document.getElementById(`${type}-total-pages`).textContent = totalPages;
    document.getElementById(`${type}-page-input`).value = currentPageNum;
    
    // 更新按钮状态
    const firstBtn = document.getElementById(`${type}-first-btn`);
    const prevBtn = document.getElementById(`${type}-prev-btn`);
    const nextBtn = document.getElementById(`${type}-next-btn`);
    const lastBtn = document.getElementById(`${type}-last-btn`);
    
    if (firstBtn && prevBtn && nextBtn && lastBtn) {
        firstBtn.disabled = currentPageNum === 1;
        prevBtn.disabled = currentPageNum === 1;
        nextBtn.disabled = currentPageNum === totalPages || totalPages === 0;
        lastBtn.disabled = currentPageNum === totalPages || totalPages === 0;
        
        // 更新按钮样式
        [firstBtn, prevBtn, nextBtn, lastBtn].forEach(btn => {
            if (btn.disabled) {
                btn.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        });
    }
}

// ==================== 订单管理相关函数 ====================

// 加载订单数据
async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/orders?page=${currentPage.orders - 1}&size=${pageSize}`);
        if (!response.ok) throw new Error('加载订单数据失败');
        
        const data = await response.json();
        currentData.orders = data.content || data;
        renderOrders(currentData.orders);
        
        // 更新分页信息
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('orders', data.totalElements, totalPages, currentPage.orders);
        } else {
            updatePagination('orders', currentData.orders.length, 1, 1);
        }
        
        // 加载完整的统计数据
        loadOrderStats();
    } catch (error) {
        console.error('加载订单数据失败:', error);
        showNotification('加载订单数据失败', 'error');
    }
}

// 加载订单统计数据
async function loadOrderStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/orders?size=10000`);
        if (!response.ok) throw new Error('加载订单统计数据失败');
        
        const data = await response.json();
        const allOrders = data.content || data;
        updateOrderStats(allOrders);
    } catch (error) {
        console.error('加载订单统计数据失败:', error);
        updateOrderStats(currentData.orders);
    }
}

// 渲染订单数据
function renderOrders(orders) {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    <div class="empty-state">
                        <div class="empty-state-icon">
                            <i class="fa fa-shopping-cart"></i>
                        </div>
                        <div class="empty-state-title">暂无订单数据</div>
                        <div class="empty-state-description">请点击"新增订单"添加数据</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr class="table-row-hover">
            <td class="id-column">${order.id}</td>
            <td class="name-column">${order.orderNumber || '-'}</td>
            <td>${order.orderName || '-'}</td>
            <td>${order.customerName || '-'}</td>
            <td>¥${order.amount ? parseFloat(order.amount).toFixed(2) : '0.00'}</td>
            <td>${formatDate(order.orderDate) || '-'}</td>
            <td>${formatDate(order.deliveryDate) || '-'}</td>
            <td>
                <span class="status-badge ${
                    order.status === 'completed' ? 'status-active' :
                    order.status === 'processing' ? 'status-on-leave' :
                    order.status === 'cancelled' ? 'status-inactive' : 'status-pending'
                }">
                    ${order.status === 'pending' ? '待处理' : 
                      order.status === 'processing' ? '处理中' : 
                      order.status === 'completed' ? '已完成' : 
                      order.status === 'cancelled' ? '已取消' : '-'}
                </span>
            </td>
            <td>
                <span class="status-badge ${
                    order.paymentStatus === 'paid' ? 'status-active' :
                    order.paymentStatus === 'partial' ? 'status-on-leave' : 'status-inactive'
                }">
                    ${order.paymentStatus === 'paid' ? '已支付' : 
                      order.paymentStatus === 'partial' ? '部分支付' : 
                      order.paymentStatus === 'unpaid' ? '未支付' : '-'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn action-btn-edit" onclick="editOrder(${order.id})" title="编辑">
                        编辑
                    </button>
                    <button class="action-btn action-btn-delete" onclick="deleteOrder(${order.id})" title="删除">
                        删除
                    </button>
                    <button class="action-btn action-btn-view" onclick="viewOrderDetails(${order.id})" title="详情">
                        详情
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateOrderStats(currentData.orders);
}

// 更新订单统计信息
function updateOrderStats(orders) {
    const statsContainer = document.getElementById('order-stats');
    if (!statsContainer) return;
    
    if (!orders || orders.length === 0) {
        statsContainer.innerHTML = '';
        return;
    }
    
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const processingOrders = orders.filter(o => o.status === 'processing').length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const totalAmount = orders.reduce((sum, o) => sum + (parseFloat(o.amount) || 0), 0);
    const paidAmount = orders.filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + (parseFloat(o.amount) || 0), 0);
    
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon" style="background: #165DFF;">
                    <i class="fa fa-shopping-cart"></i>
                </div>
                <div class="stat-content">
                    <div class="stat-value">${totalOrders}</div>
                    <div class="stat-label">总订单数</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #FF7D00;">
                    <i class="fa fa-clock-o"></i>
                </div>
                <div class="stat-content">
                    <div class="stat-value">${pendingOrders}</div>
                    <div class="stat-label">待处理</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #00B42A;">
                    <i class="fa fa-check-circle"></i>
                </div>
                <div class="stat-content">
                    <div class="stat-value">${completedOrders}</div>
                    <div class="stat-label">已完成</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #722ED1;">
                    <i class="fa fa-money"></i>
                </div>
                <div class="stat-content">
                    <div class="stat-value">¥${totalAmount.toFixed(2)}</div>
                    <div class="stat-label">总金额</div>
                </div>
            </div>
        </div>
    `;
}

// 显示订单模态框
function showOrderModal(order = null) {
    const modal = document.getElementById('order-modal');
    const title = document.getElementById('order-modal-title');
    const form = document.getElementById('order-form');
    
    if (order) {
        title.textContent = '编辑订单';
        form.dataset.editMode = 'true';
        form.dataset.orderId = order.id;
        
        // 填充表单数据
        Object.keys(order).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                if (key === 'orderDate' || key === 'deliveryDate') {
                    // 处理日期格式
                    if (order[key]) {
                        const date = new Date(order[key]);
                        input.value = date.toISOString().split('T')[0];
                    }
                } else {
                    input.value = order[key] || '';
                }
            }
        });
    } else {
        title.textContent = '新增订单';
        form.dataset.editMode = 'false';
        form.dataset.orderId = '';
        form.reset();
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        const orderDateInput = form.querySelector('[name="orderDate"]');
        if (orderDateInput) orderDateInput.value = today;
    }
    
    modal.classList.add('show');
}

// 提交订单表单
async function submitOrderForm(form) {
    const formData = new FormData(form);
    const isEdit = form.dataset.editMode === 'true';
    const orderId = form.dataset.orderId;
    
    const data = {
        orderNumber: formData.get('orderNumber') || null,
        customerId: parseInt(formData.get('customerId')),
        customerName: formData.get('customerName') || null,
        orderName: formData.get('orderName'),
        description: formData.get('description') || null,
        amount: parseFloat(formData.get('amount')),
        orderDate: formData.get('orderDate') || null,
        deliveryDate: formData.get('deliveryDate') || null,
        status: formData.get('status') || 'pending',
        paymentStatus: formData.get('paymentStatus') || 'unpaid',
        paymentMethod: formData.get('paymentMethod') || null,
        remarks: formData.get('remarks') || null
    };
    
    try {
        let response;
        let url;
        
        if (isEdit && orderId) {
            url = `${API_BASE_URL}/orders/${orderId}`;
            response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } else {
            url = `${API_BASE_URL}/orders`;
            response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }
        
        if (!response.ok) {
            const errorMessage = isEdit ? '更新订单失败' : '添加订单失败';
            throw new Error(errorMessage);
        }
        
        const successMessage = isEdit ? '订单更新成功' : '订单添加成功';
        showNotification(successMessage, 'success');
        closeModal(document.getElementById('order-modal'));
        loadOrders();
        
        form.dataset.editMode = 'false';
        form.dataset.orderId = '';
        form.reset();
    } catch (error) {
        console.error('订单操作失败:', error);
        const errorMessage = isEdit ? '更新订单失败' : '添加订单失败';
        showNotification(errorMessage, 'error');
    }
}

// 编辑订单
function editOrder(id) {
    const order = currentData.orders.find(o => o.id === id);
    if (order) {
        showOrderModal(order);
    }
}

// 删除订单
async function deleteOrder(id) {
    if (!confirm('确定要删除这个订单吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('删除失败');
        
        showNotification('订单删除成功', 'success');
        loadOrders();
    } catch (error) {
        console.error('删除订单失败:', error);
        showNotification('删除失败', 'error');
    }
}

// 查看订单详情
async function viewOrderDetails(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/${id}`);
        if (!response.ok) throw new Error('获取订单详情失败');
        
        const order = await response.json();
        showOrderDetailsModal(order);
    } catch (error) {
        console.error('获取订单详情失败:', error);
        showNotification('获取订单详情失败', 'error');
    }
}

// 显示订单详情模态框
function showOrderDetailsModal(order) {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3 class="modal-title">订单详情</h3>
                <button class="modal-close" onclick="closeModal(this.closest('.modal'))">&times;</button>
            </div>
            <div class="modal-body" style="padding: 20px;">
                <div class="detail-row">
                    <div class="detail-label">订单编号：</div>
                    <div class="detail-value">${order.orderNumber || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">订单名称：</div>
                    <div class="detail-value">${order.orderName || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">客户ID：</div>
                    <div class="detail-value">${order.customerId || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">客户名称：</div>
                    <div class="detail-value">${order.customerName || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">订单金额：</div>
                    <div class="detail-value">¥${order.amount ? parseFloat(order.amount).toFixed(2) : '0.00'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">订单日期：</div>
                    <div class="detail-value">${formatDate(order.orderDate) || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">交付日期：</div>
                    <div class="detail-value">${formatDate(order.deliveryDate) || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">订单状态：</div>
                    <div class="detail-value">${
                        order.status === 'pending' ? '待处理' : 
                        order.status === 'processing' ? '处理中' : 
                        order.status === 'completed' ? '已完成' : 
                        order.status === 'cancelled' ? '已取消' : '-'
                    }</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">支付状态：</div>
                    <div class="detail-value">${
                        order.paymentStatus === 'paid' ? '已支付' : 
                        order.paymentStatus === 'partial' ? '部分支付' : 
                        order.paymentStatus === 'unpaid' ? '未支付' : '-'
                    }</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">支付方式：</div>
                    <div class="detail-value">${order.paymentMethod || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">订单描述：</div>
                    <div class="detail-value">${order.description || '-'}</div>
                </div>
                <div class="detail-row">
                    <div class="detail-label">备注：</div>
                    <div class="detail-value">${order.remarks || '-'}</div>
                </div>
            </div>
            <div class="modal-footer" style="padding: 20px; text-align: right;">
                <button class="btn btn-outline" onclick="closeModal(this.closest('.modal'))">关闭</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// 搜索订单
async function searchOrders(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/search?orderNumber=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('搜索失败');
        
        const data = await response.json();
        currentData.orders = data;
        renderOrders(currentData.orders);
    } catch (error) {
        console.error('搜索订单失败:', error);
        showNotification('搜索失败', 'error');
    }
}

// 筛选订单
async function filterOrders() {
    const orderNumber = document.getElementById('order-number-filter')?.value.trim() || null;
    const orderName = document.getElementById('order-name-filter')?.value.trim() || null;
    const customerName = document.getElementById('order-customer-filter')?.value.trim() || null;
    const status = document.getElementById('order-status-filter')?.value || null;
    const paymentStatus = document.getElementById('order-payment-status-filter')?.value || null;
    
    try {
        const params = new URLSearchParams();
        params.append('page', (currentPage.orders - 1).toString());
        params.append('size', pageSize.toString());
        if (orderNumber) params.append('orderNumber', orderNumber);
        if (orderName) params.append('orderName', orderName);
        if (customerName) params.append('customerName', customerName);
        if (status) params.append('status', status);
        if (paymentStatus) params.append('paymentStatus', paymentStatus);
        
        const response = await fetch(`${API_BASE_URL}/orders?${params.toString()}`);
        if (!response.ok) throw new Error('订单筛选查询失败');
        
        const data = await response.json();
        currentData.orders = data.content || data;
        renderOrders(currentData.orders);
        
        if (data.totalElements !== undefined) {
            const totalPages = Math.ceil(data.totalElements / pageSize);
            updatePagination('orders', data.totalElements, totalPages, currentPage.orders);
        }
        
        const filterCount = currentData.orders.length;
        const totalCount = data.totalElements || filterCount;
        showNotification(`订单筛选完成，找到 ${filterCount} 条记录（共 ${totalCount} 条）`, 'success');
        
        updateOrderStats(currentData.orders);
    } catch (error) {
        console.error('订单筛选查询失败:', error);
        showNotification(`订单筛选查询失败: ${error.message}`, 'error');
        await loadOrders();
    }
}

// 重置订单筛选器
async function resetOrderFilters() {
    document.getElementById('order-number-filter').value = '';
    document.getElementById('order-name-filter').value = '';
    document.getElementById('order-customer-filter').value = '';
    document.getElementById('order-status-filter').value = '';
    document.getElementById('order-payment-status-filter').value = '';
    await filterOrders();
    showNotification('订单筛选已重置', 'info');
}

// 导出订单数据
function exportOrders() {
    if (!currentData.orders || currentData.orders.length === 0) {
        showNotification('没有可导出的订单数据', 'warning');
        return;
    }
    
    const csv = generateOrderCSV(currentData.orders);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `订单数据_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('订单数据导出成功', 'success');
}

// 生成订单CSV
function generateOrderCSV(orders) {
    const headers = ['ID', '订单编号', '订单名称', '客户ID', '客户名称', '订单金额', '订单日期', '交付日期', '订单状态', '支付状态', '支付方式'];
    const rows = orders.map(order => [
        order.id || '',
        order.orderNumber || '',
        order.orderName || '',
        order.customerId || '',
        order.customerName || '',
        order.amount || '0',
        formatDate(order.orderDate) || '',
        formatDate(order.deliveryDate) || '',
        order.status === 'pending' ? '待处理' : order.status === 'processing' ? '处理中' : order.status === 'completed' ? '已完成' : order.status === 'cancelled' ? '已取消' : '',
        order.paymentStatus === 'paid' ? '已支付' : order.paymentStatus === 'partial' ? '部分支付' : order.paymentStatus === 'unpaid' ? '未支付' : '',
        order.paymentMethod || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}

// 订单管理模态框相关函数
function showOrderEditModal() {
    const id = prompt('请输入要编辑的订单ID：');
    if (id) {
        const orderId = parseInt(id);
        const order = currentData.orders.find(o => o.id === orderId);
        if (order) {
            showOrderModal(order);
        } else {
            showNotification('未找到该订单', 'error');
        }
    }
}

function showOrderDeleteModal() {
    const id = prompt('请输入要删除的订单ID：');
    if (id) {
        deleteOrder(parseInt(id));
    }
}

function showOrderQueryModal() {
    const id = prompt('请输入要查询的订单ID：');
    if (id) {
        viewOrderDetails(parseInt(id));
    }
}
