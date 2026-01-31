package com.example.managementsystem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 应用程序入口类
 * SpringBootApplication注解包含了@ComponentScan, @EnableAutoConfiguration和@Configuration
 */
@SpringBootApplication
public class ManagementSystemApplication {
    /**
     * 主方法，程序入口
     * @param args 命令行参数
     */
    public static void main(String[] args) {
        SpringApplication.run(ManagementSystemApplication.class, args);
    }
}