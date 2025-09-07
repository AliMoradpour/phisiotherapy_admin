import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials: true, // ✅ send cookies automatically
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;

    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      try {
        await http.post("/auth/refresh", { withCredentials: true });

        // Retry the original request
        return http(originalConfig);
      } catch (refreshError) {
        console.error("Refresh token failed:", refreshError);
        return Promise.reject(refreshError);
      } finally {
        originalConfig._retry = false;
      }
    }

    return Promise.reject(error);
  }
);

export default http;
