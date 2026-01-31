package com.example.managementsystem.service;

import com.example.managementsystem.entity.User;

/**
 * 用户服务接口
 * 定义用户相关的业务逻辑操作
 */
public interface UserService {
    
    /**
     * 用户登录验证
     * 验证用户名和密码是否匹配
     * @param username 用户名
     * @param password 密码
     * @return User 登录成功返回不含敏感信息的用户对象，失败返回null
     */
    User login(String username, String password);

    
    /**
     * 根据用户名查找用户
     * @param username 用户名
     * @return User 用户对象，如果不存在则返回null
     */
    User findByUsername(String username);
    
    /**
     * 创建新用户
     * @param user 用户对象，包含新用户的基本信息
     * @return User 保存后的用户对象，包含自动生成的ID等信息
     */
    User createUser(User user);
    
    /**
     * 更新用户信息
     * @param user 包含更新信息的用户对象
     * @return User 更新后的用户对象
     */
    User updateUser(User user);
    
    /**
     * 删除用户
     * @param id 用户ID
     */
    void deleteUser(Long id);
}
