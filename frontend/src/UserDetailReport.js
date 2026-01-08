// src/pages/UserDetailReport.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout'; // Assuming the path is correct

function UserDetailReport() {
    // 1. Get the parameters from the URL
    const { userId, quizId } = useParams(); 
    const navigate = useNavigate();

    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [headerInfo, setHeaderInfo] = useState({ username: 'Loading...', quizName: 'Loading...' });

    useEffect(() => {
        // 2. Define the API call to fetch detailed report
        const fetchDetailReport = async () => {
            setLoading(true);
            setError(null);
            
            try {
                // VERIFY this API endpoint matches your Spring Boot controller:
                const API_URL = `http://localhost:8080/api/user-answers/admin/user-report/${userId}/${quizId}`;
                
                const response = await axios.get(API_URL);
                
                if (response.data && response.data.length > 0) {
                    setReportData(response.data);
                    
                    // Extract header info from the first object
                    setHeaderInfo({
                        username: response.data[0].username || `User ${userId}`, 
                        quizName: response.data[0].quizName || `Quiz ${quizId}`
                    });
                } else {
                    setError("No detailed answers found for this quiz attempt.");
                }

            } catch (err) {
                console.error("Failed to fetch detailed report:", err);
                setError("Failed to load quiz report details. Check the API URL or server logs.");
            } finally {
                setLoading(false);
            }
        };

        if (userId && quizId) {
            fetchDetailReport();
        } else {
            setError("Invalid report URL. Missing User ID or Quiz ID.");
            setLoading(false);
        }
    }, [userId, quizId]);

    // Helper function to determine the row class for visual feedback
    // const getRowClass = (isCorrect) => {
    //     return isCorrect ? 'table-success' : 'table-danger';
    // };
const getRowClass = (isCorrect) => {
    // 1. CHANGE: parameter name does not matter here, but consistency is good
    return isCorrect ? 'table-success' : 'table-danger';
};
    // -----------------------------------------------------------
    // --- Render Guards (Loading and Error States) ---
    // -----------------------------------------------------------

    if (loading) return (
        <AdminLayout activeLink="user-summary">
            <div className="alert alert-info mt-4">Loading detailed report for User {userId}, Quiz {quizId}...</div>
        </AdminLayout>
    );
    
    if (error) return (
        <AdminLayout activeLink="user-summary">
            <div className="alert alert-danger mt-4">
                <strong>Error:</strong> {error}
            </div>
            <button 
                onClick={() => navigate('/admin/show-userSummary')} 
                className="btn btn-secondary mt-3"
            >
                ← Back to Summary
            </button>
        </AdminLayout>
    );

    // -----------------------------------------------------------
    // --- Main Render (Success State) ---
    // -----------------------------------------------------------
    
    return (
        <AdminLayout activeLink="user-summary">
            <div className="container-fluid mt-4">
                {/* Header using fetched data */}
                <h2 className="mb-3 fw-bold">Detailed Quiz Report</h2>
                <button 
                    onClick={() => navigate('/admin/show-userSummary')} 
                    className="btn btn-sm btn-outline-secondary mb-3"
                >
                    &larr; Back to Summary
                </button>
                
                <div className="card shadow-sm mb-4">
                    <div className="card-body">
                        <h4 className="card-title mb-3 border-bottom pb-2">Attempt Details</h4>
                        <div className="row">
                            <div className="col-md-6">
                                <p className="card-text">
                                    👤 **User:** <span className="fw-bold text-primary">{headerInfo.username}</span>
                                </p>
                            </div>
                            <div className="col-md-6">
                                <p className="card-text">
                                    📋 **Quiz:** <span className="fw-bold text-info">{headerInfo.quizName}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table for Question-by-Question Details */}
                <div className="table-responsive shadow rounded">
                    <table className="table table-bordered table-hover mb-0">
                        <thead className="table-dark">
                            <tr>
                                <th style={{ width: '5%' }}>#</th>
                                <th style={{ width: '45%' }}>Question Text</th>
                                <th style={{ width: '20%' }}>User Answer</th>
                                <th style={{ width: '20%' }}>Correct Answer</th>
                                <th style={{ width: '10%' }}>Result</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map((item, index) => (
                                <tr key={index} className={getRowClass(item.isCorrect)}>
                                    <td>{index + 1}</td>
                                    <td>{item.questionText}</td>
                                    <td>
                                        <span className={`fw-medium ${item.correct ? 'text-success' : 'text-danger'}`}>
                                            {item.selectedOptionText || 'No Answer'}
                                        </span>
                                    </td>
                                    <td>{item.correctOptionText}</td>
                                    <td>
                                        {item.correct 
                                                        ? <span className="badge bg-success">Correct</span>
                                                        : <span className="badge bg-danger">Incorrect</span>
                                                    }
                                                </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}

export default UserDetailReport;