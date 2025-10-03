import http from "./httpService";

export const loginApi = ({ username, password }) => {
  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
  });

  return http
    .post("/auth/login", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    })
    .then(({ data }) => data);
};

export const registerClinicApi = (clinicData) => {
  return http.post("/register/clinics", clinicData).then(({ data }) => data);
};

export const logoutApi = () => {
  return http.post("/auth/logout").then(({ data }) => data);
};

export const getProfileApi = () => {
  return http.get("/auth/me").then(({ data }) => data);
};

export const refreshTokenApi = () => {
  return http.post("/auth/refresh", {}, { withCredentials: true }).then(({ data }) => data);
};