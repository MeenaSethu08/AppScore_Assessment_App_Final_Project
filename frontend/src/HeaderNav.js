import React from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export const HeaderNav = ({ username }) => {
  const navigate = useNavigate();
  const handleLogout = () => {
    // Perform logout actions
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="collapse navbar-collapse" id="navbarNav">
        <ul className="navbar-nav">
          
            {/* 1. Add/Update: Link to the Admin Dashboard */}
          <li className="nav-item">
            <Link className="nav-link" to="/admin/dashboard">
              Admin Dashboard
            </Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/admin/add-question-route">
              Add Question
            </Link>
          </li>
          {/* <li className="nav-item">
            <Link className="nav-link" to="/user">
              Quiz Page
            </Link>
          </li> */}
          <li className="nav-item">
            <Link className="nav-link" to="/admin/show-question">
              Show Question
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/admin/generate-quiz">
              Generate Quiz
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/admin/validate-answer">
              Show User Response Quiz
            </Link>
          </li>
           {/* {/* <li className="nav-item">
            <Link className="nav-link" to="/admin/show-userSummary">
              Show User Summary
            </Link>
          </li>  */}
           <li className="nav-item">
            <Link className="nav-link" to="/admin/user-report/:userId/:userName">
              Show User Mark Details
            </Link>
          </li> 

          <li className="nav-item">
            {username && <span className="nav-link">Welcome, {username}!</span>}
          </li>
        </ul>
        <button className="btn btn-outline-light" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};
