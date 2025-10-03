import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL, 
  withCredentials: true,
});

// Public endpoints that don't need authentication
const PUBLIC_ENDPOINTS = [
  "/auth/login",
  "/register/clinics",  // ← Registration should be public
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

    console.log("HTTP Error:", {
      url: originalConfig?.url,
      status: error.response?.status,
      data: error.response?.data
    });

    // Don't handle 401 for public endpoints - just reject
    if (isPublicEndpoint(originalConfig?.url)) {
      console.log("Public endpoint failed, not attempting refresh");
      return Promise.reject(error);
    }

    // Handle refresh endpoint separately
    if (originalConfig?.url?.includes("/auth/refresh")) {
      console.log("Refresh endpoint failed, redirecting to /auth");
      window.location.href = "/auth";
      return Promise.reject(error);
    }

    // Handle 401 for protected endpoints
    if (error.response?.status === 401 && !originalConfig._retry) {
      console.log("Got 401 on protected endpoint, attempting token refresh...");
      originalConfig._retry = true;

      try {
        console.log("Calling /auth/refresh...");
        await http.post("/auth/refresh");
        console.log("Refresh successful, retrying original request");
        return http(originalConfig);
      } catch (refreshError) {
        console.error("Refresh token failed:", refreshError);
        console.log("Redirecting to /auth due to refresh failure");
        window.location.href = "/auth";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default http;