package com.example.managementsystem.config;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@Component
public class LoginInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 获取请求的URI
        String requestURI = request.getRequestURI();
        
        // 如果是登录相关的页面、API或静态资源，直接放行
        if (requestURI.startsWith("/api/auth/") || 
            requestURI.startsWith("/css/") || 
            requestURI.startsWith("/js/") ||
            requestURI.equals("/login.html") ||
            requestURI.equals("/test-login-debug.html") ||
            requestURI.equals("/favicon.ico")) {
            return true;
        }
        
        // 如果是API请求，直接放行（让前端处理登录状态）
        if (requestURI.startsWith("/api/")) {
            return true;
        }
        
        // 对于HTML页面请求，检查是否有用户信息
        if (requestURI.endsWith(".html") || requestURI.equals("/") || requestURI.equals("/index.html")) {
            // 这里不拦截，让前端JavaScript处理登录检查
            return true;
        }
        
        // 其他请求直接放行
        return true;
    }
}
