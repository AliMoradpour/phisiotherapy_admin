import axios from "axios";

const app = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
});

export const setupInterceptors = (store) => {
  app.interceptors.request.use(
    (config) => {
      const token = store.getState().user?.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  app.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error("Unauthorized! Please log in again.");
      }
      return Promise.reject(error);
    }
  );
};

const http = {
  get: (url, config) => app.get(url, config),
  post: (url, data, config) => app.post(url, data, config),
  put: (url, data, config) => app.put(url, data, config),
  patch: (url, data, config) => app.patch(url, data, config),
  delete: (url, config) => app.delete(url, config),
};

export default http;
