import { useLocation } from "react-router-dom";

export function useDoctorPage() {
  const locaiton = useLocation();
  return locaiton.pathname === "/doctors";
}
export function usePatientPage() {
  const locaiton = useLocation();
  return locaiton.pathname === "/patients";
}
