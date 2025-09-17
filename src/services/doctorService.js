import http from "./httpService"


// Patients 
export const fetchPatientsApi = ()=> {
    return http.get("/doctor/patients")
}



// Devices
export const fetchDevicesApi = ()=> {
    return http.get("/doctor/devices")
}