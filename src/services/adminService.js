import http from "./httpService";

// ==== Doctors
export const getAllDoctorsApi = () => {
  return http.get("/admin/doctors").then((data) => data);
};
export const getDoctorAPI = (doctorId) => {
  return http.get(`/admin/doctors/${doctorId}`);
};
export const addDoctorApi = (formData) => {
  return http.post("/admin/doctors", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const updateDoctorApi = (doctorId, formData) =>
  http.put(`/admin/doctors/${doctorId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteDoctorsApi = (doctorIds) => {
  return http.delete("/admin/doctors", { data: { ids: doctorIds } });
};

// ==== Devices
export const getDevicesApi = () => {
  return http.get("/admin/devices");
};

// ==== Subscription
export const getSubscriptionsApi = () => {
  return http.get("/admin/subscriptions");
};
