import http from "./httpService";

export const loginApi = async ({ username, password }) => {
  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
  });

  return await http.post("/auth/login", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};

export const logoutApi = async () => {
  return Promise.resolve();
};

export const refreshTokenApi = async () => {
  return await http.post("/auth/refresh");
};