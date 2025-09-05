import http from "./httpService";

export const loginApi = (username, password) => {
  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
    scope: "",
    client_id: "",
    client_secret: "",
  });

  return http.post("/auth/login", body, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};
