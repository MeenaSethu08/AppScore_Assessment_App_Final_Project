import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom'; // Assuming you use React Router

function UserMarkDetails() {
    // 1. Get the userId from the URL (e.g., from a route like /admin/user/:userId/details)
    const { userId } = useParams(); 
    
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 2. Fetch the specific user's summary data
    useEffect(() => {
        if (!userId) {
            setLoading(false);
            setError("User ID is missing.");
            return;
        }

        // The URL path matches the new Spring Boot endpoint: /api/user-answers/summary/{userId}
        axios.get(`http://localhost:8080/api/user-answers/summary/${userId}`)
            .then(response => {
                setUserData(response.data);
                setLoading(false);
            })
            .catch(err => {
                setError("Error fetching user data. Check if the user ID is valid.");
                setLoading(false);
            });
    }, [userId]); // Re-run effect if userId changes

    if (loading) return <div>Loading user details...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!userData) return <div>No data found for this user.</div>;

    const percentage = userData.totalQuestions > 0 
        ? ((userData.totalMarks / userData.totalQuestions) * 100).toFixed(0)
        : 0;

    return (
        <div className="user-details-container">
            <h2>User Quiz Details: {userData.username}</h2>
            
            {/* Consolidated Marks Details */}
            <div className="score-card">
                <p><strong>Total Questions Attempted:</strong> {userData.totalQuestions}</p>
                <p><strong>Correct Answers (Marks):</strong> {userData.totalMarks}</p>
                <p><strong>Percentage Score:</strong> {percentage}%</p>
                <p><strong>User ID:</strong> {userData.userId}</p>
            </div>

            <hr />

            <h3>Answer Breakdown</h3>
            
            {/* Detailed Question Breakdown (The 'questions' array) */}
            {userData.questions && userData.questions.length > 0 ? (
                <ol className="question-list">
                    {userData.questions.map((q, index) => (
                        <li key={index} className={q.isCorrect ? 'correct' : 'incorrect'}>
                            <p><strong>Q:</strong> {q.questionText}</p>
                            <p><strong>Your Answer:</strong> Option {q.selectedOption}</p>
                            <p><strong>Correct Answer:</strong> Option {q.correctOption}</p>
                            <p style={{ fontWeight: 'bold', color: q.isCorrect ? 'green' : 'red' }}>
                                Status: {q.isCorrect ? 'Correct' : 'Incorrect'}
                            </p>
                        </li>
                    ))}
                </ol>
            ) : (
                <p>This user has not submitted any detailed answers.</p>
            )}
        </div>
    );
}

export default UserMarkDetails;