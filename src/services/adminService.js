import http from "./httpService";

export const getAllDoctorsApi = () => {
  return http.get("/admin/doctors");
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
