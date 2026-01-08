import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import UserHeaderNav from "./UserHeaderNav"; 

const UserResults = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Destructure totalQuestions along with other state variables
    const { totalMarks, username, quizName, totalQuestions } = location.state || {};

    // Handle case where state is missing (e.g., user tried to navigate directly)
    if (!totalMarks || !username || !quizName) {
        // Redirect to the quiz page if results data is missing
        return (
            <div className="container mt-5">
                <h2>Error</h2>
                <p>Could not load quiz results. Please return to the quiz selection page.</p>
                <button className="btn btn-primary" onClick={() => navigate('/user')}>
                    Go to Quiz Page
                </button>
            </div>
        );
    }
    
    // Calculate percentage using the actual totalQuestions count
    const percentage = (totalQuestions > 0 ? (totalMarks / totalQuestions) * 100 : 0).toFixed(2);
    
    const resultText = totalMarks > (totalQuestions / 2) ? "Congratulations! You Passed." : "You may want to try again.";
    const resultClass = totalMarks > (totalQuestions / 2) ? "text-success" : "text-danger";


    return (
        <div>
            <UserHeaderNav username={username} />
            <div className="container mt-5 text-center">
                <h2 className="fw-bold">{quizName} Results</h2>
                <div className="card shadow p-5 mx-auto mt-4" style={{ maxWidth: '500px', borderRadius: '20px' }}>
                    <h3 className={`card-title mb-4 ${resultClass}`}>{resultText}</h3>
                    
                    <p className="lead fw-light">Total Questions Answered:</p>
                    <h1 className="display-6 fw-bold text-dark">{totalQuestions}</h1>
                    
                    <p className="lead fw-light mt-3">Your Score:</p>
                    <h1 className="display-4 text-primary">{totalMarks} / {totalQuestions}</h1>
                    
                    <hr className="my-4"/>
                    
                    <p className="h4 fw-bold text-secondary">Percentage Score: {percentage}%</p>
                    
                    <button 
                        className="btn btn-secondary mt-4 fw-bold py-2" 
                        onClick={() => navigate('/user', { state: { username: username } })}
                    >
                        Return to Quiz Selection
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserResults;