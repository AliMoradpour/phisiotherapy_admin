import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctorAllDevices } from "../../../redux/slices/doctorSlice";
import { usePolling } from "../../../hooks/usePolling";
import SkeletonLoader from "../../../UI/SkeletonLoader";
import DashedHr from "../../../UI/DashedHr";
import DeviceStatusBadge from "../../../components/DeviceStatusBadge";

const POLLING_INTERVAL = 5000; // 5 seconds

export default function DoctorDevices() {
  const dispatch = useDispatch();
  const { devices, isLoading } = useSelector((state) => state.doctor);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Initial fetch
  useEffect(() => {
    dispatch(fetchDoctorAllDevices());
  }, [dispatch]);

  // Poll every 5 seconds
  usePolling(() => {
    dispatch(fetchDoctorAllDevices()).then(() => {
      setLastUpdate(new Date());
    });
  }, POLLING_INTERVAL, !isLoading);

  if (isLoading && devices.length === 0) {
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
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-2xl">Your Devices</h3>
        
        {/* Last update indicator */}
        {lastUpdate && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>Live • Updated {lastUpdate.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      {/* Devices List */}
      <div className="space-y-4">
        {devices.length === 0 ? (
          <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
            <svg
              className="w-12 h-12 mx-auto mb-3 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <p className="font-medium">No devices assigned</p>
            <p className="text-sm mt-1">Contact your administrator to get device access</p>
          </div>
        ) : (
          devices.map((dev) => (
            <DeviceCard
              key={dev.device_id}
              device={dev}
            />
          ))
        )}
      </div>

      <DashedHr className="my-12" />

      {/* Info for adding Device */}
      <div className="flex items-center justify-center gap-2 text-gray-600">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M11.25 11.25L11.291 11.23C11.4192 11.1659 11.5631 11.14 11.7057 11.1552C11.8482 11.1703 11.9834 11.2261 12.0952 11.3157C12.2071 11.4054 12.2909 11.5252 12.3368 11.661C12.3826 11.7968 12.3886 11.9429 12.354 12.082L11.646 14.918C11.6111 15.0572 11.6169 15.2034 11.6627 15.3394C11.7084 15.4754 11.7922 15.5954 11.9041 15.6852C12.016 15.775 12.1513 15.8308 12.294 15.846C12.4367 15.8612 12.5807 15.8352 12.709 15.771L12.75 15.75M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 9.61305 3.94821 7.32387 5.63604 5.63604C7.32387 3.94821 9.61305 3 12 3C14.3869 3 16.6761 3.94821 18.364 5.63604C20.0518 7.32387 21 9.61305 21 12ZM12 8.25H12.008V8.258H12V8.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-sm">Contact the admin to add or modify devices</p>
      </div>
    </div>
  );
}

/**
 * Individual Device Card for Doctor View
 */
function DeviceCard({ device }) {
  const {
    device_id,
    device_name,
    is_active,
    is_online,
    is_running,
    busy_report_id,
    remaining_seconds,
  } = device;

  return (
    <div
      className={`flex flex-col md:flex-row items-start md:items-center justify-between border-2 rounded-xl p-4 transition-all ${
        is_running
          ? 'border-blue-500 bg-blue-50'
          : is_online && is_active
          ? 'border-green-500 bg-white'
          : 'border-gray-300 bg-gray-50 opacity-75'
      }`}>
      
      {/* Left: Device Icon and Info */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex-shrink-0">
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
          </svg>
        </div>
        
        <div className="flex-1 min-w-0">
          <h5 className="text-base font-semibold text-gray-800 truncate mb-1">
            {device_name}
          </h5>
          <p className="text-xs text-gray-500 font-mono mb-2">ID: {device_id}</p>
          
          {/* Status Badges */}
          <DeviceStatusBadge
            isOnline={is_online}
            isRunning={is_running}
            isActive={is_active}
            remainingSeconds={remaining_seconds}
          />
        </div>
      </div>

      {/* Right: Additional Info */}
      <div className="flex flex-col items-end gap-2 mt-3 md:mt-0 md:ml-4">
        {is_running && busy_report_id && (
          <div className="bg-blue-100 border border-blue-300 rounded px-3 py-1.5">
            <p className="text-xs text-blue-700 font-medium">
              Processing Report #{busy_report_id}
            </p>
          </div>
        )}
        
        {!is_running && is_active && is_online && (
          <div className="bg-green-100 border border-green-300 rounded px-3 py-1.5">
            <p className="text-xs text-green-700 font-medium">
              Ready to Use
            </p>
          </div>
        )}
      </div>
    </div>
  );
}