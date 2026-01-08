package com.example.demo.controller;

import java.util.List;

//src/main/java/com/assessmentpro/controller/QuestionController.java

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Question;
import com.example.demo.repository.QuestionRepository;

@RestController
@RequestMapping("/api/admin/questions")
@CrossOrigin(origins = "http://localhost:3000")
public class QuestionController {

 @Autowired
 private QuestionRepository questionRepository;

 // GET: Retrieve all questions (Read All)
 @GetMapping
 public List<Question> getAllQuestions() {
     return questionRepository.findAll();
 }

 // POST: Create a new question
 @PostMapping
 public ResponseEntity<Question> createQuestion(@RequestBody Question question) {
     Question savedQuestion = questionRepository.save(question);
     return new ResponseEntity<>(savedQuestion, HttpStatus.CREATED);
 }

 // PUT: Update an existing question (Update)
 @PutMapping("/{id}")
 public ResponseEntity<Question> updateQuestion(@PathVariable Long id, @RequestBody Question questionDetails) {
     Question question = questionRepository.findById(id)
         .orElseThrow(() -> new RuntimeException("Question not found for this id :: " + id));

     // Update fields based on the DTO/Entity received
     question.setText(questionDetails.getText());
     question.setOptionA(questionDetails.getOptionA());
     // ... (set other options) ...
     question.setCorrectAnswer(questionDetails.getCorrectAnswer());

     final Question updatedQuestion = questionRepository.save(question);
     return ResponseEntity.ok(updatedQuestion);
 }

 // DELETE: Delete a question
 @DeleteMapping("/{id}")
 public ResponseEntity<HttpStatus> deleteQuestion(@PathVariable Long id) {
     questionRepository.deleteById(id);
     return new ResponseEntity<>(HttpStatus.NO_CONTENT); // 204 No Content
 }
}