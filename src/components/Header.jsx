import { useLocation, useParams } from "react-router-dom";
import MoveBack from "../UI/MoveBack";
import { pageTitle } from "../constant";
import { toLocalDateString } from "../utils/toLocalDate";
import { useSelector } from "react-redux";

export const UserInfo = () => {
  const { username, role } = useSelector((state) => state.auth);

  return (
    <div className="flex items-center gap-4">
      <div className="flex gap-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.2"
          stroke="currentColor"
          className="size-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <p dir="rtl">{toLocalDateString()}</p>
      </div>
      <div className="flex items-center gap-2 cursor-pointer p-1 rounded-lg hover:bg-gray-100">
        <p className="font-semibold text-sm">
          {role === "doctor" ? <span className="text-xs font-extralight">Dr.</span> : <span></span>} {username}
        </p>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-3">
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
        <img src="/assets/admin.jpg" alt="admin image" className="size-10 rounded-full" />
      </div>
    </div>
  );
};

export default function Header() {
  const { pathname } = useLocation();
  const { doctorId } = useParams();
  const { patientId } = useParams();

  let title = pageTitle[pathname];

  if(doctorId) title = "Doctor Profile"
  if(patientId) title = "Patient Profile"

  return (
    <header className="col-span-3 m-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-bold text-2xl">{title}</h2>
          <MoveBack />
        </div>
        <UserInfo />
      </div>
    </header>
  );
}
