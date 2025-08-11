import { useLocation } from "react-router-dom";

export default function useDoctorPage() {
  const locaiton = useLocation();
  return locaiton.pathname === "/doctors";
}
