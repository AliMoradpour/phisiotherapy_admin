import { useState } from "react";
import Modal from "../../UI/Modal";
import TextInput from "../../UI/TextInput";
import Button from "../../UI/Button";
import TopMenu from "../../components/TopMenu";
import DashedHr from "../../UI/DashedHr";
import Device from "../../components/Device";
import DeviceTitle from "./_components/DeviceTitle";

// mock device data
const initialDevices = [
  {
    deviceID: "0x12483ad49",
    name: "Device name number1",
    doctorUsing: 5,
    usage: 25,
    isToggled: true,
  },
  {
    deviceID: "0x98765def2",
    name: "Ultrasound Machine Pro",
    doctorUsing: 3,
    usage: 78,
    isToggled: false,
  },
  {
    deviceID: "0x45abc1234",
    name: "X-Ray Digital Scanner",
    doctorUsing: 8,
    usage: 92,
    isToggled: true,
  },
  {
    deviceID: "0x67890cdef",
    name: "MRI Scanner Advanced",
    doctorUsing: 2,
    usage: 45,
    isToggled: false,
  },
  {
    deviceID: "0x13579bdf8",
    name: "CT Scan Machine",
    doctorUsing: 6,
    usage: 67,
    isToggled: true,
  },
  {
    deviceID: "0x24681ace9",
    name: "Defibrillator Unit",
    doctorUsing: 4,
    usage: 33,
    isToggled: false,
  },
  {
    deviceID: "0x87654bcd1",
    name: "Electrocardiogram Machine",
    doctorUsing: 7,
    usage: 55,
    isToggled: true,
  },
  {
    deviceID: "0x34567efg2",
    name: "Blood Pressure Monitor",
    doctorUsing: 12,
    usage: 88,
    isToggled: false,
  },
  {
    deviceID: "0x56789hij3",
    name: "Ventilator System",
    doctorUsing: 3,
    usage: 95,
    isToggled: true,
  },
  {
    deviceID: "0x78901klm4",
    name: "Digital Thermometer",
    doctorUsing: 15,
    usage: 42,
    isToggled: false,
  },
  {
    deviceID: "0x90123nop5",
    name: "Pulse Oximeter",
    doctorUsing: 9,
    usage: 73,
    isToggled: true,
  },
  {
    deviceID: "0x23456qrs6",
    name: "Infusion Pump",
    doctorUsing: 5,
    usage: 61,
    isToggled: false,
  },
  {
    deviceID: "0x45678tuv7",
    name: "Anesthesia Machine",
    doctorUsing: 4,
    usage: 84,
    isToggled: true,
  },
  {
    deviceID: "0x67890wxy8",
    name: "Endoscopy System",
    doctorUsing: 6,
    usage: 39,
    isToggled: false,
  },
  {
    deviceID: "0x89012zab9",
    name: "Surgical Laser",
    doctorUsing: 2,
    usage: 76,
    isToggled: true,
  },
  {
    deviceID: "0x01234cde0",
    name: "Patient Monitor",
    doctorUsing: 11,
    usage: 58,
    isToggled: false,
  },
  {
    deviceID: "0x12345fgh1",
    name: "Dialysis Machine",
    doctorUsing: 3,
    usage: 91,
    isToggled: true,
  },
  {
    deviceID: "0x23456ijk2",
    name: "Mammography Unit",
    doctorUsing: 4,
    usage: 47,
    isToggled: false,
  },
  {
    deviceID: "0x34567lmn3",
    name: "Bone Densitometer",
    doctorUsing: 2,
    usage: 29,
    isToggled: true,
  },
  {
    deviceID: "0x45678opq4",
    name: "Fluoroscopy Machine",
    doctorUsing: 5,
    usage: 82,
    isToggled: false,
  },
];

export default function Devices() {
  const [addDevice, setAddDevice] = useState(false);
  const [devices, setDevices] = useState(initialDevices);

  // Function to handle toggle for a specific device
  const handleDeviceToggle = (deviceID) => {
    setDevices(prevDevices => 
      prevDevices.map(device => 
        device.deviceID === deviceID 
          ? { ...device, isToggled: !device.isToggled }
          : device
      )
    );
  };

  return (
    <div className="h-full flex flex-col px-8">
      {/* Add device button */}
      <div className="flex justify-end">
        <Modal open={addDevice} onClose={() => setAddDevice(false)} title="Add New Device" size="lg">
          <form className="space-y-6">
            <div className="w-full lg:w-48 xl:w-64">
              <TextInput name="deviceName" label="Device Name" className="w-full" />
            </div>
            <div className="w-full">
              <TextInput name="deviceId" label="Device ID" className="w-full" />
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

        <Button
          varient="primary"
          className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base"
          onClick={() => setAddDevice(true)}>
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

      <TopMenu />

      <DashedHr />

      <DeviceTitle />

      {/* Scrollable Device List */}
      <div className="flex-1 overflow-y-auto max-h-[] pr-2">
        {devices.length > 0 ? (
          devices.map((dev) => (
            <Device
              key={dev.deviceID}
              deviceID={dev.deviceID}
              doctorUsing={dev.doctorUsing}
              name={dev.name}
              usage={dev.usage}
              isToggled={dev.isToggled}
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
  );
}