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

export const fetchDoctorAllDevices = () => {
return http.get("/doctor/devices/all");
};

// Doctor Profile
export const fetchDoctorProfileApi = () => {
return http.get("/doctor/profile");
};

// Capacity
export const fetchCapacityApi = () => {
return http.get("/doctor/capacity");
};

// Cases
export const fetchCasesApi = (patientId) => {
    return http.get(`/doctor/patients/${patientId}/cases`);
};

export const createCaseApi = (data) => {
    return http.post("/doctor/cases", data);
};

export const updateCaseStatusApi = (data) => {
    // Expects { case_id: id, status: newStatus }
    return http.put("/doctor/cases/status", data);
};

export const deleteCaseApi = (caseId) => {
    return http.delete(`/doctor/cases/${caseId}`);
};

export const createReportApi = (caseId, data) => {
    const isFormData = data instanceof FormData;
    
    console.log('=== createReportApi DEBUG ===');
    console.log('Case ID:', caseId);
    console.log('Data type:', isFormData ? 'FormData' : typeof data);
    console.log('URL:', `/doctor/cases/${caseId}/reports`);
    
    if (isFormData) {
        console.log('FormData contents:');
        for (let [key, value] of data.entries()) {
            console.log(`${key}:`, value);
        }
        
        // For FormData, don't set Content-Type - let browser handle it
        return http.post(`/doctor/cases/${caseId}/reports`, data);
    } else {
        // For JSON data, explicitly set Content-Type
        return http.post(`/doctor/cases/${caseId}/reports`, data, {
            headers: { 'Content-Type': 'application/json' },
        });
    }
};

export const getReportImageApi = (reportId) => {
    // Returns base64 image data
    return http.get(`/doctor/reports/${reportId}/image`);
};

// Process
export const startTreatmentProcessApi = (deviceId) => {
    return http.post(`/doctor/process/${deviceId}`);
};