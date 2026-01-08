import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import UserHeaderNav from './UserHeaderNav'; // Assuming you have this component

const UserResults = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // 🛑 Get the result data from the state passed by QuizPage.js
    const { username, totalMarks, quizName, totalQuestions } = location.state || {};

    // Calculate percentage score
    const percentageScore = totalQuestions 
        ? ((totalMarks / totalQuestions) * 100).toFixed(2) 
        : 'N/A';
    
    // Check if data is missing (e.g., direct navigation to /user-results)
    if (!username || totalMarks === undefined || !quizName) {
        return (
            <div>
                <UserHeaderNav />
                <div className="container mt-5">
                    <h3>Results not found. Please attempt a quiz first.</h3>
                    <button 
                        className="btn btn-primary mt-3" 
                        onClick={() => navigate('/user')}
                    >
                        Return to Quiz Selection
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <UserHeaderNav username={username} />
            <div className="container mt-5">
                <div className="card shadow p-4 mx-auto" style={{ maxWidth: '600px' }}>
                    <h2 className="card-title text-center mb-4">
                        Quiz Completed Successfully, {username}!
                    </h2>
                    <div className="text-center">
                        <p className="lead">Quiz Name: **{quizName}**</p>
                        <h1 className="display-3 text-primary my-4">
                            {totalMarks} Marks
                        </h1>
                        <p className="h4 text-success">
                            Percentage Score: **{percentageScore}%**
                        </p>
                        <p className="text-muted">
                            (You scored {totalMarks} out of {totalQuestions} questions.)
                        </p>
                    </div>
                    
                    <button 
                        className="btn btn-secondary mt-4" 
                        onClick={() => navigate('/user')}
                    >
                        Return to Quiz Selection
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserResults;