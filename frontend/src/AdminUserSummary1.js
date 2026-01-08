import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import { Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';

function AdminUserSummary1() {
    const [summaryData, setSummaryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('http://localhost:8080/api/user-answers/summary')
        .then(response => {
            setSummaryData(response.data);
            setLoading(false);
        })
        .catch(err => setLoading(false));
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <AdminLayout activeLink="AdminUserSummary">
        <div className="container mt-4">
            <h2 className="mb-4">🏆 Consolidated User Quiz Reports</h2>
            
            <table className="table table-bordered table-hover shadow-sm">
                <thead className="table-dark">
                    <tr>
                        <th>Username</th>
                        <th>Quiz Name</th> {/* 💡 Added Quiz Name */}
                        <th>Total Questions</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {summaryData.map((row, index) => (
                        <tr key={index}>
                            <td>{row.username}</td>
                            <td><span className="badge bg-info text-dark">{row.quizName}</span></td>
                            <td>{row.totalQuestionsAttempted}</td>
                            <td>{row.correctAnswers} / {row.totalQuestionsAttempted}</td>
                            <td>
                                {row.totalQuestionsAttempted > 0 
                                    ? ((row.correctAnswers / row.totalQuestionsAttempted) * 100).toFixed(0) + '%'
                                    : '0%'}
                            </td>
                            <td>
                               
                                <Link 
                                    to={`/admin/user-report/${row.userId}/${row.quizId}`} 
                                    className="btn btn-sm btn-primary"
                                >
                                    View Report
                                </Link>
                                                        </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        </AdminLayout>
    );
}

export default AdminUserSummary1;