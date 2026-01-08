package com.example.demo.controller;

import java.util.Map;
import java.util.Optional;

//src/main/java/com/assessmentpro/controller/AuthController.java

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.AuthRequest;
import com.example.demo.dto.AuthResponse;
import com.example.demo.model.User;
import com.example.demo.service.AuthService;

//src/main/java/com/assessmentpro/controller/AuthController.java (UPDATED)

//... (imports) ...

@RestController
//1. Change the base mapping to only cover the resource
@RequestMapping("/api/login") 
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

 @Autowired
 private AuthService authService;

 // 2. Add the specific action to the method level
 @PostMapping("/simple") // Endpoint is now: /api/login/simple
 public ResponseEntity<?> simpleLogin(@RequestBody AuthRequest authRequest) {
     
     // --- Add the body of the method here ---
     // (You may already have this, but for completeness)

     String email = authRequest.email();
     String requestedRole = authRequest.requestedRole();
System.out.println(email);
     Optional<User> userOpt = authService.simpleLogin(email, requestedRole);

     if (userOpt.isPresent()) {
         User user = userOpt.get();
         AuthResponse response = new AuthResponse(
             "Login successful", 
             user.getRole(), 
             user.getId(), 
             "MOCK_TOKEN" 
         );
         return ResponseEntity.ok(response);
     } else {
         return new ResponseEntity<>(Map.of("success", false, "message", "Invalid credentials or role mismatch"), HttpStatus.UNAUTHORIZED);
     }
 }
}
