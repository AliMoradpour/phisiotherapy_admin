import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Plus, X } from "lucide-react";

// Components
import Button from "../UI/Button";
import Modal from "../UI/Modal";
import DashedHr from "../UI/DashedHr";

// Redux
import { grantDevicePermission, revokeDevicePermission } from "../redux/slices/adminSlice";

// Hooks
import { useDoctorPage } from "../hooks/useLocationPage";

// ====================== UTILS ======================
const getProfileSrc = (profile) => {
  if (!profile) return "/assets/doctorProfile.jpg";
  if (profile.startsWith("data:") || profile.startsWith("http")) return profile;
  return `data:image/jpeg;base64,${profile}`;
};

// ====================== SUB COMPONENTS ======================
const DeviceIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      opacity="0.4"
      d="M22.17 6.91V13.41H2.19995V6.91C2.19995 4.48 4.17995 2.5 6.60995 2.5H17.76C20.19 2.5 22.17 4.48 22.17 6.91Z"
      fill="currentColor"
    />
    <path
      d="M2.19995 13.4199V13.6199C2.19995 16.0599 4.17995 18.0299 6.60995 18.0299H10.45C11 18.0299 11.45 18.4799 11.45 19.0299V19.9999C11.45 20.5499 11 20.9999 10.45 20.9999H8.02995C7.61995 20.9999 7.27995 21.3399 7.27995 21.7499C7.27995 22.1599 7.60995 22.4999 8.02995 22.4999H16.38C16.79 22.4999 17.13 22.1599 17.13 21.7499C17.13 21.3399 16.79 20.9999 16.38 20.9999H13.96C13.41 20.9999 12.96 20.5499 12.96 19.9999V19.0299C12.96 18.4799 13.41 18.0299 13.96 18.0299H17.77C20.21 18.0299 22.18 16.0499 22.18 13.6199V13.4199H2.19995Z"
      fill="currentColor"
    />
  </svg>
);

const DeviceListItem = ({ device, onAction, actionType, isProcessing }) => (
  <li
    className={`flex items-center gap-3 py-3 px-4 text-sm rounded-lg transition-colors ${
      actionType === "revoke"
        ? "bg-red-50 border border-red-200 hover:bg-red-100"
        : "bg-green-50 border border-green-200 hover:bg-green-100"
    }`}>
    <button
      aria-label={`${actionType === "revoke" ? "Revoke" : "Grant"} access to ${device.name}`}
      className={`border rounded-lg p-1 duration-200 transition cursor-pointer flex-shrink-0 ${
        actionType === "revoke"
          ? "text-red-500 border-red-300 hover:bg-red-500 hover:text-white hover:border-red-500"
          : "text-green-500 border-green-300 hover:bg-green-500 hover:text-white hover:border-green-500"
      }`}
      onClick={() => onAction(device.id)}
      disabled={isProcessing}
      title={actionType === "revoke" ? "Revoke Access" : "Grant Access"}>
      {isProcessing ? (
        <div className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full" />
      ) : actionType === "revoke" ? (
        <X className="size-4" />
      ) : (
        <Plus className="size-4" />
      )}
    </button>
    <div className="flex-1">
      <p className="font-medium text-gray-900">{device.name}</p>
      <p className="text-xs text-gray-600">
        {device.model_number} • {device.serial_number} •
        <span className={`ml-1 ${device.is_online ? "text-green-600" : "text-gray-500"}`}>
          {device.is_online ? "Online" : "Offline"}
        </span>
      </p>
    </div>
  </li>
);

