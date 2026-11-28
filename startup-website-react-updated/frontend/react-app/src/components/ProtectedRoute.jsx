import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // brief flash-free wait while /auth/me/ resolves
  if (!isAuthenticated) {
    return <Navigate to="/get-started" state={{ from: location.pathname + location.search }} replace />;
  }
  return children;
}
