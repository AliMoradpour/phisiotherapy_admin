import { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../UI/Button";
import Modal from "../UI/Modal";
import DeviceStatusBadge from "./DeviceStatusBadge";
import LoadingSpinner from "../UI/LoadingSpinner";
import { useDoctorPage } from "../hooks/useLocationPage";
import {
  deleteDevice,
  activeDevice,
  grantDevicePermission,
  revokeDevicePermission,
  fetchAllDevices, // Add this import
} from "../redux/slices/adminSlice";
import { toast } from "react-toastify";

export default function Device({
  isToggled,
  name,
  doctorUsing,
  deviceSN,
  usage,
  deviceId,
  doctorIds,
  isOnline = false,
  isRunning = false,
  busyReportId = null,
  remainingSeconds = null,
}) {
  const dispatch = useDispatch();
  const isDoctorPage = useDoctorPage();
  const { doctors } = useSelector((state) => state.admin);

  const doctorUsingDevice = useMemo(() => {
    if (!doctorIds || !doctors || doctors.length === 0) {
      return [];
    }
    return doctors.filter((doctor) => doctorIds.includes(doctor.doctor_id));
  }, [doctors, doctorIds]);

  // Separate doctors into those with and without access
  const { doctorsWithAccess, doctorsWithoutAccess } = useMemo(() => {
    if (!doctors || doctors.length === 0) {
      return { doctorsWithAccess: [], doctorsWithoutAccess: [] };
    }

    const withAccess = doctors.filter((doctor) =>
      doctorIds?.includes(doctor.doctor_id)
    );
    const withoutAccess = doctors.filter(
      (doctor) => !doctorIds?.includes(doctor.doctor_id)
    );

    return {
      doctorsWithAccess: withAccess,
      doctorsWithoutAccess: withoutAccess,
    };
  }, [doctors, doctorIds]);

  const [deleteDeviceModal, setDeleteDeviceModal] = useState(false);
  const [doctorDeviceUsage, setDoctorDeviceUsage] = useState(false);
  const [isTogglingDevice, setIsTogglingDevice] = useState(false);
  const [togglingPermissions, setTogglingPermissions] = useState({}); // Track individual permission toggles

  const handleDeviceDelete = async () => {
    try {
      await dispatch(deleteDevice(deviceSN)).unwrap();
      setDeleteDeviceModal(false);
    } catch (err) {
      toast.error(`Failed to delete ${name}`);
    }
  };

  const handleToggleDevice = async () => {
    setIsTogglingDevice(true);
    try {
      await dispatch(
        activeDevice({
          deviceId: deviceId,
          isActive: !isToggled,
        })
      ).unwrap();
      // Immediately refresh devices
      await dispatch(fetchAllDevices());
    } catch (err) {
      toast.error(
        `Failed to ${!isToggled ? "activate" : "deactivate"} ${name}`
      );
    } finally {
      setIsTogglingDevice(false);
    }
  };

  const handleGrantPermission = async (doctorId, doctorName) => {
    setTogglingPermissions((prev) => ({ ...prev, [doctorId]: true }));
    try {
      await dispatch(grantDevicePermission({ doctorId, deviceId })).unwrap();
      toast.success(`Access granted to ${doctorName}`);
      // Immediately refresh devices to get updated permissions
      await dispatch(fetchAllDevices());
    } catch (err) {
      toast.error(`Failed to grant access to ${doctorName}`);
    } finally {
      setTogglingPermissions((prev) => ({ ...prev, [doctorId]: false }));
    }
  };

  const handleRevokePermission = async (doctorId, doctorName) => {
    setTogglingPermissions((prev) => ({ ...prev, [doctorId]: true }));
    try {
      await dispatch(revokeDevicePermission({ doctorId, deviceId })).unwrap();
      toast.success(`Access revoked from ${doctorName}`);
      // Immediately refresh devices to get updated permissions
      await dispatch(fetchAllDevices());
    } catch (err) {
      toast.error(`Failed to revoke access from ${doctorName}`);
    } finally {
      setTogglingPermissions((prev) => ({ ...prev, [doctorId]: false }));
    }
  };

  return (
    <div
      className={`grid grid-cols-12 gap-4 items-center rounded-lg p-4 my-2 transition-all ${
        isDoctorPage ? "bg-gray-100" : "bg-white"
      } ${isRunning ? "ring-2 ring-blue-400 bg-blue-50" : ""} ${
        !isOnline && isToggled ? "opacity-70" : ""
      }`}
    >
      {/* Delete Device Modal */}
      <Modal
        open={deleteDeviceModal}
        onClose={() => setDeleteDeviceModal(false)}
      >
        <div className="w-full flex flex-col gap-6 items-center">
          <div className="border-3 p-4 rounded-full">
            <svg
              width="84"
              height="84"
              viewBox="0 0 84 84"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M73.7451 18.305C68.1101 17.745 62.4751 17.325 56.8051 17.01V16.975L56.0351 12.425C55.5101 9.205 54.7401 4.375 46.5501 4.375H37.3801C29.2251 4.375 28.4551 8.995 27.8951 12.39L27.1601 16.87C23.9051 17.08 20.6501 17.29 17.3951 17.605L10.2551 18.305C8.78506 18.445 7.73506 19.74 7.87506 21.175C8.01506 22.61 9.27506 23.66 10.7451 23.52L17.8851 22.82C36.2251 21 54.7051 21.7 73.2551 23.555C73.3601 23.555 73.4301 23.555 73.5351 23.555C74.8651 23.555 76.0201 22.54 76.1601 21.175C76.2651 19.74 75.2151 18.445 73.7451 18.305Z"
                fill="#121212"
              />
              <path
                opacity="0.3991"
                d="M67.3051 28.49C66.4651 27.615 65.3101 27.125 64.1201 27.125H19.8801C18.6901 27.125 17.5001 27.615 16.6951 28.49C15.8901 29.365 15.4351 30.555 15.5051 31.78L17.6751 67.69C18.0601 73.01 18.5501 79.66 30.7651 79.66H53.2351C65.4501 79.66 65.9401 73.045 66.3251 67.69L68.4951 31.815C68.5651 30.555 68.1101 29.365 67.3051 28.49Z"
                fill="#121212"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M33.53 59.5C33.53 58.0503 34.7053 56.875 36.155 56.875H47.81C49.2598 56.875 50.435 58.0503 50.435 59.5C50.435 60.9497 49.2598 62.125 47.81 62.125H36.155C34.7053 62.125 33.53 60.9497 33.53 59.5Z"
                fill="#121212"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M30.625 45.5C30.625 44.0503 31.8003 42.875 33.25 42.875H50.75C52.1997 42.875 53.375 44.0503 53.375 45.5C53.375 46.9497 52.1997 48.125 50.75 48.125H33.25C31.8003 48.125 30.625 46.9497 30.625 45.5Z"
                fill="#121212"
              />
            </svg>
          </div>
          <div>
            <h5 className="font-semibold text-lg">
              You Want To Delete "{name}"
            </h5>
            <p className="font-light text-sm">Are you sure?</p>
          </div>
          <div className="flex gap-4">
            <Button
              varient="outline"
              onClick={() => setDeleteDeviceModal(false)}
              className="!px-2 !py-1.5"
            >
              Cancel
            </Button>
            <Button
              varient="primary"
              className="bg-red-500 text-white"
              onClick={handleDeviceDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Device Doctor Usage & Permission Management Modal */}
      <Modal
        open={doctorDeviceUsage}
        onClose={() => setDoctorDeviceUsage(false)}
        title={"Manage Device Access"}
      >
        <div className="space-y-6">
          {/* Doctors with Access Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Doctors with Access ({doctorsWithAccess.length})
            </h3>
            <div className="space-y-2">
              {doctorsWithAccess.length > 0 ? (
                doctorsWithAccess.map((doc) => (
                  <div
                    key={doc.doctor_id}
                    className="flex items-center justify-between py-3 px-4 w-full bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex-shrink-0">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 30 31"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            opacity="0.4"
                            d="M15 2.5625C11.4875 2.5625 8.625 5.425 8.625 8.9375C8.625 12.3875 11.3125 15.1875 14.8375 15.2625C14.9375 15.25 15.0375 15.25 15.1125 15.2625C15.1375 15.2625 15.15 15.2625 15.175 15.2625C15.1875 15.2625 15.1875 15.2625 15.2 15.2625C18.6625 15.1875 21.35 12.3875 21.375 8.9375C21.375 5.425 18.5125 2.5625 15 2.5625Z"
                            fill="#171717"
                          />
                          <path
                            d="M21.7875 18.0625C17.9625 15.5625 12.0875 15.5625 8.2375 18.0625C6.4875 19.1875 5.5 20.7375 5.5 22.3875C5.5 24.0375 6.4875 25.575 8.225 26.6875C10.15 27.925 12.575 28.5625 15 28.5625C17.425 28.5625 19.85 27.925 21.775 26.6875C23.5125 25.5625 24.5 24.025 24.5 22.3625C24.4875 20.7375 23.5125 19.2 21.7875 18.0625Z"
                            fill="#171717"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {doc.name} {doc.lastname}
                        </p>
                        {doc.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {doc.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Usage indicator */}
                    {doc.usage !== undefined && doc.usage !== null && (
                      <div className="flex flex-col items-end ml-4 mr-3">
                        <span className="text-sm font-medium text-gray-700">
                          {doc.usage}%
                        </span>
                        <div className="w-16 h-2 bg-gray-300 rounded-full mt-1">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              doc.usage > 80
                                ? "bg-red-500"
                                : doc.usage > 60
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }`}
                            style={{ width: `${Math.min(doc.usage, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Revoke Button */}
                    <Button
                      varient="outline"
                      className="!px-3 !py-1.5 !text-xs bg-red-50 border-red-300 text-red-600 hover:bg-red-100 disabled:opacity-50 flex items-center gap-2 min-w-[80px] justify-center"
                      onClick={() =>
                        handleRevokePermission(doc.doctor_id, doc.name)
                      }
                      disabled={togglingPermissions[doc.doctor_id]}
                    >
                      {togglingPermissions[doc.doctor_id] ? (
                        <LoadingSpinner
                          variant="spinner"
                          size="xs"
                          color="gray"
                        />
                      ) : (
                        "Revoke"
                      )}
                    </Button>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                  <p className="text-sm">No doctors have access yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Divider */}
          {doctorsWithoutAccess.length > 0 && (
            <div className="border-t border-gray-200"></div>
          )}

          {/* Doctors without Access Section */}
          {doctorsWithoutAccess.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 8L22 12M22 12L18 16M22 12H12M15 4.20404C13.7252 3.43827 12.2452 3 10.6667 3C5.8802 3 2 6.8802 2 11.6667C2 16.4531 5.8802 20.3333 10.6667 20.3333C12.2452 20.3333 13.7252 19.8951 15 19.1293"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Available Doctors ({doctorsWithoutAccess.length})
              </h3>
              <div className="space-y-2">
                {doctorsWithoutAccess.map((doc) => (
                  <div
                    key={doc.doctor_id}
                    className="flex items-center justify-between py-3 px-4 w-full bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex-shrink-0">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 30 31"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="opacity-60"
                        >
                          <path
                            opacity="0.4"
                            d="M15 2.5625C11.4875 2.5625 8.625 5.425 8.625 8.9375C8.625 12.3875 11.3125 15.1875 14.8375 15.2625C14.9375 15.25 15.0375 15.25 15.1125 15.2625C15.1375 15.2625 15.15 15.2625 15.175 15.2625C15.1875 15.2625 15.1875 15.2625 15.2 15.2625C18.6625 15.1875 21.35 12.3875 21.375 8.9375C21.375 5.425 18.5125 2.5625 15 2.5625Z"
                            fill="#171717"
                          />
                          <path
                            d="M21.7875 18.0625C17.9625 15.5625 12.0875 15.5625 8.2375 18.0625C6.4875 19.1875 5.5 20.7375 5.5 22.3875C5.5 24.0375 6.4875 25.575 8.225 26.6875C10.15 27.925 12.575 28.5625 15 28.5625C17.425 28.5625 19.85 27.925 21.775 26.6875C23.5125 25.5625 24.5 24.025 24.5 22.3625C24.4875 20.7375 23.5125 19.2 21.7875 18.0625Z"
                            fill="#171717"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {doc.name}
                        </p>
                        {doc.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {doc.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Grant Button */}
                    <Button
                      varient="primary"
                      className="!px-3 !py-1.5 !text-xs disabled:opacity-50 flex items-center gap-2 min-w-[100px] justify-center"
                      onClick={() =>
                        handleGrantPermission(doc.doctor_id, doc.name)
                      }
                      disabled={togglingPermissions[doc.doctor_id]}
                    >
                      {togglingPermissions[doc.doctor_id] ? (
                        <LoadingSpinner
                          variant="spinner"
                          size="xs"
                          color="white"
                        />
                      ) : (
                        "Grant Access"
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {doctors.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-gray-500">
              <svg
                width="48"
                height="48"
                viewBox="0 0 30 31"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="mb-3 opacity-50"
              >
                <path
                  opacity="0.4"
                  d="M15 2.5625C11.4875 2.5625 8.625 5.425 8.625 8.9375C8.625 12.3875 11.3125 15.1875 14.8375 15.2625C14.9375 15.25 15.0375 15.25 15.1125 15.2625C15.1375 15.2625 15.15 15.2625 15.175 15.2625C15.1875 15.2625 15.1875 15.2625 15.2 15.2625C18.6625 15.1875 21.35 12.3875 21.375 8.9375C21.375 5.425 18.5125 2.5625 15 2.5625Z"
                  fill="currentColor"
                />
                <path
                  d="M21.7875 18.0625C17.9625 15.5625 12.0875 15.5625 8.2375 18.0625C6.4875 19.1875 5.5 20.7375 5.5 22.3875C5.5 24.0375 6.4875 25.575 8.225 26.6875C10.15 27.925 12.575 28.5625 15 28.5625C17.425 28.5625 19.85 27.925 21.775 26.6875C23.5125 25.5625 24.5 24.025 24.5 22.3625C24.4875 20.7375 23.5125 19.2 21.7875 18.0625Z"
                  fill="currentColor"
                />
              </svg>
              <p className="text-center">No doctors available.</p>
            </div>
          )}
        </div>
      </Modal>

      {/* Delete Button */}
      {!isDoctorPage && (
        <div className="col-span-1 flex justify-center">
          <Button className="p-1" onClick={() => setDeleteDeviceModal(true)}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 30 31"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M26.3376 7.0375C24.3251 6.8375 22.3126 6.6875 20.2876 6.575V6.5625L20.0126 4.9375C19.8251 3.7875 19.5501 2.0625 16.6251 2.0625H13.3501C10.4376 2.0625 10.1626 3.7125 9.96257 4.925L9.70008 6.525C8.53757 6.6 7.37507 6.675 6.21257 6.7875L3.66257 7.0375C3.13757 7.0875 2.76257 7.55 2.81257 8.0625C2.86257 8.575 3.31257 8.95 3.83757 8.9L6.38758 8.65C12.9376 8 19.5376 8.25 26.1626 8.9125C26.2001 8.9125 26.2251 8.9125 26.2626 8.9125C26.7376 8.9125 27.1501 8.55 27.2001 8.0625C27.2376 7.55 26.8626 7.0875 26.3376 7.0375Z"
                fill="#121212"
              />
              <path
                opacity="0.3991"
                d="M24.0374 10.675C23.7374 10.3625 23.3249 10.1875 22.8999 10.1875H7.09993C6.67493 10.1875 6.24993 10.3625 5.96243 10.675C5.67493 10.9875 5.51243 11.4125 5.53743 11.85L6.31243 24.675C6.44993 26.575 6.62493 28.95 10.9874 28.95H19.0124C23.3749 28.95 23.5499 26.5875 23.6874 24.675L24.4624 11.8625C24.4874 11.4125 24.3249 10.9875 24.0374 10.675Z"
                fill="#121212"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.9751 21.75C11.9751 21.2322 12.3948 20.8125 12.9126 20.8125H17.0751C17.5929 20.8125 18.0126 21.2322 18.0126 21.75C18.0126 22.2678 17.5929 22.6875 17.0751 22.6875H12.9126C12.3948 22.6875 11.9751 22.2678 11.9751 21.75Z"
                fill="#121212"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10.9375 16.75C10.9375 16.2322 11.3572 15.8125 11.875 15.8125H18.125C18.6428 15.8125 19.0625 16.2322 19.0625 16.75C19.0625 17.2678 18.6428 17.6875 18.125 17.6875H11.875C11.3572 17.6875 10.9375 17.2678 10.9375 16.75Z"
                fill="#121212"
              />
            </svg>
          </Button>
        </div>
      )}

      {/* Device Icon, Name, and Serial Number - 3 columns */}
      <div className="col-span-3 md:col-span-2 flex items-center gap-3">
        <div className="flex-shrink-0">
          <svg
            width="32"
            height="32"
            viewBox="0 0 45 45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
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
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-gray-800 truncate">{name}</h3>
          <p className="text-xs text-gray-500 font-mono truncate mt-0.5">
            {deviceSN}
          </p>
        </div>
      </div>

      {/* Status Badges - 3 columns */}
      <div className="col-span-3 md:col-span-2 flex justify-center">
        <DeviceStatusBadge
          isOnline={isOnline}
          isRunning={isRunning}
          isActive={isToggled}
          remainingSeconds={remainingSeconds}
          compact={false}
        />
      </div>

      {/* Doctor Using - 2 columns */}
      {!isDoctorPage ? (
        <div className="col-span-2 flex justify-center">
          <button
            className="flex items-center gap-2 bg-gray-200 rounded-md px-3 py-1.5 cursor-pointer hover:bg-gray-300 transition-colors"
            onClick={() => setDoctorDeviceUsage(true)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 25 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                opacity="0.4"
                d="M12.25 2C9.63 2 7.5 4.13 7.5 6.75C7.5 9.32 9.51 11.4 12.13 11.49C12.21 11.48 12.29 11.48 12.35 11.49C12.37 11.49 12.38 11.49 12.4 11.49C12.41 11.49 12.41 11.49 12.42 11.49C14.98 11.4 16.99 9.32 17 6.75C17 4.13 14.87 2 12.25 2Z"
                fill="#171717"
              />
              <path
                d="M17.33 14.1499C14.54 12.2899 9.98996 12.2899 7.17996 14.1499C5.90996 14.9999 5.20996 16.1499 5.20996 17.3799C5.20996 18.6099 5.90996 19.7499 7.16996 20.5899C8.56996 21.5299 10.41 21.9999 12.25 21.9999C14.09 21.9999 15.93 21.5299 17.33 20.5899C18.59 19.7399 19.29 18.5999 19.29 17.3599C19.28 16.1299 18.59 14.9899 17.33 14.1499Z"
                fill="#171717"
              />
            </svg>
            <span className="text-sm font-medium text-gray-700">
              {doctorUsingDevice.length}
            </span>
          </button>
        </div>
      ) : (
        <div className="col-span-2"></div>
      )}

      {/* Busy Report ID - 2 columns */}
      {!isDoctorPage && (
        <div className="col-span-2 flex justify-center">
          {busyReportId ? (
            <div className="bg-blue-50 border border-blue-300 rounded px-2 py-1">
              <p className="text-xs text-blue-700 font-medium">
                Report #{busyReportId}
              </p>
            </div>
          ) : (
            <span className="text-xs text-gray-400">—</span>
          )}
        </div>
      )}

      {/* Device Usage - 2 columns */}
      {!isDoctorPage ? (
        <div className="col-span-2 flex flex-col items-center">
          <span className="text-sm font-medium text-gray-700">{usage}%</span>
          <div className="w-12 h-1 bg-gray-400 rounded-full mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                usage > 80
                  ? "bg-red-500"
                  : usage > 60
                  ? "bg-yellow-500"
                  : "bg-green-500"
              }`}
              style={{ width: `${usage}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <div className="col-span-2"></div>
      )}

      {/* Toggle Button - 1 column */}
      <div className="col-span-1 flex justify-center">
        <button
          onClick={handleToggleDevice}
          disabled={isTogglingDevice}
          className={`transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded-full p-1 ${
            isToggled ? "text-gray-800" : "text-gray-400"
          } ${isTogglingDevice ? "opacity-50 cursor-not-allowed" : ""}`}
          aria-label={`Toggle device ${isToggled ? "off" : "on"}`}
          title={`Turn device ${isToggled ? "off" : "on"}`}
        >
          {isTogglingDevice ? (
            <LoadingSpinner variant="spinner" size="sm" color="gray" />
          ) : isToggled ? (
            <svg
              width="28"
              height="28"
              viewBox="0 0 30 31"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-colors duration-300"
            >
              <path
                d="M17.325 5.3252H12.675C7.0625 5.3252 2.5 9.8877 2.5 15.5002C2.5 21.1127 7.0625 25.6752 12.675 25.6752H17.325C22.9375 25.6752 27.5 21.1127 27.5 15.5002C27.5 9.8877 22.9375 5.3252 17.325 5.3252ZM17.325 21.0252C14.275 21.0252 11.8 18.5502 11.8 15.5002C11.8 12.4502 14.275 9.9752 17.325 9.9752C20.375 9.9752 22.85 12.4502 22.85 15.5002C22.85 18.5502 20.375 21.0252 17.325 21.0252Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <svg
              width="28"
              height="28"
              viewBox="0 0 30 31"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-colors duration-300"
            >
              <path
                d="M12.5 5.5H17.5C23.025 5.5 27.5 9.975 27.5 15.5C27.5 21.025 23.025 25.5 17.5 25.5H12.5C6.975 25.5 2.5 21.025 2.5 15.5C2.5 9.975 6.975 5.5 12.5 5.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                opacity="0.4"
                d="M12.5 20.5C15.2614 20.5 17.5 18.2614 17.5 15.5C17.5 12.7386 15.2614 10.5 12.5 10.5C9.73858 10.5 7.5 12.7386 7.5 15.5C7.5 18.2614 9.73858 20.5 12.5 20.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
