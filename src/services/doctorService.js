import http from "./httpService";

// Patients
export const fetchPatientsApi = () => {
  return http.get("/doctor/patients");
};

export const addPatientApi = (data) => {
  return http.post("/doctor/patients", data);
};

export const editPatientApi = (data) => {
  return http.put("/doctor/patients", data);
};

export const deletePatientApi = (patientId) => {
  return http.delete(`/doctor/patients/${patientId}`);
};

// Appointments
export const fetchAppointmentsApi = () => {
  return http.get("/doctor/appointments");
};

export const createAppointmentApi = (data) => {
  return http.post("/doctor/appointments", data);
};

export const updateAppointmentApi = (appointmentId, data) => {
  return http.put(`/doctor/appointments/${appointmentId}`, data);
};

export const deleteAppointmentApi = (appointmentId) => {
  return http.delete(`/doctor/appointments/${appointmentId}`);
};

// Devices
export const fetchDoctorDevicesApi = () => {
  return http.get("/doctor/devices");
};

// Doctor Profile
export const fetchDoctorProfileApi = () => {
  return http.get("/doctor/profile");
};

// Capacity
export const fetchCapacityApi = () => {
  return http.get("/doctor/capacity");
};
