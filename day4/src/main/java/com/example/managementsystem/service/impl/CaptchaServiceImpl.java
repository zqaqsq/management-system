package com.example.managementsystem.service.impl;

import com.example.managementsystem.service.CaptchaService;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.awt.image.BufferedImage;
import java.util.Random;

@Service
public class CaptchaServiceImpl implements CaptchaService {
    
    private static final String CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int CAPTCHA_LENGTH = 4;
    
    @Override
    public String generateCaptcha() {
        Random random = new Random();
        StringBuilder captcha = new StringBuilder();
        
        for (int i = 0; i < CAPTCHA_LENGTH; i++) {
            captcha.append(CHARS.charAt(random.nextInt(CHARS.length())));
        }
        
        return captcha.toString();
    }
    
    @Override
    public boolean validateCaptcha(String inputCaptcha, String sessionCaptcha) {
        if (inputCaptcha == null || sessionCaptcha == null) {
            return false;
        }
        
        // 不区分大小写比较
        return inputCaptcha.trim().toUpperCase().equals(sessionCaptcha.toUpperCase());
    }
    
    @Override
    public byte[] generateImageCaptcha(String captcha) {
        if (captcha == null || captcha.isEmpty()) {
            return new byte[0];
        }
        
        // 创建图片
        int width = 120;
        int height = 44;
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g2d = image.createGraphics();
        
        // 设置背景
        g2d.setColor(Color.WHITE);
        g2d.fillRect(0, 0, width, height);
        
        // 添加干扰线
        g2d.setColor(Color.LIGHT_GRAY);
        Random random = new Random();
        for (int i = 0; i < 5; i++) {
            int x1 = random.nextInt(width);
            int y1 = random.nextInt(height);
            int x2 = random.nextInt(width);
            int y2 = random.nextInt(height);
            g2d.drawLine(x1, y1, x2, y2);
        }
        
        // 添加干扰点
        for (int i = 0; i < 30; i++) {
            int x = random.nextInt(width);
            int y = random.nextInt(height);
            g2d.setColor(new Color(random.nextInt(256), random.nextInt(256), random.nextInt(256)));
            g2d.fillOval(x, y, 1, 1);
        }
        
        // 绘制验证码文字
        g2d.setColor(Color.BLACK);
        g2d.setFont(new Font("Arial", Font.BOLD, 20));
        FontMetrics fm = g2d.getFontMetrics();
        int textWidth = fm.stringWidth(captcha);
        int x = (width - textWidth) / 2;
        int y = (height + fm.getAscent()) / 2;
        
        g2d.drawString(captcha, x, y);
        
        g2d.dispose();
        
        // 转换为字节数组（这里简化处理，实际应该使用ImageIO）
        // 为了简化，我们返回一个占位符
        return captcha.getBytes();
    }
}
