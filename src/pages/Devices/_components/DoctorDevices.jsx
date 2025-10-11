import { useEffect } from "react";
import DashedHr from "../../../UI/DashedHr";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctorAllDevices } from "../../../redux/slices/doctorSlice";
import SkeletonLoader from "../../../UI/SkeletonLoader";

const Device = ({ id, name, isActive, status }) => {
  return (
    <div
      className={`flex items-center justify-between border border-dashed rounded-xl p-4 ${
        status ? "border-red-500 " : "border-green-500"
      }`}>
      {/* Device Icon and Name */}
      <div className="flex items-center gap-5">
        <p className="text-xs text-gray-400">ID: {id}</p>
        <div>
          <svg width="50" height="50" viewBox="0 0 45 45" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M31.5 3.75H11.6438C7.2938 3.75 3.7688 7.275 3.7688 11.6063V23.1938V23.55C3.7688 27.9 7.2938 31.4063 11.625 31.4063H18.375C19.4063 31.4063 20.25 32.25 20.25 33.2813V34.8188C20.25 35.85 19.4063 36.6938 18.375 36.6938H14.1563C13.425 36.6938 12.825 37.2938 12.825 38.025C12.825 38.7563 13.425 39.3563 14.1563 39.3563H29.025C29.7563 39.3563 30.3563 38.7563 30.3563 38.025C30.3563 37.2938 29.7563 36.6938 29.025 36.6938H24.8063C23.775 36.6938 22.9313 35.85 22.9313 34.8188V33.2813C22.9313 32.25 23.775 31.4063 24.8063 31.4063H31.5C35.85 31.4063 39.3563 27.8813 39.3563 23.55V23.1938V11.6063C39.3563 7.275 35.8313 3.75 31.5 3.75Z"
              fill="#171717"
            />
            <path
              d="M36.825 17.8125H26.9062C23.6625 17.8125 22.4812 18.9938 22.4812 22.275V36.7688C22.4812 40.0688 23.6437 41.2313 26.9062 41.2313H36.825C40.0687 41.2313 41.25 40.05 41.25 36.7688V22.275C41.25 18.975 40.0875 17.8125 36.825 17.8125ZM31.875 38.1C30.7312 38.1 29.8125 37.1812 29.8125 36.0375C29.8125 34.8937 30.7312 33.975 31.875 33.975C33.0187 33.975 33.9375 34.8937 33.9375 36.0375C33.9375 37.1812 33.0187 38.1 31.875 38.1Z"
              fill="#171717"
            />
            <path
              opacity="0.4"
              d="M33.9375 36.0371C33.9375 37.1809 33.0187 38.0996 31.875 38.0996C30.7313 38.0996 29.8125 37.1809 29.8125 36.0371C29.8125 34.8934 30.7313 33.9746 31.875 33.9746C33.0187 33.9746 33.9375 34.9121 33.9375 36.0371Z"
              fill="#171717"
            />
          </svg>
        </div>
        {/* name */}
        <div>
          <h5 className="text-sm font-medium text-gray-800 truncate">{name}</h5>
        </div>
        {/* is active or not */}
        <div
          className={`animate-pulse text-xs uppercase bg-gray-100 p-1 rounded-sm ${isActive ? "text-green-500" : " text-red-500"}`}>
          {isActive ? "active" : "Not Active"}
        </div>
      </div>
      {/* status */}
      <div className={`px-2 py-1 rounded ${status ? "bg-red-100" : "bg-green-100"}`}>
        <p className={`text-xs ${status ? "text-red-500" : " text-green-500"}`}>{status ? "Running" : "IDLE"}</p>
      </div>
    </div>
  );
};

export default function DoctorDevices() {
  const dispatch = useDispatch();
  const { devices, isLoading } = useSelector((state) => state.doctor);

  useEffect(() => {
    dispatch(fetchDoctorAllDevices());
  }, []);

  if (isLoading) {
  return (
    <div className="w-full p-8 flex flex-col max-w-5xl mx-auto">
      <div className="space-y-5">
        <SkeletonLoader variant="text" count={1} className="w-48 h-8" />
        <SkeletonLoader variant="list" count={3} />
      </div>
    </div>
  );
}

  return (
    <div className="w-full p-8 flex flex-col max-w-5xl mx-auto">
      {/* Active Device */}
      <div className="space-y-5">
        <h3 className="font-bold text-2xl">Your Device:</h3>

        {/* Device */}
        {devices.map((dev) => (
          <Device id={dev.device_id} name={dev.device_name} isActive={dev.is_active} status={dev.is_running} />
        ))}
      </div>

      <DashedHr className={"my-12"} />

      {/* info for adding Device */}
      <div className="flex items-center gap-2 absolute bottom-10 left-1/2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M11.25 11.25L11.291 11.23C11.4192 11.1659 11.5631 11.14 11.7057 11.1552C11.8482 11.1703 11.9834 11.2261 12.0952 11.3157C12.2071 11.4054 12.2909 11.5252 12.3368 11.661C12.3826 11.7968 12.3886 11.9429 12.354 12.082L11.646 14.918C11.6111 15.0572 11.6169 15.2034 11.6627 15.3394C11.7084 15.4754 11.7922 15.5954 11.9041 15.6852C12.016 15.775 12.1513 15.8308 12.294 15.846C12.4367 15.8612 12.5807 15.8352 12.709 15.771L12.75 15.75M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12ZM12 8.25H12.008V8.258H12V8.25Z"
            stroke="black"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-sm">Contact the admin to add a new device</p>
      </div>
    </div>
  );
}
