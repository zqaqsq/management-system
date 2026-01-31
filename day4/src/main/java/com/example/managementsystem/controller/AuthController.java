package com.example.managementsystem.controller;

import com.example.managementsystem.entity.User;
import com.example.managementsystem.service.UserService;
import com.example.managementsystem.service.CaptchaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 认证控制器，处理登录、注册等认证相关请求
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;  // 注入用户服务
    
    @Autowired
    private CaptchaService captchaService;  // 注入验证码服务

    /**
     * 用户登录
     * @param loginRequest 登录请求参数
     * @return ResponseEntity<Map<String, Object>> 登录响应
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");
        String captcha = loginRequest.get("captcha");
        
        Map<String, Object> response = new HashMap<>();
        
        // 参数验证
        if (username == null || username.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "用户名不能为空");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password == null || password.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "密码不能为空");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (captcha == null || captcha.trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "验证码不能为空");
            return ResponseEntity.badRequest().body(response);
        }
        
        try {
            // 调用服务层进行登录验证
            User user = userService.login(username.trim(), password);
            
            if (user != null) {
                // 登录成功
                response.put("success", true);
                response.put("message", "登录成功");
                response.put("user", user);
                
                // 记录登录日志
                System.out.println("用户登录成功: " + username + " (角色: " + user.getRole() + ")");
                
                return ResponseEntity.ok(response);
            } else {
                // 登录失败
                response.put("success", false);
                response.put("message", "用户名或密码错误");
                
                // 记录登录失败日志
                System.out.println("用户登录失败: " + username + " - 用户名或密码错误");
                
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            // 系统错误
            System.err.println("登录过程中发生错误: " + e.getMessage());
            e.printStackTrace();
            
            response.put("success", false);
            response.put("message", "系统错误，请稍后重试");
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 用户注册
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            User existingUser = userService.findByUsername(user.getUsername());
            if (existingUser != null) {
                response.put("success", false);
                response.put("message", "用户名已存在");
                return ResponseEntity.ok(response);
            }
            
            User newUser = userService.createUser(user);
            response.put("success", true);
            response.put("message", "注册成功");
            response.put("user", newUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "注册失败: " + e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * 检查用户是否存在
     */
    @GetMapping("/check-username/{username}")
    public ResponseEntity<Map<String, Object>> checkUsername(@PathVariable String username) {
        Map<String, Object> response = new HashMap<>();
        
        User user = userService.findByUsername(username);
        response.put("exists", user != null);
        
        return ResponseEntity.ok(response);
    }

    /**
     * 测试用户表连接
     */
    @GetMapping("/test-connection")
    public ResponseEntity<Map<String, Object>> testConnection() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // 尝试查找一个用户
            User user = userService.findByUsername("admin");
            if (user != null) {
                response.put("success", true);
                response.put("message", "用户表连接正常");
                response.put("userCount", 1);
            } else {
                response.put("success", false);
                response.put("message", "用户表连接正常，但未找到admin用户");
                response.put("userCount", 0);
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "用户表连接失败: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            return ResponseEntity.status(500).body(response);
        }
    }

    /**
     * 生成验证码
     */
    @GetMapping("/captcha")
    public ResponseEntity<Map<String, Object>> generateCaptcha() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String captcha = captchaService.generateCaptcha();
            response.put("success", true);
            response.put("captcha", captcha);
            response.put("message", "验证码生成成功");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "验证码生成失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
    
    /**
     * 测试基本连接
     */
    @GetMapping("/test-basic")
    public ResponseEntity<Map<String, Object>> testBasic() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            response.put("success", true);
            response.put("message", "基本连接正常");
            response.put("timestamp", System.currentTimeMillis());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "基本连接失败: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}
