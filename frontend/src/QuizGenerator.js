// QuizGenerator.jsx

import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout";
import { useLocation } from "react-router-dom"; 

const QuizGenerator = () => {
    const location = useLocation();
    // 1. Get the state passed from QuestionManagement
    const preselectedIds = location.state?.selectedIds || []; 
    const prefillTechnology = location.state?.prefillTechnology || "";
    const prefillDifficulty = location.state?.prefillDifficulty || "";

    const [questions, setQuestions] = useState([]); // Questions in the new quiz
    const [technologies, setTechnologies] = useState([]);
    // 2. Use prefill data for initial state
    const [selectedTechnology, setSelectedTechnology] = useState(prefillTechnology); 
    const [quizName, setQuizName] = useState("");
    const [error, setError] = useState("");
    const [selectedDifficulty, setSelectedDifficulty] = useState(prefillDifficulty); 
    const [isGenerating, setIsGenerating] = useState(false); 
    
    const DIFFICULTY_LEVELS = ["basic", "intermediate", "advanced"]; 
    
    // State to hold all question data temporarily
    const [allQuestionsData, setAllQuestionsData] = useState([]);


    // Fetches the list of technologies and all questions on load
    const fetchTechnologiesAndQuestions = async () => {
        try {
            const response = await axios.get("http://localhost:8080/api/questions/getAllQuestions");
            const allQs = response.data;
            setAllQuestionsData(allQs); // Save all questions
            
            const distinctTechnologies = [
                ...new Set(allQs.map((question) => question.technology)),
            ].filter(Boolean); // Filter out empty strings
            
            setTechnologies(distinctTechnologies);
            setError("");
        } catch (error) {
            console.error("Failed to fetch technologies/questions:", error);
            setError("Failed to fetch technologies and questions from API.");
        }
    };
    
    // Function to fetch questions based on criteria (used for auto-generation fallback)
    const fetchFilteredQuestions = async (technology, difficulty) => {
        try {
            const response = await axios.get(
                "http://localhost:8080/api/questions/by-tech-difficulty",
                {
                    params: {
                        technology: technology,
                        difficultyLevel: difficulty,
                    },
                }
            );
            return response.data; // Returns array of questions
        } catch (error) {
            setError("Failed to fetch questions for the selected criteria.");
            return []; 
        }
    };
    
    // NOTE: checkIfQuizExists is no longer used, replaced by getExistingQuizId
    // Function to find the ID of an existing quiz by technology and difficulty
    const getExistingQuizId = async (technology, difficulty) => {
        try {
            // This API call needs to be correctly implemented on the backend to return the quiz ID
            const response = await axios.get("http://localhost:8080/api/quizzes/find-by-tech-difficulty", {
                params: { 
                    technology: technology, 
                    difficultyLevel: difficulty 
                },
            });
            // Assuming the backend returns the quiz object or null/empty object
            // FIX: Ensure the response data is not null/empty before accessing .id
            // If the backend returns a non-empty object (the Quiz), return its ID.
            // If the backend returns null/empty object, it might still return a 200 status.
            
            return response.data && response.data.id ? response.data.id : null; // <-- Use this safer check
            // return response.data?.id || null; 
        } catch (error) {
            // A 404/error usually means the quiz doesn't exist, which is fine.
            if (error.response && (error.response.status === 404 || error.response.status === 204)) {
                 return null;
            }
            console.error("Error finding existing quiz ID:", error);
            return null;
        }
    };

    useEffect(() => {
        fetchTechnologiesAndQuestions();
    }, []);

    // 3. Effect to set the quiz questions if pre-selected IDs were passed
    useEffect(() => {
        if (preselectedIds.length > 0 && allQuestionsData.length > 0) {
             // Filter the complete list using the passed IDs
             const questionsFromIds = allQuestionsData.filter(q => preselectedIds.includes(q.id));
             setQuestions(questionsFromIds); 
             
             // Auto-generate name based on the first question's criteria if not set
             if (!quizName && questionsFromIds.length > 0) {
                  const firstQ = questionsFromIds[0];
                  // Use a more distinct name
                  setQuizName(`${firstQ.technology} ${firstQ.difficultyLevel.charAt(0).toUpperCase() + firstQ.difficultyLevel.slice(1)} Quiz`);
             }
        }
    }, [preselectedIds, allQuestionsData, quizName]); 


  // --- MERGED AND CORRECTED HANDLER ---
const handleGenerateQuiz = async () => {
    setError("");
    setIsGenerating(true);

    if (!selectedTechnology || !selectedDifficulty || !quizName) {
        setError("Please select a technology, difficulty, and provide a quiz name.");
        setIsGenerating(false);
        return;
    }
    
    // --- 1. Determine Questions to Include ---
    let questionsToInclude = questions;
    
    if (preselectedIds.length === 0) {
        // Case 1: No pre-selected IDs, so auto-generate a selection based on criteria
        console.log("Auto-generating questions for quiz based on criteria...");
        const filteredQuestions = await fetchFilteredQuestions(selectedTechnology, selectedDifficulty);

        if (filteredQuestions.length === 0) {
            setError("No questions found for the selected criteria. Cannot create quiz.");
            setIsGenerating(false);
            return;
        }
        
        // Auto-select questions (e.g., 5 random ones, or all if less than 5)
        const count = 5;
        questionsToInclude = filteredQuestions.length > count
            ? filteredQuestions.sort(() => Math.random() - 0.5).slice(0, count)
            : filteredQuestions;
    } 
    
    if (questionsToInclude.length === 0) {
        setError("No questions were selected to create the quiz.");
        setIsGenerating(false);
        return;
    }

    // --- 2. Build the UNIFIED Payload ---
    // The backend expects a Quiz object with a list of QuizQuestion entities.
    // Each QuizQuestion only needs to contain the ID of the Question to be mapped.
    const quizData = {
        quizName: quizName, 
        technology: selectedTechnology,
        difficultyLevel: selectedDifficulty, 
        quizQuestions: questionsToInclude.map((question) => ({
            // CRITICAL: We only send the ID, the backend looks up the Question entity.
            question: { id: question.id }, 
        })),
        duration: 10, // Default duration
    };


    // --- 3. UNIFIED API CALL: Create or Update ---
    try {
        // This endpoint handles the logic: Find existing quiz OR create new quiz.
        const response = await axios.post("http://localhost:8080/api/quizzes/createOrUpdate", quizData);
        
        // Update the visible questions list with the ones included
        setQuestions(questionsToInclude); 

        let successMessage = `Quiz "${quizName}" processed successfully with ${questionsToInclude.length} questions!`;
        
        // Use message returned by Spring Boot, if provided
        if (response.data.message) {
            successMessage = response.data.message; 
        } else if (response.status === 201) {
            successMessage = `New Quiz "${quizName}" created successfully with ${questionsToInclude.length} questions!`;
        } else if (response.status === 200) {
            successMessage = `Existing Quiz "${quizName}" updated successfully with the current list of ${questionsToInclude.length} questions.`;
        }

        console.log("Quiz operation successful:", response.data);
        setError(successMessage); // Reusing error state to show success message
    } catch (error) {
        console.error("Failed to create or update quiz:", error.response?.data || error.message);
        setError(`Failed to process quiz: ${error.response?.data?.message || error.message}.`);
    }
    
    // --- 4. Cleanup ---
    setIsGenerating(false);
};

    return (
        <AdminLayout activeLink="generate-quiz">
            <div className="container p-4 md:p-8">
                <h2 className="mt-3 text-2xl font-semibold">Quiz Generator</h2>
                
                <div className="bg-white p-6 rounded-lg shadow-md mt-4">
                    {/* Display message if using pre-selected questions */}
                    {preselectedIds.length > 0 && (
                        <div className="alert alert-info mb-4">
                            **Note:** You linked **{preselectedIds.length} question(s)** from the Question Management page. These questions will be used for the quiz.
                        </div>
                    )}

                    {/* Quiz Name Input */}
                    <div className="form-group mb-4">
                        <label htmlFor="quizName" className="block text-sm font-medium text-gray-700">Quiz Name:</label>
                        <input
                            type="text"
                            className="form-control mt-1 w-full p-2 border border-gray-300 rounded-md"
                            id="quizName"
                            value={quizName}
                            onChange={(e) => setQuizName(e.target.value)}
                            disabled={isGenerating}
                            placeholder="e.g., Core Java Basic Exam"
                        />
                    </div>
                    
                    {/* Select Technology Dropdown */}
                    <div className="form-group mb-4">
                        <label htmlFor="selectedTechnology" className="block text-sm font-medium text-gray-700">Select Technology:</label>
                        <select
                            className="form-control mt-1 w-full p-2 border border-gray-300 rounded-md"
                            id="selectedTechnology"
                            value={selectedTechnology}
                            onChange={(e) => setSelectedTechnology(e.target.value)}
                            disabled={isGenerating || technologies.length === 0}
                        >
                            <option value="">Select Technology</option>
                            {technologies.map((technology) => (
                                <option value={technology} key={technology}>
                                    {technology}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    {/* Select Difficulty Level Dropdown */}
                    <div className="form-group mb-6">
                        <label htmlFor="selectedDifficulty" className="block text-sm font-medium text-gray-700">Select Difficulty Level:</label>
                        <select
                            className="form-control mt-1 w-full p-2 border border-gray-300 rounded-md"
                            id="selectedDifficulty"
                            value={selectedDifficulty}
                            onChange={(e) => setSelectedDifficulty(e.target.value)}
                            disabled={isGenerating}
                        >
                            <option value="">Select Difficulty</option>
                            {DIFFICULTY_LEVELS.map((difficulty) => (
                                <option value={difficulty} key={difficulty}>
                                    {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        className="btn btn-primary w-full py-2 px-4 rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition duration-150 ease-in-out disabled:opacity-50"
                        onClick={handleGenerateQuiz}
                        disabled={!selectedTechnology || !selectedDifficulty || !quizName || isGenerating} 
                    >
                        {isGenerating ? 'Processing...' : 'Create or Update Quiz'}
                    </button>
                    
                    {error && (
                        <div className={`mt-3 p-3 rounded-md ${error.startsWith('Failed') ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}`}>
                            {error}
                        </div>
                    )}
                </div>
                
                {/* List the questions that were included in the quiz */}
                {questions.length > 0 && (
                    <div className="mt-8">
                        <h3 className="text-xl font-semibold mb-3">Questions Included in Last Operation ({questions.length})</h3>
                        <ul className="list-group">
                            {questions.map((question, index) => (
                                <li className="list-group-item p-3 border-b" key={question.id}>
                                    <span className="font-medium mr-2">Q{index + 1}:</span>
                                    {question.questionText}
                                    <span className="badge bg-secondary ms-3">{question.difficultyLevel}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default QuizGenerator;