// src/components/AdminDashboard.js

import React from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
// import AdminLayout from './AdminLayout'; 
import './AdminDashboard.css'; // Ensure this CSS file exists and has card styles

// Helper component for the Admin Control Panel Cards
const ControlCard = ({ icon, title, description, link }) => (
    <div className="control-card">
        <Link to={link} className="card-link-wrapper">
            <div className="card-icon" style={{ fontSize: '30px', marginBottom: '10px' }}>
                {icon}
            </div>
            <h4>{title}</h4>
            <p>{description}</p>
        </Link>
    </div>
);

// We need to accept 'props' to pass 'username' down, fixing the 'no-undef' error.
const AdminDashboard = (props) => { 
    // Safely define username
    const username = props.username || 'Admin User'; 
// 🎯 INITIALIZE THE HOOK
    const navigate = useNavigate(); 
    
    // 🎯 CREATE THE LOGOUT HANDLER FUNCTION
    const handleLogout = () => {
        // 1. Perform any necessary cleanup (e.g., clearing auth tokens)
        console.log("Logging out...");
        
        // 2. Redirect to the Login page
        navigate("/"); 
    };
    return (
        // 1. Keep the AdminLayout wrapper for the sidebar and header
        // <AdminLayout activeLink="dashboard" username={username}>
            <div className="dashboard-content-area p-4">
                
                {/* Header that appears above the cards */}
                <h2 className="admin-page-header">Admin Control Panel</h2>
                
                {/* 2. Implement the Card View Structure */}
                <div className="admin-cards-grid">
                    
                    <ControlCard
                        icon="➕"
                        title="Manage Questions"
                        description="Create, Read, Update, and Delete individual assessment questions."
                        link="/admin/add-question-route"
                    />
                    
                    <ControlCard
                        icon="🕒"
                        title="Create Assessments"
                        description="Combine questions into a complete test structure."
                        link="/admin/generate-quiz"
                    />

                    <ControlCard
                        icon="📋"
                        title="View Reports"
                        description="See user results, scores, validate quiz responses, and generate simple reports."
                        link="/admin/show-userSummary"
                    />
                    
                    {/* Placeholder Logout Card/Button */}
                   {/* Corrected Logout Button Implementation */}
                <div className="logout-card">
                    {/* 🎯 CALL the handleLogout function on click */}
                    <button onClick={handleLogout} className="btn btn-danger">
                        Logout
                    </button>
                </div>

                </div>
                
            </div>
        // </AdminLayout>
    );
};

export default AdminDashboard;