package com.example.demo.dto;

//src/main/java/com/assessmentpro/dto/AuthRequest.java


//Using a Java Record for clean, concise, and immutable DTOs
public record AuthRequest(
 String email,
 String password,         // Not used in the simple login, but essential for JWT
 String requestedRole     // e.g., "Admin" or "User"
) {}