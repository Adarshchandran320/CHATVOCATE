import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  refreshAccessToken,
  setAccessToken,
  setRefreshToken,
  setUnauthorizedHandler,
} from '../services/api';
import {
  getProfileRequest,
  loginRequest,
  logoutRequest,
  signupRequest,
} from '../services/authService';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getRefreshToken()));

  const handleSessionExpired = useCallback(() => {
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleSessionExpired);
    return () => setUnauthorizedHandler(null);
  }, [handleSessionExpired]);

  useEffect(() => {
    let active = true;
    const refresh = getRefreshToken();
    if (!refresh) {
      return undefined;
    }

    (async () => {
      try {
        await refreshAccessToken();
        const profile = await getProfileRequest();
        if (active) {
          setUser(profile);
        }
      } catch {
        clearTokens();
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password, remember = false }) => {
    const data = await loginRequest({ email, password });
    setAccessToken(data.access);
    setRefreshToken(data.refresh, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const signup = useCallback(async ({ fullName, email, password, confirmPassword }) => {
    const data = await signupRequest({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setAccessToken(data.access);
    // Signup has no "Remember me" option; store refresh token for this browser session.
    setRefreshToken(data.refresh, false);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh && getAccessToken()) {
        await logoutRequest(refresh);
      } else if (refresh) {
        await refreshAccessToken();
        const latestRefresh = getRefreshToken();
        if (latestRefresh) {
          await logoutRequest(latestRefresh);
        }
      }
    } catch {
      // Proceed with local cleanup even if server blacklist fails.
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await getProfileRequest();
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, isInitializing, login, signup, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
