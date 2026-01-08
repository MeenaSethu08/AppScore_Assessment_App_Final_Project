// src/pages/AdminUserSummary.jsx

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios'; 
import { Link, useNavigate } from 'react-router-dom'; // Using useNavigate instead of useParams since it's a summary page

// --- Import Layout Components (Adjust path as necessary) ---
import AdminLayout from './AdminLayout';
// Assuming ConfirmationModal and DetailedReport components exist or are mocked as below

// ----------------------------------------------------------------------
// --- Main Admin Summary Component ---
// ----------------------------------------------------------------------

function AdminUserSummary() {
    const [summaryData, setSummaryData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate(); // Used for navigating to detail reports (if needed)
    
    const [deleteCandidate, setDeleteCandidate] = useState(null);
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
    
    // State for filtering
    const [selectedTechnology, setSelectedTechnology] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All'); 
    const [availableTechnologies, setAvailableTechnologies] = useState([]);
    
    const availableDifficulties = ['All', 'Basic', 'Intermediate', 'Advanced', 'Unknown'];
    
    const getUniqueTechnologies = (data) => {
        const techs = new Set(['All']);
        data.forEach(row => {
            if (row.technology) techs.add(row.technology);
        });
        setAvailableTechnologies(Array.from(techs).sort());
    };

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Replace with your actual API endpoint
            const response = await axios.get('http://localhost:8080/api/user-answers/summary'); 
            const data = response.data;
            
            setSummaryData(data);
            getUniqueTechnologies(data); 
        } catch (err) {
            console.error("Error fetching user summary data:", err);
            setError("Failed to load user summary. Check backend connection.");
            setSummaryData([]);
        } finally {
            setLoading(false);
        }
    }, []); 

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    const getFilteredData = () => {
        return summaryData.filter(row => {
            
            // 1. TECHNOLOGY FILTER
            const technologyMatch = selectedTechnology === 'All' || 
                (row.technology && row.technology === selectedTechnology);
            if (!technologyMatch) return false;

            // 2. DIFFICULTY FILTER (Client-Side Logic with Inferred Fallback)
            const rowDifficulty = (row.difficulty_level || '').toLowerCase();
            const selectedDiffLower = selectedDifficulty.toLowerCase();
            const quizNameLower = row.quizName ? row.quizName.toLowerCase() : '';
            
            let difficultyMatch = selectedDifficulty === 'All' || (rowDifficulty === selectedDiffLower);
            
            // Inferred check if actual difficulty is missing
            if (!difficultyMatch && rowDifficulty === '' && selectedDiffLower !== 'unknown') {
                difficultyMatch = quizNameLower.includes(selectedDiffLower);
            }
            
            // Check for 'Unknown' (No explicit difficulty and no basic/intermediate/advanced in name)
            if (selectedDiffLower === 'unknown') {
                difficultyMatch = (rowDifficulty === '' || rowDifficulty === 'unknown') && 
                    !quizNameLower.includes('basic') && 
                    !quizNameLower.includes('intermediate') && 
                    !quizNameLower.includes('advanced');
            }

            return difficultyMatch;
        });
    };
    
    const displayedData = getFilteredData();

    const handleDeleteConfirm = async () => {
        if (!deleteCandidate) return;

        const { userId, quizId } = deleteCandidate;
        setDeleteCandidate(null); 

        try {
            // Use the correct DELETE endpoint shown in your error screenshot: /api/user-answers/delete/userId/quizId
            await axios.delete(`http://localhost:8080/api/user-answers/delete/${userId}/${quizId}`);
            
            setStatusMessage({ 
                type: 'success', 
                text: `Successfully deleted attempt for User ${userId} on Quiz ${quizId}.`
            });
            fetchSummary(); // Refresh the data table

        } catch (err) {
            console.error("Error deleting quiz attempt:", err);
            setStatusMessage({ 
                type: 'danger', 
                text: `Failed to delete attempt. Check backend logs for /api/user-answers/delete/${userId}/${quizId}`
            });
        }
    };

    const handleOpenDeleteModal = (userId, quizId) => {
        setDeleteCandidate({ userId, quizId });
        setStatusMessage({ type: '', text: '' }); 
    }

    const handleViewReport = (userId, quizId) => {
        // Use navigate to go to the detailed report page
        // This URL matches the one implied by your AdminLayout links
        navigate(`/admin/user-report/${userId}/${quizId}`);
    };


    if (loading) return (
        <AdminLayout activeLink="user-summary">
            <div className="d-flex justify-content-center align-items-center bg-white p-5 rounded shadow" style={{ height: '200px' }}>
                <div className="spinner-border text-primary me-3" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <div className="text-secondary">Loading Report Data from API...</div>
            </div>
        </AdminLayout>
    );

    return (
        // Ensure this prop matches the link to highlight the correct sidebar item
        <AdminLayout activeLink="user-summary"> 
            <div className="container-fluid mt-4"> 
                <h2 className="h3 fw-bold mb-4 text-dark d-flex align-items-center">
                    <span role="img" aria-label="trophy" className="me-2">🏆</span> Consolidated User Quiz Reports
                </h2>

                {/* Filter Controls */}
                <div className="row g-3 mb-4 p-3 bg-white rounded shadow-sm">
                    <div className="col-md-3"> 
                        <label htmlFor="technologyFilter" className="form-label fw-semibold">Filter by Technology</label>
                        <select 
                            id="technologyFilter"
                            className="form-select shadow-sm"
                            value={selectedTechnology}
                            onChange={(e) => setSelectedTechnology(e.target.value)}
                        >
                            {availableTechnologies.map(tech => (
                                <option key={tech} value={tech}>{tech}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-3"> 
                        <label htmlFor="difficultyFilter" className="form-label fw-semibold">Filter by Level (Client-Side)</label>
                        <select 
                            id="difficultyFilter"
                            className="form-select shadow-sm"
                            value={selectedDifficulty}
                            onChange={(e) => setSelectedDifficulty(e.target.value)}
                        >
                            {availableDifficulties.map(diff => (
                                <option key={diff} value={diff}>{diff}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Status Messages */}
                {(error || statusMessage.text) && (
                    <div className={`alert alert-${error ? 'danger' : statusMessage.type} shadow-sm`} role="alert">
                        <strong className="font-weight-bold">{error ? 'API Error:' : 'Status:'}</strong>
                        <span className="ms-2">{error || statusMessage.text}</span>
                    </div>
                )}
                
                <div className="table-responsive rounded shadow-lg overflow-hidden">
                    <table className="table table-striped table-hover table-bordered mb-0"
                        style={{ tableLayout: 'fixed' }} 
                    >
                        {/* --- FIXED TABLE HEADER --- */}
                        <thead className="bg-primary text-white">
                            <tr>
                                <th scope="col" className="p-3 text-start small" style={{ width: '15%' }}>Username (ID)</th> 
                                <th scope="col" className="p-3 text-start small" style={{ width: '22%' }}>Quiz Name</th>
                                <th scope="col" className="p-3 text-start small" style={{ width: '13%' }}>Technology</th>
                                <th scope="col" className="p-3 text-start small" style={{ width: '15%' }}>Difficulty Level</th>
                                <th scope="col" className="p-3 text-center small" style={{ width: '8%' }}>Score</th>
                                <th scope="col" className="p-3 text-center small" style={{ width: '10%' }}>Percentage</th>
                                <th scope="col" className="p-3 text-center small" style={{ width: '17%' }}>Actions</th> 
                            </tr>
                        </thead>
                        <tbody>
                            {displayedData.length === 0 ? ( 
                                <tr>
                                    <td colSpan="7" className="text-center text-muted p-4">
                                        No unique quiz attempts found matching the current filters.
                                    </td>
                                </tr>
                            ) : (
                                displayedData.map((row) => { 
                                    const totalAttempted = row.totalQuestionsAttempted || 0;
                                    const correct = row.correctAnswers || 0;
                                    const percentage = totalAttempted > 0 
                                        ? ((correct / totalAttempted) * 100).toFixed(0) 
                                        : '0';
                                    
                                    // Logic to infer level and set badge styles (as seen in your screenshot)
                                    const rowDifficultyValue = (row.difficulty_level || '').toLowerCase();
                                    const quizNameLower = row.quizName ? row.quizName.toLowerCase() : '';
                                    
                                    let difficultyDisplay = row.difficulty_level || 'Unknown'; 
                                    let difficultyClass = 'bg-secondary';
                                    let effectiveLevel = rowDifficultyValue;
                                    
                                    if (effectiveLevel === '') {
                                        if (quizNameLower.includes('advanced')) {
                                            effectiveLevel = 'advanced';
                                            difficultyDisplay = 'Advanced (Inferred)'; 
                                        } else if (quizNameLower.includes('intermediate')) {
                                            effectiveLevel = 'intermediate';
                                            difficultyDisplay = 'Intermediate (Inferred)';
                                        } else if (quizNameLower.includes('basic')) {
                                            effectiveLevel = 'basic';
                                            difficultyDisplay = 'Basic (Inferred)';
                                        }
                                    }
                                    
                                    if (effectiveLevel.includes('advanced')) {
                                        difficultyClass = 'bg-danger';
                                    } else if (effectiveLevel.includes('intermediate')) {
                                        difficultyClass = 'bg-warning text-dark';
                                    } else if (effectiveLevel.includes('basic')) {
                                        difficultyClass = 'bg-success';
                                    }
                                    
                                    return (
                                        <tr key={row.userId + '-' + row.quizId}>
                                            <td className="p-3 align-middle">
                                                <div className="fw-medium text-dark">{row.username}</div>
                                                <div className="small text-muted text-break">ID: {row.userId}</div> 
                                            </td>
                                            <td className="p-3 align-middle">
                                                <span className="badge bg-info text-dark rounded-pill py-2 px-3">
                                                    {row.quizName}
                                                </span>
                                            </td>
                                            <td className="p-3 align-middle text-muted small">
                                                {row.technology || 'N/A'}
                                            </td>
                                            <td className="p-3 align-middle">
                                                <span className={`badge rounded-pill ${difficultyClass} py-2 px-3 text-white`}>
                                                    {difficultyDisplay} 
                                                </span>
                                            </td>
                                            <td className="p-3 align-middle text-center fw-medium">
                                                {correct} / {totalAttempted}
                                            </td>
                                            <td className="p-3 align-middle text-center fw-bold">
                                                <span className={percentage >= 70 ? 'text-success' : 'text-danger'}>
                                                    {percentage}%
                                                </span>
                                            </td>
                                            <td className="p-3 align-middle text-center">
                                                <div className="d-flex justify-content-center gap-2" style={{ whiteSpace: 'nowrap' }}>
                                                    <button 
                                                        className="btn btn-sm btn-primary shadow-sm"
                                                        onClick={() => handleViewReport(row.userId, row.quizId)}
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger shadow-sm"
                                                        onClick={() => handleOpenDeleteModal(row.userId, row.quizId)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            {/* Confirmation Modal - Use your actual component here */}
            {/* If you are using the mock, ensure the mock is defined correctly */}
            {/* <ConfirmationModal 
                isOpen={!!deleteCandidate}
                ...
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteCandidate(null)}
            /> */}
        </AdminLayout>
    );
}

export default AdminUserSummary;

// 8807733287
// 6369283410