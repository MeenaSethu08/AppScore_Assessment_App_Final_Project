import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
// Assuming you are using Login.css or Register.css (using Login.css for consistency)
import './Register.css'; // Import the CSS file for styling 

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage(""); 
    setError("");

    try {
      const response = await axios.post("http://localhost:8080/api/users/register", {
        username: username,
        password: password,
        email: email,
        isAdmin: false,
      });

      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000); 

    } catch (err) {
      console.error("Registration error:", err);
      setError("Registration failed. Please try a different username.");
    }
  };

  return (
  <div className="login-wrapper"> 
  <div className="login-container"> 
    <div className="branded-header">
      <h1 className="company-name">Appscore Solution</h1>
      <h2 className="form-title">Register New User</h2> 
    </div>
    
        <form onSubmit={handleRegister}>
          {/* Username Input */}
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              className="form-control" 
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Password Input */}
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              className="form-control" 
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          {/* Email Input */}
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              className="form-control" 
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button 
            className="btn btn-primary" 
            type="submit" 
            // Green color for Register success
            style={{ backgroundColor: '#28a745' }} 
          >
            Register
          </button>
          
          {message && <div className="text-success" style={{ marginTop: '10px' }}>{message}</div>}
          {error && <div className="text-danger" style={{ marginTop: '10px' }}>{error}</div>}
          
          {/* Login Link */}
          <p> 
            Already have an account? <a href="/login">**Login here**</a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;