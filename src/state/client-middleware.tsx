import { ReactNode, useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { publicRoutes } from '@/constant/auth-public-routes';
import { useGetAccount } from '@/modules/profile/hooks/use-account';

/**
 * useAuthState Hook
 *
 * A custom hook that provides authentication state with mounting status tracking.
 * It synchronizes with the global auth store and ensures components can detect
 * when auth state is fully loaded.
 *
 * @returns {AuthState} An object containing authentication status information
 *   - isMounted: Whether the auth state has been initialized
 *   - isAuthenticated: Whether the user is authenticated
 *
 * @example
 * const { isMounted, isAuthenticated } = useAuthState();
 *
 * if (!isMounted) {
 *   return <LoadingSpinner />;
 * }
 *
 * return isAuthenticated ? <AuthenticatedApp /> : <UnauthenticatedApp />;
 */

export const useAuthState = () => {
  const { data: user, isLoading, isSuccess, isError, isFetched } = useGetAccount();
  const { setUser, isAuthenticated: isLocalAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isSuccess && user) {
      setUser(user);
    }
    if (isError) {
      useAuthStore.getState().logout();
    }
  }, [isSuccess, isError, user, setUser]);

  const isAuthLoading = !isMounted || isLoading || !isFetched;
  const isAuthenticated = isSuccess;

  return {
    isAuthLoading,
    isAuthenticated,
  };
};

interface ClientMiddlewareProps {
  children: ReactNode;
}

export const ClientMiddleware: React.FC<ClientMiddlewareProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const { isAuthLoading, isAuthenticated } = useAuthState();
  const isPublicRoute = publicRoutes.includes(currentPath);

  const urlParams = new URLSearchParams(location.search);
  const isSSOCallback = !!(urlParams.get('code') && urlParams.get('state'));

  useEffect(() => {
    if (isSSOCallback || isAuthLoading) {
      return;
    }

    if (!isAuthenticated && !isPublicRoute) {
      navigate('/login', { replace: true });
    } else if (isAuthenticated && currentPath === '/login') {
      navigate('/vibebuilder', { replace: true });
    }
  }, [isAuthenticated, isAuthLoading, isPublicRoute, isSSOCallback, navigate, currentPath]);

  if (isSSOCallback) {
    return <>{children}</>;
  }

  if (isAuthLoading) {
    // We must use a direct import of LoadingOverlay if not already imported at top level
    return <div className="h-screen w-screen flex items-center justify-center bg-background"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  return <>{children}</>;
};