const ManageDevicesModal = ({
  isOpen,
  onClose,
  doctorId,
  doctorName,
  profileSrc,
  assignedDevices,
  availableDevices,
  onGrantDevice,
  onRevokeDevice,
  searchTerm,
  setSearchTerm,
  filterDevices,
  processingDevices,
}) => (
  <Modal open={isOpen} onClose={onClose} title="Manage Device Permissions" size="lg">
    {/* Doctor Header */}
    <div className="flex items-center gap-3 mb-4">
      <img src={profileSrc} alt={`${doctorName} profile`} className="w-10 h-10 rounded-full object-cover" />
      <div>
        <h4 className="font-semibold text-base">Dr. {doctorName}</h4>
        <p className="text-xs text-gray-500">ID: {doctorId}</p>
      </div>
    </div>

    {/* Search */}
    <input
      type="text"
      placeholder="Search devices by name, model, or serial number..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="w-full border rounded-md px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    />

    {/* Assigned Devices */}
    <h5 className="font-medium text-sm text-gray-700 mb-3">Assigned Devices ({assignedDevices.length})</h5>
    {assignedDevices.length > 0 ? (
      <div className="max-h-48 overflow-y-auto mb-6">
        <ul className="space-y-2">
          {filterDevices(assignedDevices).map((device) => (
            <DeviceListItem
              key={device.id}
              device={device}
              onAction={onRevokeDevice}
              actionType="revoke"
              isProcessing={processingDevices.has(device.id)}
            />
          ))}
        </ul>
      </div>
    ) : (
      <p className="text-sm text-gray-500 mb-6 py-4 text-center bg-gray-50 rounded-lg">
        No devices assigned. Grant access to devices below.
      </p>
    )}

    <DashedHr className="my-4" />

    {/* Available Devices */}
    <h5 className="font-medium text-sm text-gray-700 mb-3">Available Devices ({availableDevices.length})</h5>
    {availableDevices.length > 0 ? (
      <div className="max-h-48 overflow-y-auto">
        <ul className="space-y-2">
          {filterDevices(availableDevices).map((device) => (
            <DeviceListItem
              key={device.id}
              device={device}
              onAction={onGrantDevice}
              actionType="grant"
              isProcessing={processingDevices.has(device.id)}
            />
          ))}
        </ul>
      </div>
    ) : (
      <p className="text-sm text-gray-500 py-4 text-center bg-gray-50 rounded-lg">
        No more devices available to assign.
      </p>
    )}

    {/* No Search Results */}
    {searchTerm && filterDevices([...assignedDevices, ...availableDevices]).length === 0 && (
      <p className="text-sm text-gray-500 py-4 text-center">No devices found matching "{searchTerm}"</p>
    )}
  </Modal>
);

