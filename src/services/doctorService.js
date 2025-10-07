import http from "./httpService";

// ==================== PATIENTS ====================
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

// ==================== APPOINTMENTS ====================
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

// ==================== DEVICES ====================
export const fetchDoctorDevicesApi = () => {
  return http.get("/doctor/devices");
};

export const fetchDoctorAllDevices = () => {
  return http.get("/doctor/devices/all");
};

// ==================== DOCTOR PROFILE ====================
export const fetchDoctorProfileApi = () => {
  return http.get("/doctor/profile");
};

// ==================== CAPACITY ====================
export const fetchCapacityApi = () => {
  return http.get("/doctor/capacity");
};

// ==================== CASES ====================
export const fetchCasesApi = (patientId) => {
  return http.get(`/doctor/patients/${patientId}/cases`);
};

export const createCaseApi = (data) => {
  return http.post("/doctor/cases", data);
};

export const updateCaseStatusApi = (data) => {
  return http.put("/doctor/cases/status", data);
};

export const deleteCaseApi = (caseId) => {
  return http.delete(`/doctor/cases/${caseId}`);
};

// ==================== REPORTS ====================
export const fetchTreatmentQuestionsApi = () => {
  return http.get("/doctor/questions");
};

export const createReportApi = (caseId, data) => {
  const isFormData = data instanceof FormData;

  if (isFormData) {
    // Debug: Log FormData contents
    console.log("📤 Sending FormData to create report:");
    console.log("  Case ID:", caseId);
    for (let [key, value] of data.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}:`, value.name, `(${value.size} bytes, ${value.type})`);
      } else {
        console.log(`  ${key}:`, value);
      }
    }
    
    return http.post(`/doctor/cases/${caseId}/reports`, data, {
      headers: { 
        'Content-Type': 'multipart/form-data'
      },
    });
  } else {
    console.log("📤 Sending JSON to create report:", data);
    return http.post(`/doctor/cases/${caseId}/reports`, data, {
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const getReportImageApi = (reportId) => {
  return http.get(`/doctor/reports/${reportId}/image`, {
    responseType: 'arraybuffer',
  });
};

// ==================== PROCESS / EXECUTION ====================

// Get case execution status
export const getCaseExecutionStatusApi = (caseId) => {
  return http.get(`/doctor/cases/${caseId}/execution`);
};

// Start process for a specific report 
export const startProcessApi = (reportId, deviceId) => {
  return http.post(`/doctor/reports/${reportId}/process`, {
    device_id: deviceId
  });
};

// Cancel active process
export const cancelProcessApi = (reportId) => {
  return http.post(`/doctor/reports/${reportId}/cancel`);
};