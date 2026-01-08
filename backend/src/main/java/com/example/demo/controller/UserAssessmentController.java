package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.ResultResponse;
import com.example.demo.dto.SubmissionDTO;
import com.example.demo.service.UserAssessmentService;

@RestController
@RequestMapping("/api/user/assessment")
public class UserAssessmentController {

    @Autowired
    private UserAssessmentService service; // Communicates with Service layer

    @PostMapping("/submit")
    public ResultResponse submitAssessment(@RequestBody List<SubmissionDTO> submissions) {
        // Simple input handling, then delegate to Service
        return service.scoreAssessment(submissions); 
    }
}