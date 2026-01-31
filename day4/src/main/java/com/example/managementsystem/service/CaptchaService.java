package com.example.managementsystem.service;

public interface CaptchaService {
    
    /**
     * 生成验证码
     */
    String generateCaptcha();
    
    /**
     * 验证验证码
     */
    boolean validateCaptcha(String inputCaptcha, String sessionCaptcha);
    
    /**
     * 生成图片验证码（可选）
     */
    byte[] generateImageCaptcha(String captcha);
}
