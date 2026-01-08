import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import UserHeaderNav from "./UserHeaderNav";
import { useNavigate } from "react-router-dom";



const QuizPage = () => {
  const [quizList, setQuizList] = useState([]);
  const [selectedTechnology, setSelectedTechnology] = useState("");
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [error, setError] = useState("");
  const [quizQuest, setQuizQuest] = useState([]);
  const [totalMarks, setTotalMarks] = useState(0);
  //***************newly added14 */
  // const[userid,setUserId]=useState(0);
  // 👇 NEW STATE: To track if the user has already finished the selected 
   //***************newly added 18/11/2025**********************
  const [hasTakenQuiz, setHasTakenQuiz] = useState(false);
//***************newly added 18/11/2025**********************

// 💡 NEW TIMER STATE DEFINITION
    const totalQuizTime = 600; // 10 minutes (in seconds)
    const [timeLeft, setTimeLeft] = useState(totalQuizTime); 
    const [isTimerRunning, setIsTimerRunning] = useState(false); // Controls the timer





  const location = useLocation();
  const navigate = useNavigate();
  
    // 👇 FIX: Destructure both username and userId from location.state
    const { username, userId } = location.state || {}; // Use || {} as a safe fallback

  //const username = location.state?.username;

// //***********************************************Update 14/11/2025 for check the userId is getting or not************* */

// useEffect(() => {
//     // 💡 FIX: Check the userId and redirect if missing.
//     // This ensures navigation happens AFTER the render cycle.
//     if (!userId) {
//         // Optional: Add a delay or check location.pathname to avoid redirect loops
//         console.log("User ID missing. Redirecting to login.");
//         navigate('/', { replace: true }); 
//     }
// }, [userId, navigate]); // Depend on userId and navigate

//***********************************************Update 14/11/2025 for check the userId is getting or not************* */

// =========================================================================
  // 💡 NEW useEffect: Check for quiz completion when selectedQuiz changes18/11/2025
  // =========================================================================
  useEffect(() => {
    if (selectedQuiz && userId) {
      // Reset the flag and timer when a new quiz is selected
      setHasTakenQuiz(false);
      setTimeLeft(totalQuizTime); // Reset timer 
      setIsTimerRunning(false); // Stop timer

      fetchQuizQuest(selectedQuiz);
      checkIfQuizTaken(userId, selectedQuiz); // 👈 New check(18/11/2025)
    } else {
        setQuizQuest([]); // Clear questions if no quiz is selected
    }
  }, [selectedQuiz, userId]);
// =========================================================================
  // 💡 NEW useEffect: Check for quiz completion when selectedQuiz changes
  // =========================================================================












  useEffect(() => {
    fetchQuizList();
  }, []);

  useEffect(() => {
    // console.log("Selected Quiz:", selectedQuiz);
    if (selectedQuiz) {
      fetchQuizQuest(selectedQuiz);
    }
  }, [selectedQuiz]);

  useEffect(() => {
    console.log("Selected Marks Ussefeffect:", totalMarks);
  }, [totalMarks]);
// =========================================================================
  // 💡 NEW FUNCTION: Check if the user has submitted answers for this quiz
  //    *** YOU MUST IMPLEMENT THIS API ON YOUR BACKEND ***
  //    Expected API: GET /api/user-answers/check-attempt?userId={id}&quizId={id}
  //    Expected Response: { hasAttempted: boolean }
  // =========================================================================
  const checkIfQuizTaken = async (currentUserId, currentQuizId) => {
    try {
      const checkUrl = `http://localhost:8080/api/user-answers/check-attempt?userId=${currentUserId}&quizId=${currentQuizId}`;
      const response = await axios.get(checkUrl);
      
      if (response.data.hasAttempted) {
        setHasTakenQuiz(true);
        setError("You have already completed this quiz. You cannot attempt it again.");
        // Navigate back to the login page as requested by the user
        // Alternatively, you could just disable the form and show a message.
        //navigate('/', { replace: true });
      } else {
        setHasTakenQuiz(false);
        setError(""); // Clear error if check passes
      }
    } catch (err) {
      console.error("Error checking quiz attempt status:", err);
      setError("Failed to check quiz attempt status.");
      setHasTakenQuiz(true); // Treat API error as taken to be safe
    }
  };

// ===============================18/11/2025==========================================
  // 💡 NEW FUNCTION: Check if the user has submitted answers for this quiz
  //    *** YOU MUST IMPLEMENT THIS API ON YOUR BACKEND ***
  //    Expected API: GET /api/user-answers/check-attempt?userId={id}&quizId={id}
  //    Expected Response: { hasAttempted: boolean }
  // =========================================================================
  const fetchQuizList = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/quizzes");
      setQuizList(response.data);
    } catch (error) {
      setError("Failed to fetch quiz list");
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

  const handleTechnologyChange = (e) => {
    setSelectedTechnology(e.target.value);
    setSelectedQuiz("");
    setQuizQuest([]);
  };

  const handleQuizChange = (e) => {
    setSelectedQuiz(e.target.value);
  };

  const handleOptionChange = (questionId, optionNumber) => {
    setSelectedOptions((prevSelectedOptions) => {
      const updatedOptions = [...prevSelectedOptions];
      const questionIndex = updatedOptions.findIndex(
        (option) => option.questionId === questionId
      );

      if (questionIndex !== -1) {
        // Question already exists in selectedOptions, update the option
        updatedOptions[questionIndex] = { questionId, optionNumber };
      } else {
        // Add the question and option to selectedOptions
        updatedOptions.push({ questionId, optionNumber });
      }

      return updatedOptions;
    });
  };

//***************************************************************************** */
  // 💡 Timer useEffect: Manages the countdown
    useEffect(() => {
        if (timeLeft <= 0) {
            // Time's up! Force submission.
            if (isTimerRunning) {
                handleSubmit(null, true); // Pass a flag for forced submission
            }
            return;
        }

        // Only start the timer when questions are loaded
        if (isTimerRunning) {
            const timerId = setInterval(() => {
                setTimeLeft((prevTime) => prevTime - 1);
            }, 1000); // Decrement every 1 second

            // Cleanup function to clear the interval when component unmounts or state changes
            return () => clearInterval(timerId);
        }
    }, [timeLeft, isTimerRunning]);


    // // 💡 New useEffect to start the timer when quiz questions load
    // useEffect(() => {
    //     if (quizQuest.length > 0 && !isTimerRunning) {
    //         setIsTimerRunning(true);
    //     }
    // }, [quizQuest]);


    
// ✅ CORRECTED CODE: Include hasTakenQuiz in the dependency array and condition
    useEffect(() => {
        if (quizQuest.length > 0 && !isTimerRunning && !hasTakenQuiz) { // <-- ADDED !hasTakenQuiz
            setIsTimerRunning(true);
        }
    }, [quizQuest, hasTakenQuiz]); // <-- ADDED hasTakenQuiz to the dependency array

    // 💡 Utility function to format seconds into MM:SS
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };









  
//***************************************************************************** */

  // 💡 Modified handleSubmit to accept an optional 'isForced' flag
    const handleSubmit = async (e, isForced = false) => {
        if (e) e.preventDefault();
        
        // 💡 Stop the timer immediately upon submission
        setIsTimerRunning(false);

//******************************************************************************* */

//****************************18/11/2025*********************************8********************* */
// if (error && hasTakenQuiz) {
//     return (
//       <div className="text-center mt-5">
//         <h2>❌ Quiz Attempt Blocked ❌</h2>
//         <p className="text-danger h5">{error}</p>
//         <button 
//           className="btn btn-primary mt-3" 
//           onClick={() => navigate('/', { replace: true })}
//         >
//           Back to Login
//         </button>
//       </div>
//     );
//   }


//****************************18/11/2025*********************************8********************* */







// const handleSubmit = async (e) => {
  //   e.preventDefault();
  //************************************************Newly added 14/11/2025************** */
// Ensure userId is valid, and convert it to a number just to be safe
    // The || {} in location.state means userId might be undefined or null if navigation failed
    const finalUserId = Number(userId); // Explicitly cast to Number

    if (!finalUserId || isNaN(finalUserId)) {
        setError("User ID is missing or invalid. Cannot submit answers.");
        console.error("User ID is:", userId);
        return; // Stop submission if ID is bad//******************
    }
//************************************************Newly added 14/11/2025************** */

//************************************************Newly added 17/11/2025************** */
// Ensure a quiz is selected before submitting
    if (!selectedQuiz) {
   setError("Please select a quiz before submitting.");
      return;
    }
// ******************************Newly added 17/11/2025************** 
    try {
      let marks = 0; // Variable to store the total marks


//************************************************Newly added 17/11/2025************** */
// Convert selectedQuiz from string state to a Long/Number for the DTO
      const finalQuizId = Number(selectedQuiz);
//************************************************Newly added 17/11/2025************** */


      // Send each user answer individually to the backend for saving
      for (const userAnswer of selectedOptions) {
        const { questionId, optionNumber } = userAnswer;

        const userAnswers = {
          userId:finalUserId,// Replace with the actual user ID
          questionId: questionId,
          selectedOption: optionNumber,
          // 🛑 CRITICAL NEW LINE: Include the quizId
          quizId: finalQuizId,
        };

        console.log(userAnswers);
// // Ensure userId is valid before posting
//         if (!userId) {
//              throw new Error("User ID is missing. Cannot submit answers.");
//         }
        const response = await axios.post(
          "http://localhost:8080/api/user-answers",
          userAnswers
        );

        console.log("User answer submitted:", response.data);

        // Increment the marks if the selected option is correct
        const selectedQuestion = quizQuest.find(
          (question) => question.id === questionId
        );
        // console.log("Quest id", questionId);
        // console.log("Correct id", selectedQuestion.correctOption);
        // console.log("Quest id", selectedQuestion);
        if (selectedQuestion.correctOption === optionNumber) {
          marks += 1;
        }
      }

      setTotalMarks(marks); // Update the total marks state

      // Get the name of the quiz for the results page display
      const currentQuiz = quizList.find(q => String(q.id) === selectedQuiz);
      const quizName = currentQuiz ? currentQuiz.quizName : "Assessment";
      const totalQuestions = quizQuest.length; // Total questions attempted
      
      // 💡 REDIRECT TO RESULTS PAGE and pass state
      navigate('/user-results', {
          state: {
            
              username: username,
              totalMarks: marks,
              quizName: quizName,
              totalQuestions: totalQuestions // Pass total for accurate percentage calc
          }
      });


    } catch (error) {
      console.error("Submission Error:", error);
        setError("Failed to submit quiz. Please check backend logs for details.");
      // setError("Failed to submit quiz");
    }
  };

  // if (error) {
  //   return <div>{error}</div>;
  // }

  const distinctTechnologies = [
    ...new Set(quizList.map((quiz) => quiz.technology)),
  ];

  return (
   
    <div>
      <UserHeaderNav username={username}/>
      <div className="container">
        {/* ****************************************** */}

{/* 💡 TIMER DISPLAY */}
        <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
            {/* <h2 className="mb-0">Quiz</h2> */}
            {selectedQuiz && quizQuest.length > 0 && (
                <div 
                    className={`h4 p-2 rounded ${timeLeft < 60 ? 'bg-danger text-white' : 'bg-warning'}`}
                >
                    Time Left: **{formatTime(timeLeft)}**
                </div>
            )}
            </div>

  {/* ****************************************** */}








        <h2 className="mt-3">Quiz</h2>
        <form className="mt-3">
          <div className="mb-3">
            <label className="form-label">Select Technology:</label>
            <select
              className="form-select"
              value={selectedTechnology}
              onChange={handleTechnologyChange}
            >
              <option value="">Select</option>
              {distinctTechnologies.map((technology) => (
                <option key={technology} value={technology}>
                  {technology}
                </option>
              ))}
            </select>
          </div>
          {selectedTechnology && (
            <div className="mb-3">
              <label className="form-label">Select Quiz:</label>
              <select
                className="form-select"
                value={selectedQuiz}
                onChange={handleQuizChange}
              >
                <option value="">Select</option>
                {quizList
                  .filter((quiz) => quiz.technology === selectedTechnology)
                  .map((quiz) => (
                    <option key={quiz.id} value={quiz.id}>
                      {quiz.quizName}
                    </option>
                  ))}
              </select>
            </div>
          )}
          {selectedQuiz && quizQuest.length > 0 && !hasTakenQuiz && (
            <div>
              <h4>Quiz Questions:</h4>
              {quizQuest.map((question) => (
                <div key={question.id} className="mb-3">
                  <h4>{question.questionText}</h4>
                  <ul className="list-group">
                    <li className="list-group-item">
                      <label className="form-check-label">
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={1}
                          checked={
                            selectedOptions.find(
                              (selectedOption) =>
                                selectedOption.questionId === question.id &&
                                selectedOption.optionNumber === 1
                            ) !== undefined
                          }
                          onChange={() => handleOptionChange(question.id, 1)}
                          className="form-check-input"
                        />
                        {question.option1}
                      </label>
                    </li>
                    <li className="list-group-item">
                      <label className="form-check-label">
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={2}
                          checked={
                            selectedOptions.find(
                              (selectedOption) =>
                                selectedOption.questionId === question.id &&
                                selectedOption.optionNumber === 2
                            ) !== undefined
                          }
                          onChange={() => handleOptionChange(question.id, 2)}
                          className="form-check-input"
                        />
                        {question.option2}
                      </label>
                    </li>
                    <li className="list-group-item">
                      <label className="form-check-label">
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={3}
                          checked={
                            selectedOptions.find(
                              (selectedOption) =>
                                selectedOption.questionId === question.id &&
                                selectedOption.optionNumber === 3
                            ) !== undefined
                          }
                          onChange={() => handleOptionChange(question.id, 3)}
                          className="form-check-input"
                        />
                        {question.option3}
                      </label>
                    </li>
                    <li className="list-group-item">
                      <label className="form-check-label">
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={4}
                          checked={
                            selectedOptions.find(
                              (selectedOption) =>
                                selectedOption.questionId === question.id &&
                                selectedOption.optionNumber === 4
                            ) !== undefined
                          }
                          onChange={() => handleOptionChange(question.id, 4)}
                          className="form-check-input"
                        />
                        {question.option4}
                      </label>
                    </li>
                  </ul>
                </div>
              ))}

        


              <button
                type="submit"
                className="btn btn-primary"
                onClick={handleSubmit} // Optional: Disable submit if time runs out, though handleSubmit handles force submission
                 disabled={timeLeft <= 0}
              >
                Submit
              </button>
            </div>
          )}

          {/* *****************************updated 18/11/2025********************************************** */}
          {/* Display message if quiz is selected but already taken */}
          {selectedQuiz && hasTakenQuiz && (
            <div className="alert alert-warning mt-4">
               {/* Display the error message set in the state  */}
                    {error} 
                    <br/>
                    Please select a different quiz from the dropdown above.
                </div>
            
          )}
          {/* ****************************************updated 18/11/2025********************************************************************* */}
        </form>
        {totalMarks > 0 && (
          <div className="mt-3">
            <h4>Total Marks: {totalMarks}</h4>
          </div>
        )}
      </div>
    </div>
   
  );
};

export default QuizPage;
