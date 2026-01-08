import React, { useEffect, useState } from "react";
import axios from "axios";
// import { HeaderNav } from "./HeaderNav"; // Uncomment if you use a navigation bar component
import AdminLayout from "./AdminLayout";

const ShowQuizAttendance = () => {
    const [quizAttendance, setQuizAttendance] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizAttendance();
    }, []);

    const fetchQuizAttendance = async () => {
        try {
            // 🛑 Call the new backend endpoint created in Part 1
            const response = await axios.get(
                "http://localhost:8080/api/user-answers/quiz-attendance"
            );
            setQuizAttendance(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching quiz attendance:", error);
            setError("Failed to load quiz attendance data.");
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="container mt-5">Loading attendance data...</div>;
    }

    return (
        <AdminLayout activeLink="ShowQuizAttendance">
        <div className="container mt-4">
            {/* <HeaderNav role="ADMIN" /> */}
            <h2 className="mb-4">Quiz Attendance Summary</h2>
            <p>Shows how many unique users have attempted each quiz.</p>

            {error && <div className="alert alert-danger">{error}</div>}

            {quizAttendance.length > 0 ? (
                <table className="table table-striped table-bordered table-hover shadow-sm">
                    <thead className="table-dark">
                        <tr>
                            <th>Technology</th>
                            <th>Quiz Name</th>
                            <th className="text-center">Total Users Attempted</th>
                        </tr>
                    </thead>
                    <tbody>
                        {quizAttendance.map((quiz, index) => (
                            <tr key={quiz.quizId || index}>
                                <td>{quiz.technology}</td>
                                <td>{quiz.quizName}</td>
                                {/* Display the count boldly in the center */}
                                <td className="text-center" style={{ fontSize: '1.2em', fontWeight: 'bold' }}>
                                    {quiz.totalUsersAttempted}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                !error && <p className="alert alert-info mt-4">No quiz attempts found yet.</p>
            )}
        </div>
        </AdminLayout>  
    );
};

export default ShowQuizAttendance;