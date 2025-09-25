import http from "./httpService";

// ==== Doctors
export const getAllDoctorsApi = () => {
  return http.get("/admin/doctors").then((data) => data);
};
export const getDoctorAPI = (doctorId) => {
  return http.get(`/admin/doctors/${doctorId}`);
};
export const addDoctorApi = (data) => {
  return http.post("/admin/doctors", data);
};
export const updateDoctorApi = (doctorId, data) => {
  return http.put(`/admin/doctors/${doctorId}`, data);
};

export const deleteDoctorApi = (doctorId) => {
  return http.delete(`/admin/doctors/${doctorId}`);
};

// Reassign doctor data and delete doctors
export const reassignAndDeleteDoctorsApi = (payload) => {
  // payload should be { doctor_ids: [...], reassign_to_id: ... }
  return http.delete("/admin/doctors", { data: payload });
};

// ==== Doctor Device Permissions
export const grantDevicePermissionApi = (doctorId, deviceId) => {
  return http.post(`/admin/doctors/${doctorId}/devices/${deviceId}/permission`);
};

export const revokeDevicePermissionApi = (doctorId, deviceId) => {
  return http.delete(`/admin/doctors/${doctorId}/devices/${deviceId}/permission`);
};

// ==== Devices
export const getAllDevicesApi = () => {
  return http.get("/admin/devices");
};
export const addDeviceApi = (data) => {
  return http.post("/admin/devices", data);
};
export const deleteDeviceApi = (deviceId) => {
  return http.delete(`/admin/devices/${deviceId}`);
};
export const activeDeviceApi = (deviceId, data) => {
  return http.patch(`/admin/devices/${deviceId}/active`, data);
};

// ==== Subscription
export const getSubscriptionsApi = () => {
  return http.get("/admin/subscriptions");
};
export const getSubscriptionsOffersApi = () => {
  return http.get("/admin/subscriptions/offers");
};
