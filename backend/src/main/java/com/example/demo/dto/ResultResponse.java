package com.example.demo.dto;

public record ResultResponse(
	    int score,
	    int totalQuestions,
	    boolean passed
	) {}