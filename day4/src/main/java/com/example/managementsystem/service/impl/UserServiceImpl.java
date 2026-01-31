package com.example.managementsystem.service.impl;

import com.example.managementsystem.entity.User;
import com.example.managementsystem.repository.UserRepository;
import com.example.managementsystem.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * 用户服务实现类
 */
@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;  // 注入用户数据访问接口

    /**
     * 用户登录验证
     * @param username 用户名
     * @param password 密码
     * @return User 登录成功返回用户信息，失败返回null
     */
    @Override
    public User login(String username, String password) {
        // 先根据用户名查找用户
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // 验证密码（这里使用明文密码比较，生产环境应该使用加密）
            if (password != null && password.equals(user.getPassword())) {
                // 登录成功，返回用户信息（不包含密码）
                User loginUser = new User();
                loginUser.setId(user.getId());
                loginUser.setUsername(user.getUsername());
                loginUser.setFullName(user.getFullName());
                loginUser.setEmail(user.getEmail());
                loginUser.setRole(user.getRole());
                loginUser.setStatus(user.getStatus());
                // 不设置时间字段，让JPA自动处理
                return loginUser;
            }
        }
        return null;
    }

    /**
     * 根据用户名查找用户
     * @param username 用户名
     * @return User 用户信息，不存在返回null
     */
    @Override
    public User findByUsername(String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        return userOpt.orElse(null);
    }

    /**
     * 创建新用户
     * @param user 用户信息
     * @return User 保存后的用户信息
     */
    @Override
    public User createUser(User user) {
        return userRepository.save(user);
    }

    /**
     * 更新用户信息
     * @param user 用户信息
     * @return User 更新后的用户信息
     */
    @Override
    public User updateUser(User user) {
        return userRepository.save(user);
    }

    /**
     * 删除用户
     * @param id 用户ID
     */
    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}
