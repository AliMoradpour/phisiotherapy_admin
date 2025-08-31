import { useSelector } from "react-redux";
import AdminDevices from "./_components/AdminDevices";
import DoctorDevices from "./_components/DoctorDevices";

export default function Devices() {
  const { error, currentUser } = useSelector((state) => state.user);

  return <>{currentUser?.role == "admin" ? <AdminDevices /> : <DoctorDevices />}</>;
}
