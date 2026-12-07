import { useMemo, useState } from 'react';
import { AuthContext } from './useAuth';

const STORAGE_KEY = 'chatvocate_session_user';

function loadStoredUser() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  const login = async ({ email, remember }) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    const nextUser = {
      name: email.split('@')[0] || 'Reader',
      email,
    };
    setUser(nextUser);
    if (remember) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } catch {
        // Ignore storage restrictions
      }
    }
    return nextUser;
  };

  const signup = async ({ fullName, email }) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const nextUser = {
      name: fullName.trim(),
      email,
    };
    setUser(nextUser);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage restrictions
    }
    return nextUser;
  };

  const logout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
