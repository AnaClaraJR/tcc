import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../contexts/AuthContext';

export function RequireAdmin() {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <div className="p-8 text-center">Verificando acesso...</div>;
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
