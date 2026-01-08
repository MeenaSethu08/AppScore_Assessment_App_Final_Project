package com.example.demo.service;

//src/main/java/com/assessmentpro/service/UserAssessmentService.java


import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.ResultResponse;
import com.example.demo.dto.SubmissionDTO;
import com.example.demo.model.Question;
import com.example.demo.model.Result;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.ResultRepository;

@Service
public class UserAssessmentService {

 @Autowired
 private QuestionRepository questionRepository;
 
 @Autowired
 private ResultRepository resultRepository; // To save the final score

 /**
  * Core business method to score the user's assessment submission.
  * @param submissions The list of answers submitted by the user.
  * @return ResultResponse DTO containing the score, total, and pass/fail status.
  */
 @Transactional
 public ResultResponse scoreAssessment(List<SubmissionDTO> submissions) {
     
     // 1. Get the list of Question IDs from the submission DTOs
     List<Long> questionIds = submissions.stream()
             .map(SubmissionDTO::questionId) // Accessor method for the record
             .collect(Collectors.toList());
     
     // 2. Fetch the corresponding Questions from the database
     // This list contains the 'correctAnswer' field for all submitted questions.
     List<Question> correctQuestions = questionRepository.findAllById(questionIds);

     // 3. Convert the fetched list into a Map for O(1) fast lookup during scoring
     // Map<QuestionId, QuestionObject>
     Map<Long, Question> questionMap = correctQuestions.stream()
             .collect(Collectors.toMap(Question::getId, question -> question));

     int score = 0;
     
     // 4. Scoring Algorithm: Iterate through user submissions and check against the map
     for (SubmissionDTO submission : submissions) {
         Long questionId = submission.questionId();
         String chosenAnswer = submission.chosenAnswer();
         
         // Look up the correct question object using the map
         Question correctQuestion = questionMap.get(questionId);

         // Basic null check (shouldn't happen if IDs are valid)
         if (correctQuestion == null) continue; 

         // Compare user's chosen answer (from DTO) with the correct answer (from DB)
         if (chosenAnswer != null && 
             chosenAnswer.equalsIgnoreCase(correctQuestion.getCorrectAnswer())) {
             score++; // Increment score if match found
         }
     }
     
     int totalQuestions = submissions.size();
     boolean passed = (double) score / totalQuestions >= 0.70; // 70% passing threshold

     // 5. Persistence: Save the result to the database
     // NOTE: Mock userId=2L is used here for testing without full security
     saveResult(2L, "General Assessment", score, totalQuestions);

     // 6. Return the final DTO response to the Controller
     return new ResultResponse(score, totalQuestions, passed);
 }
 
 /**
  * Helper method to save the assessment result to the 'results' table.
  */
 private void saveResult(Long userId, String title, int score, int totalQuestions) {
     Result result = new Result();
     result.setId(userId);
     result.setAssessmentTitle(title);
     result.setScore(score);
     result.setTotalQuestions(totalQuestions);
     
     resultRepository.save(result);
 }
}