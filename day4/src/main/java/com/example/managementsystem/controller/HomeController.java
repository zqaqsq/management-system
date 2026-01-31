package com.example.managementsystem.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * 首页控制器
 */
@Controller
public class HomeController {

    /**
     * 根路径重定向到首页
     */
    @GetMapping("/")
    public String home() {
        return "redirect:/index.html";
    }

    /**
     * 首页
     */
    @GetMapping("/index")
    public String index() {
        return "redirect:/index.html";
    }
}
