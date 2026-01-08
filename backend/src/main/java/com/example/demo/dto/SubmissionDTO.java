package com.example.demo.dto;

//src/main/java/com/assessmentpro/dto/SubmissionDTO.java


//This is a modern Java Record (available since Java 14)
//It is the standard Java convention for an immutable Data Transfer Object (DTO).
public record SubmissionDTO(
 // Java wrapper type for a large number
 Long questionId,    
 
 // Standard Java String
 String chosenAnswer 
) {
 // No body needed! Java handles the constructors and methods.
}