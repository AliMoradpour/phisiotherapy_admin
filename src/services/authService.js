import http from "./httpService";

export const loginApi = ({ username, password }) => {
  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
  });

  return http.post("/auth/login", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};

export const logoutApi = () => {
  return http.post("/auth/logout");
};

export const getProfileApi = () => {
  return http.get("/auth/me").then(({ data }) => data);
};

export const refreshTokenApi = () => {
  return http.post("/auth/refresh", {}, { withCredentials: true });
};

