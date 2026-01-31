package com.example.managementsystem.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Autowired
    private LoginInterceptor loginInterceptor;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 映射webapp目录下的静态资源
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/webapp/");
        
        // 映射CSS和JS文件
        registry.addResourceHandler("/css/**")
                .addResourceLocations("classpath:/webapp/css/");
        registry.addResourceHandler("/js/**")
                .addResourceLocations("classpath:/webapp/js/");
        
        // 添加调试信息
        System.out.println("WebConfig: 资源处理器已配置");
        System.out.println("WebConfig: webapp目录映射到 /**");
    }
    
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // 根路径默认访问index.html
        registry.addViewController("/").setViewName("forward:/index.html");
        
        // 添加调试信息
        System.out.println("WebConfig: 根路径已映射到 index.html");
    }
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // 注册登录拦截器，只拦截需要登录检查的页面
        registry.addInterceptor(loginInterceptor)
                .addPathPatterns("/index.html", "/")  // 只拦截主页
                .excludePathPatterns(
                    "/api/**",           // 排除所有API
                    "/css/**",           // 排除CSS文件
                    "/js/**",            // 排除JS文件
                    "/login.html",       // 排除登录页面
                    "/test-login-debug.html", // 排除调试页面
                    "/favicon.ico"       // 排除图标文件
                );
        
        System.out.println("WebConfig: 登录拦截器已注册，只拦截主页");
    }
}
