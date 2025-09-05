import http from "./httpService"

export const getAllDoctorsApi = () => {
    return http.get("/admin/doctors")
}