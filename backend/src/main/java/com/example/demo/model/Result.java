package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
@Entity
@Table(name = "results")
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Use a foreign key to link to the User who took the assessment
    // @ManyToOne 
    // @JoinColumn(name = "user_id")
    private Long userId; // Simple link for now

    private String assessmentTitle;
    private int score;
    private int totalQuestions;
    private LocalDateTime submissionDate = LocalDateTime.now();
    
    // Getters, Setters, and Constructors...
}