// ====================== MAIN COMPONENT ======================
export default function Doctor({
  id,
  name,
  profile = "/assets/doctorProfile.jpg",
  devices = [],
  patient,
  usage,
  canceledPatient,
  isChecked,
  handleCheck,
  docUrl,
  onDelete,
  isLoadingDelete,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isDoctorPage = useDoctorPage();

  // Redux state
  const allDevices = useSelector((state) => state.admin?.devices || []);

  // Modal states
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [assignmentModal, setAssignmentModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [processingDevices, setProcessingDevices] = useState(new Set());

  // Refs for click outside
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  // ====================== COMPUTED VALUES ======================
  const profileSrc = useMemo(() => getProfileSrc(profile), [profile]);

  const { assignedDevices, availableDevices } = useMemo(() => {
    if (!allDevices.length) return { assignedDevices: [], availableDevices: [] };

    const doctorDeviceIds = devices.map((d) => d.id ?? d);
    const assigned = allDevices.filter((d) => doctorDeviceIds.includes(d.id));
    const available = allDevices.filter((d) => !doctorDeviceIds.includes(d.id));

    return { assignedDevices: assigned, availableDevices: available };
  }, [allDevices, devices]);

  // ====================== HANDLERS ======================
  const handleClickOutside = useCallback((event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      setShowDropdown(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  const handleCheckboxChange = useCallback(
    (e) => {
      e.stopPropagation();
      handleCheck(id);
    },
    [id, handleCheck]
  );

  const handleActionClick = useCallback(
    (e) => {
      e.stopPropagation();
      setShowDropdown(!showDropdown);
    },
    [showDropdown]
  );

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await onDelete(id);
    } catch (err) {
      toast.error(`Failed to delete Dr. ${name}`);
    } finally {
      setDeleteDocModal(false);
    }
  }, [id, name, onDelete]);

  const handleGrantDevice = useCallback(
    async (deviceId) => {
      const deviceToGrant = availableDevices.find((d) => d.id === deviceId);
      if (!deviceToGrant) return;

      setProcessingDevices((prev) => new Set(prev).add(deviceId));

      try {
        await dispatch(grantDevicePermission({ doctorId: id, deviceId })).unwrap();
        toast.success(`Successfully granted access to ${deviceToGrant.name}`);
      } catch (error) {
        toast.error(`Failed to grant access to ${deviceToGrant.name}`);
        console.error("Error granting device permission:", error);
      } finally {
        setProcessingDevices((prev) => {
          const newSet = new Set(prev);
          newSet.delete(deviceId);
          return newSet;
        });
      }
    },
    [dispatch, id, availableDevices]
  );

  const handleRevokeDevice = useCallback(
    async (deviceId) => {
      const deviceToRevoke = assignedDevices.find((d) => d.id === deviceId);
      if (!deviceToRevoke) return;

      setProcessingDevices((prev) => new Set(prev).add(deviceId));

      try {
        await dispatch(revokeDevicePermission({ doctorId: id, deviceId })).unwrap();
        toast.success(`Successfully revoked access to ${deviceToRevoke.name}`);
      } catch (error) {
        toast.error(`Failed to revoke access to ${deviceToRevoke.name}`);
        console.error("Error revoking device permission:", error);
      } finally {
        setProcessingDevices((prev) => {
          const newSet = new Set(prev);
          newSet.delete(deviceId);
          return newSet;
        });
      }
    },
    [dispatch, id, assignedDevices]
  );

  const filterDevices = useCallback(
    (devicesList) => {
      if (!searchTerm) return devicesList;
      const searchLower = searchTerm.toLowerCase();
      return devicesList.filter((device) =>
        [device.name, device.serial_number, device.model_number].some((field) =>
          field?.toLowerCase().includes(searchLower)
        )
      );
    },
    [searchTerm]
  );

  const handleRowClick = useCallback(() => {
    navigate(docUrl);
  }, [navigate, docUrl]);

  // ====================== RENDER ======================
  return (
    <>
      <div
        onClick={handleRowClick}
        className={`w-full grid grid-cols-12 items-center gap-4 my-2 py-3 px-2 rounded-lg transition-colors cursor-pointer ${
          isChecked ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
        }`}>
        {/* Checkbox */}
        <div className="col-span-1 flex justify-center" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            className="w-3.5 cursor-pointer accent-gray-400"
            checked={isChecked}
            onChange={handleCheckboxChange}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {/* Doctor Profile & Name */}
        <div className="col-span-4 flex items-center gap-3">
          <img src={profileSrc} alt={`Dr. ${name}`} className="w-10 h-10 rounded-full object-cover" />
          <p className="text-sm font-bold truncate">
            <span className="text-xs font-light mr-1">Dr.</span>
            {name}
          </p>
        </div>

        {/* Device Count */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <DeviceIcon />
          <p className="font-bold text-sm">{devices.length}</p>
        </div>

        {/* Patient Count */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <svg width="20" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M21.4898 22C21.4898 22.28 21.2698 22.5 20.9898 22.5H3.80981C3.52981 22.5 3.30981 22.28 3.30981 22C3.30981 17.86 7.38981 14.5 12.3998 14.5C13.4298 14.5 14.4298 14.64 15.3498 14.91C14.7598 15.61 14.3998 16.52 14.3998 17.5C14.3998 18.25 14.6098 18.96 14.9798 19.56C15.1798 19.9 15.4398 20.21 15.7398 20.47C16.4398 21.11 17.3698 21.5 18.3998 21.5C19.5198 21.5 20.5298 21.04 21.2498 20.3C21.4098 20.84 21.4898 21.41 21.4898 22Z"
              fill="currentColor"
            />
            <path
              d="M21.3699 14.83C20.6499 14.01 19.5799 13.5 18.3999 13.5C17.2799 13.5 16.2599 13.96 15.5299 14.71C14.8299 15.43 14.3999 16.42 14.3999 17.5C14.3999 18.25 14.6099 18.96 14.9799 19.56C15.1799 19.9 15.4399 20.21 15.7399 20.47C16.4399 21.11 17.3699 21.5 18.3999 21.5C19.8599 21.5 21.1299 20.72 21.8199 19.56C22.0299 19.22 22.1899 18.83 22.2799 18.43C22.3599 18.13 22.3999 17.82 22.3999 17.5C22.3999 16.48 22.0099 15.54 21.3699 14.83ZM19.8999 18.23H19.1499V19.01C19.1499 19.42 18.8099 19.76 18.3999 19.76C17.9899 19.76 17.6499 19.42 17.6499 19.01V18.23H16.8999C16.4899 18.23 16.1499 17.89 16.1499 17.48C16.1499 17.07 16.4899 16.73 16.8999 16.73H17.6499V16.02C17.6499 15.61 17.9899 15.27 18.3999 15.27C18.8099 15.27 19.1499 15.61 19.1499 16.02V16.73H19.8999C20.3099 16.73 20.6499 17.07 20.6499 17.48C20.6499 17.89 20.3099 18.23 19.8999 18.23Z"
              fill="currentColor"
            />
            <path
              d="M12.3999 12.5C15.1613 12.5 17.3999 10.2614 17.3999 7.5C17.3999 4.73858 15.1613 2.5 12.3999 2.5C9.63848 2.5 7.3999 4.73858 7.3999 7.5C7.3999 10.2614 9.63848 12.5 12.3999 12.5Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{patient}</p>
        </div>

        {/* Canceled Patient (if doctor page) */}
        {isDoctorPage && (
          <div className="col-span-2 flex items-center justify-center gap-1">
            <svg width="20" height="20" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.6001 2C9.9801 2 7.8501 4.13 7.8501 6.75C7.8501 9.32 9.8601 11.4 12.4801 11.49C12.5601 11.48 12.6401 11.48 12.7001 11.49C12.7201 11.49 12.7301 11.49 12.7501 11.49C12.7601 11.49 12.7601 11.49 12.7701 11.49C15.3301 11.4 17.3401 9.32 17.3501 6.75C17.3501 4.13 15.2201 2 12.6001 2Z"
                fill="currentColor"
              />
              <path
                opacity="0.4"
                d="M17.6801 14.1499C14.8901 12.2899 10.3401 12.2899 7.53006 14.1499C6.26006 14.9999 5.56006 16.1499 5.56006 17.3799C5.56006 18.6099 6.26006 19.7499 7.52006 20.5899C8.92006 21.5299 10.7601 21.9999 12.6001 21.9999C14.4401 21.9999 16.2801 21.5299 17.6801 20.5899C18.9401 19.7399 19.6401 18.5999 19.6401 17.3599C19.6301 16.1299 18.9401 14.9899 17.6801 14.1499Z"
                fill="currentColor"
              />
              <path
                d="M13.6601 17.3802L14.5401 16.5002C14.8301 16.2102 14.8301 15.7302 14.5401 15.4402C14.2501 15.1502 13.7701 15.1502 13.4801 15.4402L12.6001 16.3202L11.7201 15.4402C11.4301 15.1502 10.9501 15.1502 10.6601 15.4402C10.3701 15.7302 10.3701 16.2102 10.6601 16.5002L11.5401 17.3802L10.6601 18.2602C10.3701 18.5502 10.3701 19.0302 10.6601 19.3202C10.8101 19.4702 11.0001 19.5402 11.1901 19.5402C11.3801 19.5402 11.5701 19.4702 11.7201 19.3202L12.6001 18.4402L13.4801 19.3202C13.6301 19.4702 13.8201 19.5402 14.0101 19.5402C14.2001 19.5402 14.3901 19.4702 14.5401 19.3202C14.8301 19.0302 14.8301 18.5502 14.5401 18.2602L13.6601 17.3802Z"
                fill="currentColor"
              />
            </svg>
            <p className="font-bold text-sm">{canceledPatient}</p>
          </div>
        )}

        {/* Usage Progress */}
        <div className={`${isDoctorPage ? "col-span-2" : "col-span-4"} flex flex-col items-center`}>
          <span className="text-sm font-medium">{usage}%</span>
          <div className="w-12 h-1 bg-gray-200 rounded-full mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                usage > 80 ? "bg-red-500" : usage > 60 ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${usage}%` }}
            />
          </div>
        </div>

        {/* Actions Dropdown */}
        <div className="col-span-1 flex justify-center relative" onClick={(e) => e.stopPropagation()}>
          {isDoctorPage ? (
            <>
              <button
                ref={buttonRef}
                type="button"
                onClick={handleActionClick}
                className={`rounded-full p-1.5 cursor-pointer transition-colors ${
                  isChecked ? "text-white hover:bg-gray-600" : "text-black hover:bg-gray-200"
                }`}
                aria-label="More options"
                aria-expanded={showDropdown}
                aria-haspopup="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12C1.25 6.07 6.07 1.25 12 1.25C17.93 1.25 22.75 6.07 22.75 12C22.75 17.93 17.93 22.75 12 22.75ZM12 2.75C6.9 2.75 2.75 6.9 2.75 12C2.75 17.1 6.9 21.25 12 21.25C17.1 21.25 21.25 17.1 21.25 12C21.25 6.9 17.1 2.75 12 2.75Z"
                    fill="currentColor"
                  />
                  <path
                    d="M12 13C11.44 13 11 12.55 11 12C11 11.45 11.45 11 12 11C12.55 11 13 11.45 13 12C13 12.55 12.56 13 12 13Z"
                    fill="currentColor"
                  />
                  <path
                    d="M16 13C15.44 13 15 12.55 15 12C15 11.45 15.45 11 16 11C16.55 11 17 11.45 17 12C17 12.55 16.56 13 16 13Z"
                    fill="currentColor"
                  />
                  <path
                    d="M8 13C7.44 13 7 12.55 7 12C7 11.45 7.45 11 8 11C8.55 11 9 11.45 9 12C9 12.55 8.56 13 8 13Z"
                    fill="currentColor"
                  />
                </svg>
              </button>

              {showDropdown && (
                <div
                  ref={dropdownRef}
                  className="absolute right-10 top-7 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg px-2 py-2 z-50 min-w-[200px]"
                  role="menu">
                  <div className="flex flex-col gap-1">
                    <Button
                      className="flex items-center gap-2 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 justify-start"
                      onClick={() => {
                        setAssignmentModal(true);
                        setShowDropdown(false);
                      }}
                      role="menuitem">
                      <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M2.57495 6.10824C2.57495 5.42491 3.09163 4.64991 3.7333 4.39158L8.37494 2.4916C9.41661 2.0666 10.5916 2.0666 11.6333 2.4916L16.275 4.39158C16.9083 4.64991 17.4333 5.42491 17.4333 6.10824V9.76658C17.4333 13.8416 14.4749 17.6582 10.4333 18.7749C10.1583 18.8499 9.85829 18.8499 9.58329 18.7749C5.54162 17.6582 2.58329 13.8416 2.58329 9.76658"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.99992 10.9163C10.9204 10.9163 11.6666 10.1701 11.6666 9.24967C11.6666 8.3292 10.9204 7.58301 9.99992 7.58301C9.07944 7.58301 8.33325 8.3292 8.33325 9.24967C8.33325 10.1701 9.07944 10.9163 9.99992 10.9163Z"
                          stroke="currentColor"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M10 10.916V13.416"
                          stroke="currentColor"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Manage Devices
                    </Button>

                    <Button
                      className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
                      onClick={() => {
                        navigate(docUrl);
                        setShowDropdown(false);
                      }}
                      role="menuitem">
                      <div className="flex items-center gap-2 w-full">
                        <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M10 7.27539V11.3004"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M3.5334 5.66706C3.5334 4.78372 4.2584 4.05872 5.14173 4.05872H6.5834C6.91673 4.05872 7.3834 3.88372 7.6334 3.67539L8.95006 2.55039C9.5334 2.05872 10.4751 2.05872 11.0417 2.55039L12.3584 3.67539C12.6084 3.88372 13.0834 4.05872 13.4167 4.05872H14.8334C15.7167 4.05872 16.4417 4.78372 16.4417 5.66706V7.08372C16.4417 7.41706 16.6167 7.88372 16.8251 8.13372L17.9501 9.45039C18.4417 10.0337 18.4417 10.9754 17.9501 11.5421L16.8251 12.8587C16.6167 13.1087 16.4417 13.5754 16.4417 13.9087V15.3254C16.4417 16.2087 15.7167 16.9337 14.8334 16.9337H13.4167C13.0834 16.9337 12.6167 17.1087 12.3667 17.3171L11.0501 18.4421C10.4667 18.9337 9.52506 18.9337 8.9584 18.4421L7.64173 17.3171C7.39173 17.1087 6.91673 16.9337 6.59173 16.9337H5.14173C4.2584 16.9337 3.5334 16.2087 3.5334 15.3254V13.9004C3.5334 13.5754 3.36673 13.1004 3.1584 12.8587L2.0334 11.5337C1.55007 10.9587 1.55007 10.0254 2.0334 9.45039L2.50007 8.90039"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9.99536 13.833H10.0028"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Information
                      </div>
                    </Button>

                    <Button
                      className="flex items-center gap-2 text-xs bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 justify-start"
                      onClick={() => {
                        setDeleteDocModal(true);
                        setShowDropdown(false);
                      }}
                      role="menuitem">
                      <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M1.66675 11.3753V13.0003C1.66675 17.167 3.33341 18.8337 7.50008 18.8337H12.5001C16.6667 18.8337 18.3334 17.167 18.3334 13.0003V8.00033C18.3334 3.83366 16.6667 2.16699 12.5001 2.16699H7.50008C3.33341 2.16699 1.66675 3.83366 1.66675 8.00033"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M14.9166 8.0416C13.0999 7.85827 11.2666 7.7666 9.44158 7.7666C8.35825 7.7666 7.27492 7.82493 6.19992 7.93327L5.08325 8.0416"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8.09155 7.49121L8.20822 6.77454C8.29155 6.25787 8.35821 5.86621 9.28321 5.86621H10.7165C11.6415 5.86621 11.7082 6.27454 11.7915 6.77454L11.9082 7.48288"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M13.7417 8.10742L13.3833 13.6074C13.325 14.4657 13.275 15.1324 11.75 15.1324H8.24167C6.71667 15.1324 6.66666 14.4657 6.60833 13.6074L6.25 8.10742"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(docUrl);
              }}
              className={`rounded-full p-1.5 hover:bg-gray-200 cursor-pointer transition-colors ${
                isChecked ? "bg-gray-500" : "bg-gray-300"
              }`}
              aria-label="View doctor details">
              <svg width="20" height="20" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  opacity="0.4"
                  d="M26.5625 11.4371C23.675 6.89961 19.45 4.28711 15 4.28711C12.775 4.28711 10.6125 4.93711 8.6375 6.14961C6.6625 7.37461 4.8875 9.16211 3.4375 11.4371C2.1875 13.3996 2.1875 16.5871 3.4375 18.5496C6.325 23.0996 10.55 25.6996 15 25.6996C17.225 25.6996 19.3875 25.0496 21.3625 23.8371C23.3375 22.6121 25.1125 20.8246 26.5625 18.5496C27.8125 16.5996 27.8125 13.3996 26.5625 11.4371ZM15 20.0496C12.2 20.0496 9.95 17.7871 9.95 14.9996C9.95 12.2121 12.2 9.94961 15 9.94961C17.8 9.94961 20.05 12.2121 20.05 14.9996C20.05 17.7871 17.8 20.0496 15 20.0496Z"
                  fill="currentColor"
                />
                <path
                  d="M15 11.4248C13.0375 11.4248 11.4375 13.0248 11.4375 14.9998C11.4375 16.9623 13.0375 18.5623 15 18.5623C16.9625 18.5623 18.575 16.9623 18.575 14.9998C18.575 13.0373 16.9625 11.4248 15 11.4248Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteDocModal} onClose={() => setDeleteDocModal(false)} title="Delete Doctor" size="md">
        <div className="w-full flex flex-col gap-6 items-center p-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <div className="text-center">
            <h5 className="font-semibold text-lg text-gray-900 mb-2">Delete Dr. {name}</h5>
            <p className="font-light text-sm text-gray-600">
              Are you sure you want to delete this doctor? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-4">
            <Button varient="outline" onClick={() => setDeleteDocModal(false)} className="!px-4 !py-2">
              Cancel
            </Button>
            <Button
              varient="danger"
              className="bg-red-500 hover:bg-red-600 text-white !px-4 !py-2"
              onClick={handleDeleteConfirm}
              disabled={isLoadingDelete}>
              {isLoadingDelete ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Manage Devices Modal */}
      <ManageDevicesModal
        isOpen={assignmentModal}
        onClose={() => {
          setAssignmentModal(false);
          setSearchTerm("");
        }}
        doctorId={id}
        doctorName={name}
        profileSrc={profileSrc}
        assignedDevices={assignedDevices}
        availableDevices={availableDevices}
        onGrantDevice={handleGrantDevice}
        onRevokeDevice={handleRevokeDevice}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterDevices={filterDevices}
        processingDevices={processingDevices}
      />
    </>
  );
}
