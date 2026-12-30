import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { HOME, type UserRole } from './session';
import { useAuth } from './useAuth';

/** Protection d'affichage seulement : la vraie sécurité est dans les guards NestJS. */
export function RequireRole({ roles }: { roles: UserRole[] }) {
  const user = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />;
  return <Outlet />;
}
