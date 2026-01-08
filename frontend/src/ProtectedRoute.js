
// ProtectedRoute.js
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, requiredRole }) => {
  const role = localStorage.getItem("role");

  if (!role) return <Navigate to="/login" />;
  if (role !== requiredRole) return <Navigate to="/login" />;

  return children;
};

export default ProtectedRoute;
