import { useSelector } from "react-redux";
import AdminDevices from "./_components/AdminDevices";
import DoctorDevices from "./_components/DoctorDevices";

export default function Devices() {
  const { role } = useSelector((state) => state.auth);

  return <>{role == "admin" ? <AdminDevices /> : <DoctorDevices />}</>;
}
