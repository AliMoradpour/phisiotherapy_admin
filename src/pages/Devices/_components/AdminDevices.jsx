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
import { addDevice, fetchAllDevices } from "../../../redux/slices/adminSlice";
import { toast } from "react-toastify";

const schema = yup.object({
  name: yup.string().required("Device Name is Required"),
  token: yup.string().required("Device ID is Required."),
});

export default function AdminDevices() {
  const dispatch = useDispatch();
  const { isLoading, devices } = useSelector((state) => state.admin);
  const [addDeviceModal, setAddDeviceModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    dispatch(fetchAllDevices());
  }, []);

  const handleAddDevice = async (data) => {
    console.log(data);

    try {
      await dispatch(addDevice(data)).unwrap();
      toast.success("Doctor added successfully!");
      reset();
      setAddDeviceModal(false);
      dispatch(fetchAllDevices());
    } catch (err) {
      toast.error(err || "Failed to add doctor.");
    }
  };

  // Function to handle toggle for a specific device
  const handleDeviceToggle = (deviceID) => {
    //  adf
  };

  return (
    <div className="h-full flex flex-col px-8 overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Add device button */}
      <div className="flex justify-end flex-shrink-0">
        <Modal open={addDeviceModal} onClose={() => setAddDeviceModal(false)} title="Add New Device" size="lg">
          <form className="space-y-6" onSubmit={handleSubmit(handleAddDevice)}>
            <div className="w-full lg:w-48 xl:w-64">
              <TextInput label="Device Name" name="name" register={register} error={errors.name} />
            </div>
            <div className="w-full">
              <TextInput label="Device ID" name="token" register={register} error={errors.token} />
            </div>

            <div className="w-full flex justify-end">
              <Button
                varient="primary"
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 min-w-[120px]">
                <span>Next Step</span>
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
              </Button>
            </div>
          </form>
        </Modal>

        <Button varient="primary" className="flex items-center gap-1" onClick={() => setAddDeviceModal(true)}>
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
          <span className="hidden lg:inline">Add Device</span>
          <span className="inline lg:hidden">Add</span>
        </Button>
      </div>

      <div className="flex-shrink-0">
        <TopMenu />
      </div>

      <div className="flex-shrink-0">
        <DashedHr />
      </div>

      <div className="flex-shrink-0">
        <DeviceTitle />
      </div>

      {/* Scrollable Device List */}
      {isLoading ? (
        <p className="text-sm animate-pulse">Devices Are Loading ...</p>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="pb-20 space-y-2">
            {devices && devices.length > 0 ? (
              devices.map((dev) => (
                <Device
                  key={dev.deviceID}
                  deviceID={dev.serial_number}
                  doctorUsing={dev.doctors_count}
                  name={dev.name}
                  usage={dev.usage}
                  isToggled={dev.is_active}
                  setIsToggled={() => handleDeviceToggle(dev.deviceID)}
                />
              ))
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-500">
                <p>There is No Device Available!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
