package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Apply to all endpoints
            .allowedOrigins("http://localhost:3000") // ⬅️ THIS IS CRUCIAL
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // Allow these methods
            .allowedHeaders("*") // Allow all headers
            .allowCredentials(true); // Allow cookies/authentication headers
    }
}