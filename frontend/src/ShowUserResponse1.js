import React, { useEffect, useState } from "react";
import axios from "axios";
import { HeaderNav } from "./HeaderNav"; // Assuming HeaderNav is the Admin/Global Nav
import { useNavigate } from "react-router-dom"; // 💡 IMPORT useNavigate
import AdminLayout from "./AdminLayout"; // 💡 IMPORT AdminLayout

const ShowUserResponse1 = () => {
    // Storing the summary data (grouped by user, quiz, and technology)
    const [userSummary, setUserSummary] = useState([]);
    const [error, setError] = useState("");
    const navigate = useNavigate(); // 💡 INITIALIZE navigate

    // 💡 NEW Click Handler
    const handleRowClick = (userId, username) => {
        // Redirect to the detailed report page
        navigate(`/admin/user-report/${userId}/${username}`);
    };

    useEffect(() => {
        fetchUserSummary(); 
    }, []);

    const fetchUserSummary = async () => {
        try {
            // 🛑 API call to the dedicated summary endpoint
            const response = await axios.get(
                "http://localhost:8080/api/user-answers/summary" 
            );
            
            // This relies on the backend returning the structured DTO (QuizSummaryDto)
            setUserSummary(response.data);
            
        } catch (error) {
            console.error("Summary Fetch Error:", error.response?.data || error.message); 
            setError("Failed to fetch user summary. Ensure /api/user-answers/summary is implemented.");
        }
    };

     return (
         <AdminLayout activeLink="ShowUserResponse">
        <div>
            {/* ... JSX Header and Title */}
            
            {userSummary.length > 0 ? (
                <table className="table table-bordered table-hover">
                    {/* ... Thead ... */}
                    <tbody>
                        {userSummary.map((summary, index) => {
                            // ... percentage calculation
                            // ✅ 1. DEFINE AND CALCULATE 'percentage' HERE
                            const percentage = summary.totalQuestionsAttempted 
                                ? ((summary.correctAnswers / summary.totalQuestionsAttempted) * 100).toFixed(2)
                                : '0.00';
                            return (
                                <tr 
                                    key={`${summary.userId}-${summary.quizId}-${index}`}
                                    onClick={() => handleRowClick(summary.userId, summary.username)} // 💡 ADD onClick
                                    style={{ cursor: 'pointer' }} // Visual cue
                                > 
                                    <td>{summary.userId}</td>
                                    <td>**{summary.username}**</td>
                                    <td>{summary.technology}</td>
                                    <td>{summary.quizName}</td>
                                    <td>{summary.correctAnswers}</td>
                                    <td>{summary.totalQuestionsAttempted}</td>
                                    <td>**{percentage}%**</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            ) : (
                // ... No data found
                <p className="mt-4">No user assessment data found yet.</p>
            )}
        </div>
        </AdminLayout>
    );
};

export default ShowUserResponse1;