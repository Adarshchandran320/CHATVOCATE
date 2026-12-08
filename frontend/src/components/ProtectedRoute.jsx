import { Navigate, useLocation } from 'react-router-dom';
import LoadingIndicator from './LoadingIndicator';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-5">
        <LoadingIndicator label="RESTORING SESSION" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
