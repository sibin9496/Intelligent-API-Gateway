import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 8000
});

// Interceptor for session management
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Network Errors & Retries
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Reject immediately if no config or if we shouldn't retry
    if (!config) {
      return Promise.reject(error);
    }

    // Set retries on the config object
    config.__retryCount = config.__retryCount || 0;

    // Retry ONLY for network errors or 5xx Server Errors (NOT 4xx client errors)
    const shouldRetry = !error.response || (error.response.status >= 500 && error.response.status < 600);

    if (shouldRetry && config.__retryCount < 2) {
      config.__retryCount += 1;
      
      // Exponential delay before retrying
      const delay = new Promise((resolve) => setTimeout(resolve, 800 * config.__retryCount));
      await delay;
      
      return api(config);
    }

    // If it's a network error and we're out of retries, flag it clearly without crashing
    if (!error.response) {
      console.error("❌ API Network Error: Backend might be down or unreachable.", error.message);
      error.isNetworkError = true;
    }

    // Global 401 handler: if token expired or invalid, clear session and redirect to login
    if (error.response?.status === 401) {
      const isAuthRoute = config.url?.includes('/auth/login') || config.url?.includes('/auth/register');
      if (!isAuthRoute) {
        // Only auto-logout for protected routes, not login/register attempts
        console.warn('🔐 Session expired or unauthorized. Clearing session...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Redirect to login if not already there
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;