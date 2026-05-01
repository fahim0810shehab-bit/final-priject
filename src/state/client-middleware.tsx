import { ReactNode, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { publicRoutes } from '@/constant/auth-public-routes';
import { useGetAccount } from '@/modules/profile/hooks/use-account';
import { LoadingOverlay } from '@/components/core';

/**
 * useAuthState Hook
 *
 * A custom hook that provides authentication state with mounting status tracking.
 * It synchronizes with the global auth store and ensures components can detect
 * when auth state is fully loaded.
 */
export const useAuthState = () => {
  const { data: user, isLoading, isSuccess, isError, isFetched } = useGetAccount();
  const { setUser, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isSuccess && user) {
      setUser(user);
    }
    if (isError) {
      logout();
    }
  }, [isSuccess, isError, user, setUser, logout]);

  const isAuthLoading = !isMounted || isLoading || !isFetched;
  const isAuthenticated = isSuccess && !!user;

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
      if (currentPath !== '/login') {
        navigate('/login', { replace: true });
      }
    } else if (isAuthenticated && currentPath === '/login') {
      navigate('/vibebuilder', { replace: true });
    }
  }, [isAuthenticated, isAuthLoading, isPublicRoute, isSSOCallback, navigate, currentPath]);

  if (isAuthLoading) {
    return <LoadingOverlay />;
  }

  if (isSSOCallback) {
    return <>{children}</>;
  }

  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  return <>{children}</>;
};
