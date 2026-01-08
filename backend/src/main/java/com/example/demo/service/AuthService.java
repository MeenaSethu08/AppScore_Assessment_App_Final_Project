package com.example.demo.service;

import java.util.Optional;

//src/main/java/com/assessmentpro/service/AuthService.java

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;

@Service
public class AuthService {

 @Autowired
 private UserRepository userRepository;

 /**
  * Finds a user by email and performs a basic role check for the simple login.
  * @param email The user's provided email.
  * @param requestedRole The role the user is attempting to log in as ('Admin' or 'User').
  * @return The User object if valid, otherwise Optional.empty().
  */
 public Optional<User> simpleLogin(String email, String requestedRole) {
     
     Optional<User> userOpt = userRepository.findByEmail(email);

     if (userOpt.isPresent()) {
         User user = userOpt.get();
         
         // Simple validation: Check if the user's actual role matches the requested role
         // In a real app, you would also check the password hash here!
         if (user.getRole().equalsIgnoreCase(requestedRole)) {
             return userOpt;
         }
     }
     return Optional.empty();
 }
}