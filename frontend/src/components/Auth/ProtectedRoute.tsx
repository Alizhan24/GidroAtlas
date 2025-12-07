import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireExpert?: boolean;
}

export function ProtectedRoute({ children, requireExpert = false }: ProtectedRouteProps) {
  const { isAuthenticated, isExpert } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireExpert && !isExpert) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

