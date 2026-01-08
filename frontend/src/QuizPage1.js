import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import UserHeaderNav from "./UserHeaderNav";


const QuizPage1 = () => {
  const [quizList, setQuizList] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [error, setError] = useState("");
  const [quizQuest, setQuizQuest] = useState([]);
  const [totalMarks, setTotalMarks] = useState(0);
  const [hasTakenQuiz, setHasTakenQuiz] = useState(false);
  // STATES FOR FILTERING
    const [selectedTechnology, setSelectedTechnology] = useState("");
    const [selectedDifficulty, setSelectedDifficulty] = useState("");
    // Holds a single assessment object (or null)
    const [availableQuiz, setAvailableQuiz] = useState(null); 

  // Timer States
  const totalQuizTime = 600; // 10 minutes
  const [timeLeft, setTimeLeft] = useState(totalQuizTime);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { username, userId } = location.state || {};

  // ==========================================
  // 1. Initial Data Fetching & Effect Hooks
  // ==========================================

  // 1. Fetch ALL quiz list once to populate filter options
   useEffect(() => {
   fetchQuizList();
  }, []);

  // 2. Trigger quiz fetch/filter when filters change (Consolidated Logic)
    useEffect(() => {
        setError(""); // Clear filter-related error messages
        
        // Only attempt to fetch if both filters are selected.
        if (selectedTechnology && selectedDifficulty) {
            fetchFilteredQuizzes(selectedTechnology, selectedDifficulty);
        } else {
            // Clear the single available quiz if filters are not fully selected
            setAvailableQuiz(null);
        }
    }, [selectedTechnology, selectedDifficulty]);

  // 3. Check for quiz completion/fetch questions when a quiz is selected
  useEffect(() => {
    if (selectedQuiz && userId) {
      setHasTakenQuiz(false);
      setTimeLeft(totalQuizTime);
      setIsTimerRunning(false);
      
      // Fetch questions for the selected ID
      fetchQuizQuest(selectedQuiz);
      checkIfQuizTaken(userId, selectedQuiz);
    } else {
      setQuizQuest([]);
    }
  }, [selectedQuiz, userId]);

  // 4. Timer Logic
  useEffect(() => {
    if (timeLeft <= 0) {
      if (isTimerRunning) {
        handleSubmit(null, true);
      }
      return;
    }
    if (isTimerRunning) {
      const timerId = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
      return () => clearInterval(timerId);
    }
  }, [timeLeft, isTimerRunning]);

  // 5. Start timer when questions are loaded
  useEffect(() => {
    if (quizQuest.length > 0 && !isTimerRunning && !hasTakenQuiz && selectedQuiz) {
      setIsTimerRunning(true);
    }
  }, [quizQuest, hasTakenQuiz, selectedQuiz]);

  // ==========================================
  // 2. API Functions
  // ==========================================
  const fetchQuizList = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/quizzes");
      setQuizList(response.data);
    } catch (error) {
      setError("Failed to fetch quiz list");
    }
  };

    const fetchFilteredQuizzes = async (technology, difficulty) => {
        setError(""); // Clear previous errors
        try {
            const response = await axios.get(
//                 `http://localhost:8080/api/quizzes/filter?technology=${technology}&difficulty=${difficulty}`
`http://localhost:8080/api/quizzes/filter?technology=${technology}&difficulty=${difficulty}`
            );
             
            // MODIFIED: Only set the FIRST assessment found (or null if none)
            if (response.data && response.data.length > 0) {
                setAvailableQuiz(response.data[0]);
                if (response.data.length > 1) {
                    // Optional: Show a warning if multiple quizzes match, but only the first is shown
                    console.warn(`Multiple assessments found for ${technology} (${difficulty}). Showing only the first one: ${response.data[0].quizName}.`);
                }
            } else {
                setAvailableQuiz(null);
            }
       
        } catch (error) {
            console.error("Failed to fetch filtered quiz list:", error);
            setError("Failed to fetch assessments for the selected criteria.");
            setAvailableQuiz(null); // Ensure state is cleared on error
        }
    };

  const fetchQuizQuest = async (quizId) => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/quizzes/getQuizQuestById/${quizId}`
      );
      setQuizQuest(response.data);
      setSelectedOptions([]);
    } catch (error) {
      setError("Failed to fetch quiz questions");
    }
  };

  const checkIfQuizTaken = async (currentUserId, currentQuizId) => {
    try {
      const checkUrl = `http://localhost:8080/api/user-answers/check-attempt?userId=${currentUserId}&quizId=${currentQuizId}`;
      const response = await axios.get(checkUrl);

      if (response.data.hasAttempted) {
        setHasTakenQuiz(true);
        setError("You have already completed this quiz.");
      } else {
        setHasTakenQuiz(false);
        setError("");
      }
    } catch (err) {
      console.error("Error checking quiz attempt status:", err);
    }
  };

  // ==========================================
  // 3. Event Handlers & Utilities
  // ==========================================
  
  // Triggered when "Start Assessment" button is clicked on a card
  const handleStartQuiz = (quizId) => {
    setSelectedQuiz(quizId);
  };

  const handleOptionChange = (questionId, optionNumber) => {
    setSelectedOptions((prevSelectedOptions) => {
      const updatedOptions = [...prevSelectedOptions];
      const questionIndex = updatedOptions.findIndex(
        (option) => option.questionId === questionId
      );

      if (questionIndex !== -1) {
        updatedOptions[questionIndex] = { questionId, optionNumber };
      } else {
        updatedOptions.push({ questionId, optionNumber });
      }
      return updatedOptions;
    });
  };

  const handleSubmit = async (e, isForced = false) => {
    if (e) e.preventDefault();
    setIsTimerRunning(false);

    const finalUserId = Number(userId);
    const finalQuizId = Number(selectedQuiz);

    if (!finalUserId || isNaN(finalUserId)) {
      setError("User ID invalid. Cannot submit.");
      return;
    }

    try {
      let marks = 0;
      for (const userAnswer of selectedOptions) {
        const { questionId, optionNumber } = userAnswer;
        
        const payload = {
            userId: finalUserId,
            questionId: questionId,
            selectedOption: optionNumber,
            quizId: finalQuizId,
        };

        await axios.post("http://localhost:8080/api/user-answers", payload);

        const selectedQuestion = quizQuest.find((q) => q.id === questionId);
        if (selectedQuestion.correctOption === optionNumber) {
          marks += 1;
        }
      }

      setTotalMarks(marks);
      const currentQuiz = quizList.find((q) => String(q.id) === String(selectedQuiz));
      const quizName = currentQuiz ? currentQuiz.quizName : "Assessment";

      navigate("/user-results", {
        state: {
          username: username,
          totalMarks: marks,
          quizName: quizName,
          totalQuestions: quizQuest.length, // PASS THE TOTAL QUESTION COUNT
        },
      });
    } catch (error) {
      console.error("Submission Error:", error);
      setError("Failed to submit quiz.");
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Utility function to get unique options for dropdowns (using the full quizList)
    const getUniqueOptions = (key) => {
        // Use a Set to ensure uniqueness and map to just the values
        // Filter out null or undefined values
        return [...new Set(quizList.map(quiz => quiz[key]).filter(Boolean))];
    };
    
    // Define the variables used in the JSX dropdowns
    const uniqueTechnologies = getUniqueOptions('technology');
    const uniqueDifficulties = getUniqueOptions('difficultyLevel');
    

  // ==========================================
  // 4. Render Logic
  // ==========================================
  
  return (
    <div className="bg-light min-vh-100">
      <UserHeaderNav username={username} />
      
      <div className="container py-5">
        
        {/* ------------------------------------------------------- */}
        {/* VIEW 1: DASHBOARD (Show when NO quiz is selected)       */}
        {/* ------------------------------------------------------- */}
        {!selectedQuiz && (
          <div>
            <div className="d-flex align-items-center mb-4">
               <h2 className="text-primary fw-bold me-3">Assessment Pro</h2>
               <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">Role: USER</span>
            </div>

            <h3 className="fw-bold mb-4">Available Assessments</h3>

                        {/* Filter Controls */}
                        <div className="row mb-5 g-3">
                            <div className="col-md-3">
                                <label htmlFor="tech-filter" className="form-label fw-bold">Select Technology</label>
                                <select 
                                    id="tech-filter"
                                    className="form-select form-select-lg" 
                                    value={selectedTechnology} 
                                    onChange={(e) => setSelectedTechnology(e.target.value)}
                                >
                                    <option value="">-- All Technologies --</option>
                                    {uniqueTechnologies.map(tech => (
                                        <option key={tech} value={tech}>{tech}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <label htmlFor="diff-filter" className="form-label fw-bold">Select Difficulty Level</label>
                                <select 
                                    id="diff-filter"
                                    className="form-select form-select-lg" 
                                    value={selectedDifficulty} 
                                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                                >
                                    <option value="">-- All Difficulties --</option>
                                    {uniqueDifficulties.map(diff => (
                                        <option key={diff} value={diff}>{diff}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Display the SINGLE available quiz */}
                        <div className="row g-4">
                            {/* Logic to guide the user to select filters */}
                            {(!selectedTechnology || !selectedDifficulty) ? (
                                <div className="col-12 text-center text-muted mt-5">
                                    <i className="bi bi-funnel-fill fs-3 mb-2"></i>
                                    <p className="fs-5">Please select both a **Technology** and **Difficulty Level** above to view available assessments.</p>
                                </div>
                            ) : availableQuiz === null ? (
                                <div className="col-12 text-center text-muted mt-5">
                                    <i className="bi bi-x-circle-fill fs-3 mb-2"></i>
                                    <p className="fs-5">No assessments found for the selected criteria.</p>
                                </div>
                            ) : (
                                // Render the single quiz card using the availableQuiz object
                                <div key={availableQuiz.id} className="col-md-6 col-lg-6">
                                    <div className="card h-100 border-0 shadow-sm" style={{borderRadius: "15px", overflow: "hidden"}}>
                                        {/* Green accent bar on left */}
                                        <div className="card-body p-4 position-relative">
                                            <div style={{position:"absolute", left:0, top:0, bottom:0, width:"6px", background:"#28a745"}}></div>
                                            
                                            <h4 className="card-title fw-bold text-dark mb-2">{availableQuiz.quizName}</h4>
                                            <h6 className="card-subtitle mb-3 text-muted">
                                                Technology: <span className="text-primary">{availableQuiz.technology}</span> &bull; Difficulty: <span className="text-warning">{availableQuiz.difficultyLevel || 'N/A'}</span>
                                                {/* The template placeholders below use availableQuiz fields */}
                                            </h6>
                                            
                                            {/* Placeholder Metadata */}
                                            <p className="card-text text-secondary small mb-3">
                                                <i className="bi bi-clock me-1"></i> 10 Minutes &bull; 
                                                <i className="bi bi-question-circle ms-2 me-1"></i> Multiple Choice
                                            </p>

                                            <p className="card-text text-muted mb-4">
                                                Test your knowledge on key development concepts for a full-stack career in {availableQuiz.technology}.
                                            </p>

                                            <button 
                                                className="btn btn-success w-100 fw-bold py-2"
                                                onClick={() => handleStartQuiz(availableQuiz.id)}
                                            >
                                                Start Assessment
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

        {/* ------------------------------------------------------- */}
        {/* VIEW 2: TAKING QUIZ (Show when quiz IS selected)        */}
        {/* ------------------------------------------------------- */}
        {selectedQuiz && (
          <div className="card shadow border-0 rounded-4">
            <div className="card-body p-5">
                
                {/* Header with Timer and Back Button */}
                <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setSelectedQuiz(null)}>
                        &larr; Back to Dashboard
                    </button>
                    
                    {quizQuest.length > 0 && !hasTakenQuiz && (
                        <div className={`h5 mb-0 px-3 py-2 rounded ${timeLeft < 60 ? "bg-danger text-white" : "bg-warning text-dark"}`}>
                        Time Left: <strong>{formatTime(timeLeft)}</strong>
                        </div>
                    )}
                </div>

                {/* Error Display */}
                {hasTakenQuiz && (
                    <div className="alert alert-warning text-center">
                        <h4>{error}</h4>
                        <button className="btn btn-primary mt-2" onClick={() => setSelectedQuiz(null)}>
                            Back to List
                        </button>
                    </div>
                )}

                {/* Questions Form */}
                {quizQuest.length > 0 && !hasTakenQuiz && (
                    <form>
                        {quizQuest.map((question, index) => (
                        <div key={question.id} className="mb-5">
                            <h5 className="fw-bold mb-3">
                                <span className="text-muted me-2">{index + 1}.</span> 
                                {question.questionText}
                            </h5>
                            
                            <div className="list-group">
                            {[1, 2, 3, 4].map((optNum) => (
                                <label 
                                    key={optNum} 
                                    className={`list-group-item list-group-item-action d-flex align-items-center p-3 
                                    ${selectedOptions.find(o => o.questionId === question.id && o.optionNumber === optNum) ? 'bg-light border-primary' : ''}
                                    `}
                                     style={{cursor: 'pointer'}}
                                >
                                <input
                                    type="radio"
                                    name={`question-${question.id}`}
                                    className="form-check-input me-3 mt-0"
                                    checked={selectedOptions.some(o => o.questionId === question.id && o.optionNumber === optNum)}
                                    onChange={() => handleOptionChange(question.id, optNum)}
                                />
                                <span className="fs-6">{question[`option${optNum}`]}</span>
                                </label>
                            ))}
                            </div>
                        </div>
                        ))}

                        <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                            <button
                                type="button" 
                                className="btn btn-primary btn-lg px-5"
                                onClick={(e) => handleSubmit(e)}
                                disabled={timeLeft <= 0}
                            >
                                Submit Answers
                            </button>
                        </div>
                    </form>
                )}
            </div>
            
          </div>
        )}
        
      </div>
    </div>
  );
};

export default QuizPage1;