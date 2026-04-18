import axios from 'axios';

// Create an Axios instance with base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Add a request interceptor to attach the JWT token
api.interceptors.request.use(
  (config) => {
    // Get the backend JWT token from localStorage
    const token = localStorage.getItem('backendToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if token expired or invalid (401)
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized access, redirecting to login...');
      // Only redirect if we're not already on the login page
      if (window.location.pathname !== '/login') {
        // You might want to handle logout here (clear localStorage)
        // localStorage.removeItem('backendToken');
        // window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
