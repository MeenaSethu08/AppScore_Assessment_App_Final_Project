// src/main/java/com/assessmentpro/model/Question.java

package com.example.demo.model;

import jakarta.persistence.Column;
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
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The main text of the question
    @Column(columnDefinition = "TEXT", nullable = false)
    private String text;

    // Multiple-choice options
    @Column(nullable = false)
    private String optionA;
    
    @Column(nullable = false)
    private String optionB;
    
    @Column(nullable = false)
    private String optionC;
    
    @Column(nullable = false)
    private String optionD;

    // The correct answer (e.g., "A", "B", "C", or "D")
    @Column(nullable = false)
    private String correctAnswer;

    // Optional: Link to an assessment group, if you expand beyond a single quiz
    private Long assessmentId; 
    
    // --- Constructors ---
    public Question() {
    }

    // Constructor without ID for creation
    public Question(String text, String optionA, String optionB, String optionC, String optionD, String correctAnswer) {
        this.text = text;
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctAnswer = correctAnswer;
    }

    // --- Getters and Setters (Omitted for brevity, but required for Spring/JPA) ---
    // You would typically use a library like Lombok to generate these automatically
    
    public Long getId() { return id; }
    // ... (rest of the getters and setters)
}