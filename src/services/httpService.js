import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL, 
  withCredentials: true,
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;

    if (originalConfig?.url?.includes("/auth/refresh")) {
      window.location.href = "/auth";
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      try {
        await http.post("/auth/refresh");
        return http(originalConfig);
      } catch (refreshError) {
        console.error("Refresh token failed:", refreshError);
        window.location.href = "/auth";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default http;

