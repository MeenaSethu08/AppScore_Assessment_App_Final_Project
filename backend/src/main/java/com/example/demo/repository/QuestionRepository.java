package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Question;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    // Spring Data JPA automatically provides the implementation for:
    // List<Question> findAllById(Iterable<Long> ids); 
    // This fetches all questions needed for scoring.
}