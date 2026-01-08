// UserAssessmentSummary.js (Modification)

import React from "react";
// Import useNavigate from react-router-dom
import { useNavigate } from 'react-router-dom'; 
import AdminLayout from "./AdminLayout"; // Import AdminLayout for consistent admin UI

export const UserAssessmentSummary = ({ reports }) => { // Assume reports is the data array
    const navigate = useNavigate();

    const handleRowClick = (userId, userName) => {
        // Redirect to a new detail page path, passing the User ID in the URL
        navigate(`/admin/user-report/${userId}/${userName}`);
    };

    return (
        <AdminLayout activeLink="UserAssessmentSummary">
        <div className="container">
            {/* ... title and header */}
            <table className="table">
                {/* ... Thead ... */}
                <tbody>
                    {/* Map over the aggregated summary data */}
                    {reports.map((report) => (
                        <tr 
                            key={`${report.userId}-${report.quizId}`} // Use a unique key
                            // Add click handler to the row
                            onClick={() => handleRowClick(report.userId, report.userName)}
                            style={{ cursor: 'pointer' }} // Visual hint
                        >
                            <td>{report.userId}</td>
                            <td>**{report.userName}**</td>
                            <td>{report.technology}</td>
                            <td>{report.quizName}</td>
                            <td>{report.correctAnswers}</td>
                            <td>{report.totalQuestions}</td>
                            <td>**{report.scorePercentage.toFixed(2)}%**</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        </AdminLayout>
    );
};