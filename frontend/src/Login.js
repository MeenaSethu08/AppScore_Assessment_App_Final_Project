import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import './Login.css'; // Import the CSS file for styling

const Login = () => {
  const[userid,setUserId]=useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8080/login", {
        username: username,
        password: password,
      });
// 🛑 FIX: Destructure the required fields: 'role', 'userId', and 'user' 
        const { role, userId, user } = response.data;
      // const role = response.data;
      console.log(role);
      
      // Handle the role based on the response
      if (role === "admin") {
        // navigate("/admin");
        navigate("/admin/dashboard", { state: { username: username } });
      } else if (role === "user") {
        // Redirect to the user page
        // navigate("/user", { state: { username: username } });
       //  navigate("/user", { state: { username: username,userId: userid } });
        // navigate("/user");
        // Assuming userId is obtained from the backend response as a number or string
navigate("/user", { state: { username: user.username, userId: userId } });
        setError("User logged");
      } else {
        setError("Invalid credentials");
      }
    } catch (error) {
      setError("Failed to log in");
    }
  };

  return (
    <div className="login-wrapper"> {/* 🎯 Use the wrapper for centering */}
        <div className="login-container"> {/* 🎯 Use the container for the box */}
   <div className="branded-header">
              <h1 className="company-name">Appscore Solution</h1>
              <h2 className="form-title">Login</h2> 
          </div>
      {/* <h2>Login</h2> */}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            className="form-control"
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            className="form-control"
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" type="submit">
          Log In
        </button>
        {error && <div className="text-danger">{error}</div>}
         {/* 💡 ADD A LINK TO THE REGISTER PAGE */}
      <p style={{ marginTop: '20px' }}>
          Don't have an account? <a href="/register">**Register here**</a>
      </p>
      </form>
    
      
     
    </div>
    </div>
  );
};

export default Login;
