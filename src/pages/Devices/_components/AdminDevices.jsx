import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import Modal from "../../../UI/Modal";
import TextInput from "../../../UI/TextInput";
import Button from "../../../UI/Button";
import Device from "../../../components/Device";
import DashedHr from "../../../UI/DashedHr";
import TopMenu from "../../../components/TopMenu";
import DeviceTitle from "./DeviceTitle";
import { useDispatch, useSelector } from "react-redux";
import { addDevice, fetchAllDevices, fetchAllDoctors } from "../../../redux/slices/adminSlice";
import { toast } from "react-toastify";
import {
  formatSerialNumber,
  validateSerialNumberFormat,
  cleanSerialNumber,
  getSerialNumberPreview,
} from "../../../utils/serialNumberUtils";

// Validation schema - each field validates independently
const schema = yup.object({
  name: yup
    .string()
    .transform((value) => value?.trim() || "")
    .test("required", "Device Name is Required", (value) => {
      return value && value.length > 0;
    })
    .test("min", "Device name must be at least 2 characters", (value) => {
      if (!value) return true; // Skip if empty (handled by required)
      return value.length >= 2;
    })
    .test("max", "Device name must not exceed 50 characters", (value) => {
      if (!value) return true; // Skip if empty (handled by required)
      return value.length <= 50;
    }),
  sn: yup
    .string()
    .transform((value) => {
      if (!value) return value;
      return cleanSerialNumber(value);
    })
    .test("required", "Device Serial Number is Required", (value) => {
      return value && value.length > 0;
    })
    .test("format", "Serial number must be 16 alphanumeric characters (e.g., DC5WC3NRSKG52508)", (value) => {
      if (!value) return true; // Skip if empty (handled by required)
      return validateSerialNumberFormat(value);
    }),
});

