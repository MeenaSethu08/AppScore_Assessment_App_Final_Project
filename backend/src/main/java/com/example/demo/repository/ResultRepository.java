package com.example.demo.repository;


import java.util.List;

//src/main/java/com/assessmentpro/repository/ResultRepository.java

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Result;

//MUST extend JpaRepository and provide the Entity and Primary Key type
public interface ResultRepository extends JpaRepository<Result, Long> {

 // This method signature is correct, but ONLY if 'userId' is a field in the Result.java entity
 List<Result> findByUserIdOrderBySubmissionDateDesc(Long userId);
 
 // Check your Result.java: the field name MUST be 'userId' (matching the Java property name)
}