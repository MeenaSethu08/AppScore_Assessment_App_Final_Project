package com.example.demo.dto;

//src/main/java/com/assessmentpro/dto/AuthResponse.java


//Using a Java Record
public record AuthResponse(
 String message,
 String role,
 Long userId, // Crucial for the frontend to manage user-specific data (e.g., results history)
 String token // Placeholder for the future JWT token
) {}