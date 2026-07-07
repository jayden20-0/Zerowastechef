import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    // If they aren't logged in, send them to the home/login page
    return <Navigate to="/" replace />;
  }

  return children;
};