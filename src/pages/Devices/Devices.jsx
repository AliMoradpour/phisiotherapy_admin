import { useSelector } from "react-redux";
import AdminDevices from "./_components/AdminDevices";
import DoctorDevices from "./_components/DoctorDevices";

export default function Devices() {
  const { error, username } = useSelector((state) => state.auth);

  return <>{username?.role == "admin" ? <AdminDevices /> : <DoctorDevices />}</>;
}
