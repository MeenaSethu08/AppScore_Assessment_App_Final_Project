package com.example.demo.controller;

import java.util.List;

//src/main/java/com/assessmentpro/controller/UserResultController.java

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Result;
import com.example.demo.repository.ResultRepository;

@RestController
@RequestMapping("/api/user/results")
@CrossOrigin(origins = "http://localhost:3000")
public class UserResultController {

 @Autowired
 private ResultRepository resultRepository;

 /**
  * Retrieves the assessment history for the user with Mock ID 2L.
  * NOTE: This hardcoded ID needs replacement with JWT token extraction in a secure app.
  */
 @GetMapping
 public List<Result> getUserAssessmentHistory() {
     // --- ⚠️ SIMPLE AUTH SIMULATION ⚠️ ---
     // Assuming 'user@test.com' (the standard test user) maps to ID 2
     Long mockUserId = 2L; 
     
     return resultRepository.findByUserIdOrderBySubmissionDateDesc(mockUserId);
 }
}