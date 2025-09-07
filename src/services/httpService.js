import axios from "axios";
import store from "../redux/store";
import { setUsername, logoutUser } from "../redux/slices/userSlice";

const http = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials: true, // send cookies
});

http.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await http.post("/auth/refresh"); // backend sets access token cookie
        if (data?.access_token && data?.username) {
          store.dispatch(setUsername(data.username));
          return http(originalRequest);
        }
      } catch (error) {
        store.dispatch(logoutUser());
      }
    }
    return Promise.reject(err);
  }
);

export default http;
