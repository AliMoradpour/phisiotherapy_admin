import { useLocation, useParams } from "react-router-dom";
import MoveBack from "../UI/MoveBack";
import { pageTitle } from "../constant";
import { toLocalDateString } from "../utils/toLocalDate";
import { useSelector } from "react-redux";

export const UserInfo = () => {
  const { username, role } = useSelector((state) => state.auth);

  let hasNotfication = true;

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
      <div className="relative cursor-pointer">
        {hasNotfication && <span className="absolute right-1.5 top-0.5 size-2 bg-red-500 rounded-full"></span>}
        <svg width="33" height="34" viewBox="0 0 33 34" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            opacity="0.4"
            d="M28.0908 22.9044C27.709 23.9271 26.9045 24.7044 25.8545 25.0589C24.3817 25.5498 22.8681 25.918 21.3408 26.1771C21.1908 26.2044 21.0408 26.2316 20.8908 26.2453C20.6454 26.2862 20.3999 26.3135 20.1545 26.3407C19.8545 26.3816 19.5408 26.4089 19.2272 26.4362C18.3681 26.5044 17.5226 26.5453 16.6636 26.5453C15.7908 26.5453 14.9181 26.5044 14.059 26.4226C13.6908 26.3953 13.3363 26.3544 12.9817 26.2998C12.7772 26.2726 12.5726 26.2453 12.3817 26.218C12.2317 26.1907 12.0817 26.1771 11.9317 26.1498C10.4181 25.9044 8.9181 25.5362 7.45901 25.0453C6.3681 24.6771 5.53629 23.8998 5.1681 22.9044C4.79992 21.9226 4.93628 20.7771 5.52265 19.7953L7.06356 17.2316C7.39083 16.6725 7.69083 15.5953 7.69083 14.9407V12.4044C7.69083 7.45437 11.7136 3.43164 16.6636 3.43164C21.5999 3.43164 25.6227 7.45437 25.6227 12.4044V14.9407C25.6227 15.5953 25.9226 16.6725 26.2636 17.2316L27.8045 19.7953C28.3636 20.7498 28.4726 21.868 28.0908 22.9044Z"
            fill="#121212"
          />
          <path
            d="M16.6362 15.3088C16.0635 15.3088 15.5999 14.8452 15.5999 14.2724V10.0452C15.5999 9.47243 16.0635 9.00879 16.6362 9.00879C17.2089 9.00879 17.6726 9.47243 17.6726 10.0452V14.2724C17.6589 14.8452 17.1953 15.3088 16.6362 15.3088Z"
            fill="#121212"
          />
          <path
            d="M20.4953 27.9228C19.9226 29.5046 18.409 30.6365 16.6362 30.6365C15.559 30.6365 14.4953 30.2001 13.7453 29.4228C13.309 29.0137 12.9817 28.4683 12.7908 27.9092C12.968 27.9365 13.1453 27.9501 13.3362 27.9774C13.6499 28.0183 13.9771 28.0592 14.3044 28.0865C15.0817 28.1546 15.8726 28.1955 16.6635 28.1955C17.4408 28.1955 18.218 28.1546 18.9817 28.0865C19.268 28.0592 19.5544 28.0455 19.8271 28.0046C20.0453 27.9774 20.2635 27.9501 20.4953 27.9228Z"
            fill="#121212"
          />
        </svg>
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
