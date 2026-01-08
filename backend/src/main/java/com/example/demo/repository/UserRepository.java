package com.example.demo.repository;

import java.util.Optional;

//src/main/java/com/assessmentpro/repository/UserRepository.java

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

 // Custom method to find a user by their email (needed for login)
 Optional<User> findByEmail(String email);
}