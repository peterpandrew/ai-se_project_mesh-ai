import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

type ReturnLocation = {
  pathname?: string;
  search?: string;
  hash?: string;
};

type PublicRouteState = {
  from?: ReturnLocation;
};

export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  const from = (location.state as PublicRouteState | null)?.from;
  const destination =
    from?.pathname &&
    from.pathname.startsWith('/') &&
    !from.pathname.startsWith('//') &&
    from.pathname !== '/login' &&
    from.pathname !== '/register'
      ? {
          pathname: from.pathname,
          search: from.search,
          hash: from.hash,
        }
      : '/knowledge';

  return isAuthenticated ? (
    <Navigate to={destination} replace />
  ) : (
    <Outlet />
  );
}
