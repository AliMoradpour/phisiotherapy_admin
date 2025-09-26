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

// Devices
export const fetchDoctorDevicesApi = () => {
  return http.get("/doctor/devices");
};

// Doctor Profile
export const fetchDoctorProfileApi = () => {
  return http.get("/doctor/profile");
};

// capacity
export const fetchCapacityApi = ()=> {
  return http.get("/doctor/capacity")
}