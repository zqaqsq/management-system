package com.example.managementsystem.controller;

import com.example.managementsystem.entity.User;
import com.example.managementsystem.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @Autowired
    private UserRepository userRepository;

    /**
     * 测试数据库连接
     */
    @GetMapping("/db")
    public Map<String, Object> testDatabase() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<User> users = userRepository.findAll();
            response.put("success", true);
            response.put("message", "数据库连接成功");
            response.put("userCount", users.size());
            response.put("users", users);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "数据库连接失败: " + e.getMessage());
            e.printStackTrace();
        }
        return response;
    }

    /**
     * 测试用户查询
     */
    @GetMapping("/users/{username}")
    public Map<String, Object> testUserQuery(@PathVariable String username) {
        Map<String, Object> response = new HashMap<>();
        try {
            User user = userRepository.findByUsername(username).orElse(null);
            if (user != null) {
                response.put("success", true);
                response.put("message", "用户查询成功");
                response.put("user", user);
            } else {
                response.put("success", false);
                response.put("message", "用户不存在: " + username);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "用户查询失败: " + e.getMessage());
            e.printStackTrace();
        }
        return response;
    }

    /**
     * 测试密码验证
     */
    @PostMapping("/login-test")
    public Map<String, Object> testLogin(@RequestBody Map<String, String> loginRequest) {
        Map<String, Object> response = new HashMap<>();
        try {
            String username = loginRequest.get("username");
            String password = loginRequest.get("password");
            
            // 先查找用户
            User user = userRepository.findByUsername(username).orElse(null);
            if (user == null) {
                response.put("success", false);
                response.put("message", "用户不存在: " + username);
                return response;
            }
            
            // 检查密码
            if (password.equals(user.getPassword())) {
                response.put("success", true);
                response.put("message", "密码验证成功");
                response.put("user", user);
            } else {
                response.put("success", false);
                response.put("message", "密码验证失败");
                response.put("expectedPassword", user.getPassword());
                response.put("providedPassword", password);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "登录测试失败: " + e.getMessage());
            e.printStackTrace();
        }
        return response;
    }
}

