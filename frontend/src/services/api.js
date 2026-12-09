import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
).replace(/\/+$/, '');

const REFRESH_TOKEN_KEY = 'chatvocate_refresh_token';
const LEGACY_USER_KEY = 'chatvocate_user';
export const WIDGET_CONVERSATION_KEY = 'chatvocate_widget_conversation_id';

// Access token stays in memory only — never written to localStorage or sessionStorage.
let accessToken = null;
let unauthorizedHandler = null;
let refreshPromise = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function getRefreshToken() {
  try {
    return (
      window.localStorage.getItem(REFRESH_TOKEN_KEY) ||
      window.sessionStorage.getItem(REFRESH_TOKEN_KEY) ||
      null
    );
  } catch {
    return null;
  }
}

export function setRefreshToken(token, remember) {
  try {
    if (!token) {
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
      window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      return;
    }
    if (remember) {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
      window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    } else {
      window.sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
      window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage unavailability.
  }
}

export function saveRotatedRefreshToken(token) {
  if (!token) return;
  try {
    const inLocal = Boolean(window.localStorage.getItem(REFRESH_TOKEN_KEY));
    if (inLocal) {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage unavailability.
  }
}

export function clearTokens() {
  accessToken = null;
  try {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(LEGACY_USER_KEY);
    window.sessionStorage.removeItem(LEGACY_USER_KEY);
    window.sessionStorage.removeItem(WIDGET_CONVERSATION_KEY);
  } catch {
    // Ignore storage unavailability.
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refresh = getRefreshToken();
  if (!refresh) {
    return Promise.reject(new Error('No refresh token available.'));
  }

  refreshPromise = axios
    .post(
      `${API_BASE_URL}/auth/token/refresh/`,
      { refresh },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      }
    )
    .then((response) => {
      const { access, refresh: rotatedRefresh } = response.data || {};
      if (!access) {
        throw new Error('Refresh response missing access token.');
      }
      setAccessToken(access);
      if (rotatedRefresh) {
        saveRotatedRefreshToken(rotatedRefresh);
      }
      return access;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

api.interceptors.request.use(
  (config) => {
    if (!config._skipAuth && accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';
    const isAuthEntryEndpoint =
      url.includes('/auth/login/') ||
      url.includes('/auth/signup/') ||
      url.includes('/auth/token/refresh/');

    if (status === 401 && originalRequest && !originalRequest._skipAuth && !isAuthEntryEndpoint) {
      if (originalRequest._retry) {
        clearTokens();
        if (unauthorizedHandler) unauthorizedHandler();
        return Promise.reject(error);
      }

      const refresh = getRefreshToken();
      if (!refresh) {
        clearTokens();
        if (unauthorizedHandler) unauthorizedHandler();
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      try {
        const newAccess = await refreshAccessToken();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearTokens();
        if (unauthorizedHandler) unauthorizedHandler();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
