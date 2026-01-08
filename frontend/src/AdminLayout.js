// src/components/AdminLayout.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import './AdminLayout.css'; 

const AdminLayout = ({ children, activeLink, username }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Perform logout actions
        navigate("/");
    };

    return (
        <div className="admin-layout">
            {/* Sidebar Navigation */}
            <div className="admin-sidebar">
                <div className="sidebar-header">
                    <span className="logo-icon">💡</span>
                    <h5>Appscore_Assessment</h5>
                </div>
                <nav className="sidebar-nav">
                    {/* 1. Admin Dashboard */}
                    <Link to="/admin/dashboard" className={`nav-item ${activeLink === 'dashboard' ? 'active' : ''}`}>
                        <span className="icon">📊</span>
                        Dashboard
                    </Link>
                    
                    {/* 2. Add Question (from /admin/add-question-route) */}
                    <Link to="/admin/add-question-route" className={`nav-item ${activeLink === 'add-question' ? 'active' : ''}`}>
                        <span className="icon">📝</span>
                        Add Question
                    </Link>
                    
                    {/* 3. Show Question (from /admin/show-question) */}
                    <Link to="/admin/show-question" className={`nav-item ${activeLink === 'show-questions' ? 'active' : ''}`}>
                        <span className="icon">❓</span>
                        Show Questions
                    </Link>
                    
                    {/* 4. Generate Quiz (from /admin/generate-quiz) */}
                    <Link to="/admin/generate-quiz" className={`nav-item ${activeLink === 'generate-quiz' ? 'active' : ''}`}>
                        <span className="icon">🧪</span>
                        Generate Quiz
                    </Link>

                    {/* 5. Show User Response Quiz (from /admin/validate-answer - ShowQuizAttendance) */}
                    <Link to="/admin/validate-answer" className={`nav-item ${activeLink === 'validate-answer' ? 'active' : ''}`}>
                        <span className="icon">✅</span>
                        Validate Responses
                    </Link>
                    
                    {/* 6. Show User Mark Details (from /admin/user-report/:userId/:userName) 
                        Note: This route often requires params, so linking to the summary is usually better */}
                    <Link to="/admin/show-userSummary" className={`nav-item ${activeLink === 'user-summary' ? 'active' : ''}`}>
                        <span className="icon">📄</span>
                        User Reports
                    </Link>

                    {/* Placeholder for Profile / Settings - Optional */}
                    <div className="nav-item disabled">
                        <span className="icon">⚙️</span>
                        Settings (WIP)
                    </div>
                </nav>
                <div className="signout-section">
                    <button onClick={handleLogout} className="signout-btn">
                        <span className="icon">🚪</span>
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content Area (Rest of the layout remains the same) */}
            <div className="admin-main-content">
                <header className="admin-header">
                    <div className="header-search">
                        <input type="text" placeholder="Search assessments..." />
                    </div>
                    <div className="user-info">
                        <span className="user-name">{username || 'Admin User'}</span>
                        <span className="user-role">Admin</span>
                        <div className="user-avatar"></div>
                    </div>
                </header>
                <div className="content-body">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;