import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL, 
  withCredentials: true,
});

// Public endpoints that don't need authentication
const PUBLIC_ENDPOINTS = [
  "/auth/login",
  "/register/clinics",
  "/auth/refresh"
];

// Check if the URL is a public endpoint
const isPublicEndpoint = (url) => {
  return PUBLIC_ENDPOINTS.some(endpoint => url?.includes(endpoint));
};

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;

    // Don't handle 401 for public endpoints - just reject
    if (isPublicEndpoint(originalConfig?.url)) {
      return Promise.reject(error);
    }

    // Handle refresh endpoint separately
    if (originalConfig?.url?.includes("/auth/refresh")) {
      window.location.href = "/auth";
      return Promise.reject(error);
    }

    // Handle 401 for protected endpoints
    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      try {
        await http.post("/auth/refresh");
        return http(originalConfig);
      } catch (refreshError) {
        window.location.href = "/auth";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default http;