export default function AdminDevices() {
  const dispatch = useDispatch();
  const { isLoading, devices } = useSelector((state) => state.admin);
  const [addDeviceModal, setAddDeviceModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingDevice, setIsAddingDevice] = useState(false);
  const [serialNumberPreview, setSerialNumberPreview] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const snValue = watch("sn");

  useEffect(() => {
    dispatch(fetchAllDevices());
    dispatch(fetchAllDoctors());
  }, [dispatch]);

  useEffect(() => {
    if (snValue) {
      setSerialNumberPreview(getSerialNumberPreview(snValue));
    } else {
      setSerialNumberPreview("");
    }
  }, [snValue]);

  // Handler for validation errors
  const onFormError = (errors) => {
    // Show toast for each validation error
    Object.values(errors).forEach((error) => {
      if (error.message) {
        toast.error(error.message);
      }
    });
  };

  const handleAddDevice = async (data) => {
    setIsAddingDevice(true);

    try {
      const formattedSerialNumber = formatSerialNumber(data.sn);

      if (!formattedSerialNumber || formattedSerialNumber.length !== 20) {
        toast.error("Invalid serial number format. Please enter exactly 16 alphanumeric characters.");
        setIsAddingDevice(false);
        return;
      }

      // Validate format: ER-XXXXXXXX-XXXXXXXX
      const formatRegex = /^ER-[A-Z0-9]{8}-[A-Z0-9]{8}$/;
      if (!formatRegex.test(formattedSerialNumber)) {
        toast.error("Serial number format must be: ER-XXXXXXXX-XXXXXXXX");
        setIsAddingDevice(false);
        return;
      }

      // Check for duplicate name (case-insensitive)
      const duplicateName = devices.some((device) => device.name.toLowerCase() === data.name.trim().toLowerCase());

      if (duplicateName) {
        toast.error("A device with this name already exists. Please choose a different name.");
        setIsAddingDevice(false);
        return;
      }

      // Check for duplicate serial number
      const existingDevice = devices.find((device) => device.serial_number === formattedSerialNumber);

      if (existingDevice) {
        toast.error(`This serial number is already used by device: "${existingDevice.name}"`);
        setIsAddingDevice(false);
        return;
      }

      const payload = {
        name: data.name.trim(),
        sn: formattedSerialNumber,
      };

      await dispatch(addDevice(payload)).unwrap();
      toast.success(`Device "${data.name.trim()}" added successfully!`);
      reset();
      setSerialNumberPreview("");
      setAddDeviceModal(false);
      await dispatch(fetchAllDevices());
    } catch (err) {
      const errorMessage = err?.response?.data?.detail || err?.message || err;

      if (typeof errorMessage === "string") {
        if (errorMessage.toLowerCase().includes("invalid") && errorMessage.toLowerCase().includes("serial")) {
          toast.error("Invalid serial number. Please ensure you're using a valid device serial number.");
        } else if (errorMessage.toLowerCase().includes("duplicate") || errorMessage.toLowerCase().includes("exists")) {
          toast.error("This device already exists in the system.");
        } else {
          toast.error(errorMessage);
        }
      } else {
        toast.error("Failed to add device. Please try again.");
      }
    } finally {
      setIsAddingDevice(false);
    }
  };

  const handleModalClose = () => {
    reset();
    setSerialNumberPreview("");
    setAddDeviceModal(false);
  };

  const filteredDevices = devices?.filter((device) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (device.name && device.name.toLowerCase().includes(searchLower)) ||
      (device.serial_number && device.serial_number.toLowerCase().includes(searchLower)) ||
      (device.id && device.id.toString().includes(searchTerm))
    );
  });

  return (
    <div className="h-full flex flex-col px-8 overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      <div className="flex justify-end flex-shrink-0">
        <Modal open={addDeviceModal} onClose={handleModalClose} title="Add New Device" size="lg">
          <form className="space-y-6" onSubmit={handleSubmit(handleAddDevice, onFormError)}>
            <div className="w-full">
              <TextInput
                label="Device Name"
                name="name"
                register={register}
                error={errors.name}
                disabled={isAddingDevice}
                placeholder="e.g., Examination Device 1"
              />
            </div>

            <div className="w-full">
              <div className="space-y-2">
                <TextInput
                  label="Device Serial Number"
                  name="sn"
                  register={register}
                  error={errors.sn}
                  disabled={isAddingDevice}
                  maxLength={20}
                />

                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-md space-y-1">
                  <p className="font-medium text-gray-700">Serial Number Format:</p>
                  <p>
                    • Enter <span className="font-mono font-semibold">16 alphanumeric characters</span>
                  </p>
                  <p>
                    • System will automatically format as: <span className="font-mono">ER-XXXXXXXX-XXXXXXXX</span>
                  </p>
                </div>

                {serialNumberPreview && !errors.sn && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-xs text-blue-600 font-medium mb-1">✓ Formatted Serial Number:</p>
                    <p className="text-base font-mono font-semibold text-blue-800">{serialNumberPreview}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full flex justify-end gap-3">
              <Button
                varient="outline"
                type="button"
                onClick={handleModalClose}
                disabled={isAddingDevice}
                className="px-4 py-2">
                Cancel
              </Button>
              <Button
                varient="primary"
                type="submit"
                disabled={isAddingDevice}
                className="flex items-center justify-center gap-2 px-4 py-2 min-w-[120px]">
                {isAddingDevice ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Adding...
                  </>
                ) : (
                  <>
                    <span>Add Device</span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 25 25"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="flex-shrink-0">
                      <path
                        d="M17.75 8.75L21.5 12.5M21.5 12.5L17.75 16.25M21.5 12.5H3.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Modal>

        <Button
          varient="primary"
          className="flex items-center gap-1"
          onClick={() => setAddDeviceModal(true)}
          disabled={isAddingDevice}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 25 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="flex-shrink-0 sm:w-5 sm:h-5">
            <path
              d="M8.19336 13H16.3867"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12.29 17.0967V8.90332"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.21751 23.2411H15.3625C20.4833 23.2411 22.5317 21.1928 22.5317 16.072V9.92698C22.5317 4.80615 20.4833 2.75781 15.3625 2.75781H9.21751C4.09667 2.75781 2.04834 4.80615 2.04834 9.92698V16.072C2.04834 21.1928 4.09667 23.2411 9.21751 23.2411Z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden lg:inline">{isAddingDevice ? "Adding..." : "Add Device"}</span>
          <span className="inline lg:hidden">{isAddingDevice ? "Adding..." : "Add"}</span>
        </Button>
      </div>

      <div className="flex-shrink-0">
        <TopMenu
          deleteModal=""
          selectedCount=""
          setDeleteModal=""
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onDeleteSelected=""
          limitCount=""
          setLimitCount=""
          role="admin"
        />
      </div>

      <div className="flex-shrink-0">
        <DashedHr />
      </div>

      <div className="flex-shrink-0">
        <DeviceTitle />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <div className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-gray-600" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <p className="text-sm text-gray-600">Loading devices...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="pb-20 space-y-2">
            {filteredDevices && filteredDevices.length > 0 ? (
              filteredDevices.map((dev) => (
                <Device
                  key={dev.id}
                  deviceId={dev.id}
                  doctorIds={dev.doctor_ids}
                  deviceSN={dev.serial_number}
                  doctorUsing={dev.doctors_count}
                  name={dev.name}
                  usage={dev.total_usage}
                  isToggled={dev.is_active}
                />
              ))
            ) : searchTerm ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <p>No devices found matching "{searchTerm}".</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <p>No devices available. Add your first device!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
