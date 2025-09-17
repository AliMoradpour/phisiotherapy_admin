import { useSelector } from "react-redux";
import AdminOverview from "./AdminOverview";
import DoctorOverview from "./DoctorOverview";

export default function Overview() {
  const { role } = useSelector((state) => state.auth);

  if (role === "admin") return <AdminOverview />;
  if (role === "doctor") return <DoctorOverview />;

  return <p className="text-center text-gray-500">Role not supported.</p>;
}
