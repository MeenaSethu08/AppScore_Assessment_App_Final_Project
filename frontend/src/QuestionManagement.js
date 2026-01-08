import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom"; // Import useNavigate
import AdminLayout from "./AdminLayout";

const QuestionManagement = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const username = location.state?.username;
    
    // --- STATE FOR ADDING NEW QUESTION (Restored to fix ESLint errors) ---
    const [question, setQuestion] = useState("");
    const [option1, setOption1] = useState("");
    const [option2, setOption2] = useState("");
    const [option3, setOption3] = useState("");
    const [option4, setOption4] = useState("");
    const [correctSolution, setCorrectSolution] = useState("");
    const [technology, setTechnology] = useState("");
    const [difficultyLevel, setDifficultyLevel] = useState("");
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState(""); 

    // --- STATE FOR MANAGING EXISTING QUESTIONS (Refined) ---
    const [allQuestions, setAllQuestions] = useState([]); // Store all fetched questions
    const [filterTechnology, setFilterTechnology] = useState(""); // New filter state
    const [filterDifficulty, setFilterDifficulty] = useState(""); // New filter state
    const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

    const DIFFICULTY_LEVELS = ["basic", "intermediate", "advanced"]; 


    // --- EFFECT: Fetch all questions when the component mounts ---
    const fetchQuestions = async () => {
        try {
            const response = await axios.get("http://localhost:8080/api/questions/getAllQuestions");
            // Store all questions
            setAllQuestions(response.data); 
            setError("");
        } catch (error) {
            console.error("Failed to fetch questions:", error);
            setError("Failed to load existing questions.");
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []); 

    // --- DERIVED STATE: Filter the questions list for display ---
    const filteredQuestions = allQuestions.filter(q => {
        // Filter by technology
        const techMatch = filterTechnology === "" || q.technology === filterTechnology;
        // Filter by difficulty (case-insensitive)
        const diffMatch = filterDifficulty === "" || 
                          q.difficultyLevel?.toLowerCase() === filterDifficulty.toLowerCase();
        return techMatch && diffMatch;
    });

    // --- HANDLER: Submit New Question ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMessage("");
        
        const newQuestion = {
            questionText: question,
            option1: option1,
            option2: option2,
            option3: option3,
            option4: option4,
            correctOption: parseInt(correctSolution), 
            technology: technology,
            difficultyLevel: difficultyLevel,
        };

        try {
            await axios.post(
                "http://localhost:8080/api/questions/addquestion",
                newQuestion
            );
            
            // Reset form fields
            setQuestion(""); setOption1(""); setOption2(""); setOption3(""); setOption4(""); 
            setTechnology(""); setCorrectSolution(""); setDifficultyLevel("");
            
            setSuccessMessage("Question added successfully! List updated.");
            
            // Refetch the list to include the new question
            fetchQuestions(); 
        } catch (error) {
            console.error("Error adding question:", error);
            setError("Failed to add question.");
        }
    };

    // --- HANDLER: Checkbox selection ---
    const handleCheckboxChange = (questionId) => {
        setSelectedQuestionIds(prevSelected => {
            if (prevSelected.includes(questionId)) {
                return prevSelected.filter(id => id !== questionId);
            } else {
                return [...prevSelected, questionId];
            }
        });
    };

    // --- HANDLER: Link to Quiz Generator (Navigation) ---
    const handleLinkToQuiz = () => {
        if (selectedQuestionIds.length === 0) {
            alert("Please select at least one question to link.");
            return;
        }
        
        // Find the first selected question to use its technology/difficulty for pre-filling
        const firstSelectedQuestion = allQuestions.find(q => q.id === selectedQuestionIds[0]);
        
        // Navigate to QuizGenerator and pass the selected IDs via state
        navigate("/admin/generate-quiz", {
            state: { 
                selectedIds: selectedQuestionIds,
                // Pre-fill fields for the admin, ensure they exist
                prefillTechnology: firstSelectedQuestion ? firstSelectedQuestion.technology : '',
                prefillDifficulty: firstSelectedQuestion ? firstSelectedQuestion.difficultyLevel : '',
            }
        });

        setSelectedQuestionIds([]); // Clear selection after navigation
    };


    // Helper to get distinct technologies for the filter dropdown
    const distinctTechnologies = [...new Set(allQuestions.map(q => q.technology))].filter(Boolean).sort();
    

    return (
        <AdminLayout activeLink="add-question" username={username}>
            <div className="container">
                <h2 className="mt-4 mb-3">Add New Question</h2>
                {successMessage && <div className="alert alert-success">{successMessage}</div>}
                {error && <div className="alert alert-danger">{error}</div>}

                {/* --- 1. FORM TO ADD NEW QUESTION --- */}
                <form onSubmit={handleSubmit} className="mb-5 p-4 border rounded shadow-sm">
                    <div className="form-group mb-3">
                        <label>Question:</label>
                        <input
                            type="text"
                            className="form-control"
                            value={question}
                            placeholder="Enter Question"
                            onChange={(e) => setQuestion(e.target.value)}
                            required
                        />
                    </div>
                    {/* Options */}
                    <div className="form-group">
                        <label>Options:</label>
                        <input type="text" className="form-control mb-3" placeholder="Option 1" value={option1} onChange={(e) => setOption1(e.target.value)} required />
                        <input type="text" className="form-control mb-3" placeholder="Option 2" value={option2} onChange={(e) => setOption2(e.target.value)} required />
                        <input type="text" className="form-control mb-3" placeholder="Option 3" value={option3} onChange={(e) => setOption3(e.target.value)} required />
                        <input type="text" className="form-control mb-3" placeholder="Option 4" value={option4} onChange={(e) => setOption4(e.target.value)} required />
                    </div>
                    {/* Correct Solution */}
                    <div className="form-group mb-3">
                        <label>Correct Solution:</label>
                        <select
                            className="form-control"
                            value={correctSolution}
                            onChange={(e) => setCorrectSolution(e.target.value)}
                            required
                        >
                            <option value="">Select Correct Solution</option>
                            <option value="1">Option 1</option>
                            <option value="2">Option 2</option>
                            <option value="3">Option 3</option>
                            <option value="4">Option 4</option>
                        </select>
                    </div>
                    {/* Technology and Difficulty */}
                    <div className="row mb-4">
                        <div className="col-md-6 form-group">
                            <label>Technology:</label>
                            <input
                                type="text"
                                className="form-control"
                                value={technology}
                                onChange={(e) => setTechnology(e.target.value)}
                                placeholder="e.g., Java Technology"
                                required
                            />
                        </div>
                        <div className="col-md-6 form-group">
                            <label>Difficulty Level:</label>
                            <select
                                className="form-control"
                                value={difficultyLevel}
                                onChange={(e) => setDifficultyLevel(e.target.value)}
                                required
                            >
                                <option value="">Select Difficulty Level</option>
                                <option value="basic">Basic</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                    </div>
                    
                    <button type="submit" className="btn btn-primary">
                        Save New Question to Database
                    </button>
                </form>

                <hr />

                {/* --- 2. VIEW AND SELECT EXISTING QUESTIONS (UPDATED) --- */}
                <h2 className="mt-5 mb-3">Link Existing Questions to a Quiz</h2>
                <p className="text-muted">Filter and select questions to include them in a new or existing quiz.</p>

                {/* --- FILTER CONTROLS --- */}
                <div className="row mb-4 p-3 border rounded bg-light">
                    <div className="col-md-5 form-group">
                        <label>Filter by Technology:</label>
                        <select
                            className="form-control"
                            value={filterTechnology}
                            onChange={(e) => setFilterTechnology(e.target.value)}
                        >
                            <option value="">All Technologies</option>
                            {distinctTechnologies.map(tech => (
                                <option key={tech} value={tech}>{tech}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-5 form-group">
                        <label>Filter by Difficulty:</label>
                        <select
                            className="form-control"
                            value={filterDifficulty}
                            onChange={(e) => setFilterDifficulty(e.target.value)}
                        >
                            <option value="">All Difficulties</option>
                            {DIFFICULTY_LEVELS.map(level => (
                                <option key={level} value={level}>{level.charAt(0).toUpperCase() + level.slice(1)}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-2 d-flex align-items-end form-group">
                         <button 
                            className={`btn btn-success w-100 ${selectedQuestionIds.length === 0 ? 'disabled' : ''}`}
                            onClick={handleLinkToQuiz}
                            disabled={selectedQuestionIds.length === 0}
                        >
                            Link {selectedQuestionIds.length} Selected Questions
                        </button>
                    </div>
                </div>


                <div className="table-responsive">
                    <table className="table table-striped table-hover">
                        <thead className="thead-dark">
                            <tr>
                                <th style={{width: '5%'}}>Select</th>
                                <th style={{width: '5%'}}>ID</th>
                                <th style={{width: '40%'}}>Question Text</th>
                                <th style={{width: '25%'}}>Technology</th>
                                <th style={{width: '15%'}}>Difficulty</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQuestions.length === 0 ? (
                                <tr><td colSpan="5" className="text-center">No questions match the filter criteria.</td></tr>
                            ) : (
                                filteredQuestions.map((q) => (
                                    <tr key={q.id}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={selectedQuestionIds.includes(q.id)}
                                                onChange={() => handleCheckboxChange(q.id)}
                                            />
                                        </td>
                                        <td>{q.id}</td>
                                        <td>{q.questionText}</td>
                                        <td>{q.technology}</td>
                                        <td>{q.difficultyLevel}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </AdminLayout>
    );
};

export default QuestionManagement;