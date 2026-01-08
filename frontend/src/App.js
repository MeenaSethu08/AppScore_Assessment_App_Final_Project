import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import AdminLogin from "./AdminLogin";
import ShowQuestions from "./ShowQuestions";
import QuizGenerator from "./QuizGenerator";
import QuizPage from "./QuizPage";
import ShowUserResponse from "./ShowUserResponse";
import Register from "./Register";
import UserResults from "./UserResults";
import ProtectedRoute from "./ProtectedRoute";
import AdminUserSummary from "./AdminUserSummary";
import UserMarkDetails from "./UserMarkDetails";
import QuizPage1 from "./QuizPage1";
import ShowUserResponse1 from "./ShowUserResponse1";
import AdminDashboard from "./AdminDashboard";
import UserDetailReport from "./UserDetailReport";
import ShowQuizAttendance from "./ShowQuizAttendance"; // 💡 IMPORT THE NEW COMPONENT
import AddQuestion from "./AddQuestion"; // 👈 IMPORT THE RENAMED COMPONENT
import { useLocation } from "react-router-dom"; 
import AdminUserSummary1 from "./AdminUserSummary1";
import { Link } from "react-router-dom";
import QuestionManagement from "./QuestionManagement";
// import QuizGenerator1 from "./QuizGenerator1";
  


// 🎯 NEW: Wrapper Component to retrieve state
const AdminDashboardRoute = () => {
    // Get the location object from React Router
    const location = useLocation();
    
    // Attempt to read 'username' from the state passed during login redirect
    const username = location.state?.username; 
    //if(!username=='admin'){
    // Pass the retrieved username (or 'Admin User' default) to AdminDashboard
    return <AdminDashboard username={username} />;

}
const App = () => {
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
         {/* <Route path="/admin" element={<AdminLogin />} /> */}
         <Route path="/admin" element={<AdminDashboard />} />
         {/* 👇 UPDATE ROUTE: Use the renamed AddQuestion component */}
{/*         <Route path="/admin/add-question-route" element={<AddQuestion />} /> */}

 <Route path="/admin/add-question-route" element={<QuestionManagement/>} />
        {/* <Route path="/admin/add-question-route" element={<AdminLogin />} /> */}
         {/* <Route path="/admin/user-report/:userId/:quizId" element={<UserDetailReport />} /> */}
     {/* // The link in AdminUserSummary1 uses /admin/user-report/:userId/:quizId  */}
{/* <Link to={`/admin/user-report/${row.userId}/${row.quizId}`}></Link> */}
        <Route path="/register" element={<Register />} />
        <Route path="/user" element={<QuizPage1 />} />
      
        {/* 💡 ADD THE NEW RESULTS ROUTE */}

        <Route path="/user-results" element={<UserResults />} />
        <Route path="/admin/show-question" element={<ShowQuestions />} />
        <Route path="/admin/generate-quiz" element={<QuizGenerator />} />
         {/* <Route path="/admin/validate-answer" element={<ShowUserResponse1 />} />  */}
         {/* 💡 UPDATE THIS ROUTE */}
        {/* Change endpoint to point to the new ShowQuizAttendance component */}
        <Route path="/admin/validate-answer" element={<ShowQuizAttendance />} />

         {/* 1. Admin Landing Page / Dashboard */}
         <Route 
          path="/admin/dashboard" 
          element={<AdminDashboardRoute />} 
        />
       
           {/* 💡 ADD THE NEW RESULTS ROUTE  FOR CHECKING*/}
            {/* 💡 ROUTE 1: Consolidated Summary (The table view) */}
          <Route path="/admin/show-userSummary" element={<AdminUserSummary />} /> 
          {/* <Route path="/admin/user/:userId/details" element={<UserMarkDetails />} />  */}

          {/* 💡 NEW ROUTE for the details page */}
<Route path="/admin/user-report/:userId/:quizId" element={<UserDetailReport />} />

       
      </Routes>
    </Router>
  );
};

export default App;
