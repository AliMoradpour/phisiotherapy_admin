import http from "./httpService";

// ==== Doctors (keep as is)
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

export const reassignAndDeleteDoctorsApi = (payload) => {
  return http.delete("/admin/doctors", { data: payload });
};

// ==== Doctor Device Permissions (keep as is)
export const grantDevicePermissionApi = (doctorId, deviceId) => {
  return http.post(`/admin/doctors/${doctorId}/devices/${deviceId}/permission`);
};

export const revokeDevicePermissionApi = (doctorId, deviceId) => {
  return http.delete(`/admin/doctors/${doctorId}/devices/${deviceId}/permission`);
};

// ==== Devices (keep as is)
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

export const createPaymentApi = (data) => {
  // Requires { plan_id: number, clinic_id: number }
  return http.post("/pay/create", data);
};

export const getSubscriptionStatusApi = (clinicId) => {
  // GET /pay/status/{clinic_id}
  return http.get(`/pay/status/${clinicId}`);
};