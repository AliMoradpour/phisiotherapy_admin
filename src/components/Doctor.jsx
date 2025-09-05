import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import Button from "../UI/Button";
import Modal from "../UI/Modal";
import Device from "./Device";
import { useDoctorPage } from "../hooks/useLocationPage";

export default function Doctor({ name, device, patient, usage, canceledPatient, isChecked, handleCheck, docUrl }) {
  const navigate = useNavigate();
  const isDoctorPage = useDoctorPage();

  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [assignmentModal, setAssignmentModal] = useState(false);
  const [isToggled, setIsToggled] = useState(false);

  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleActionClick = () => {
    setShowDropdown(!showDropdown);
  };

  const handleDeleteClick = () => {
    setDeleteDocModal(true);
    setShowDropdown(false); // Close dropdown after clicking delete
  };

  return (
    <div>
      <div
        className={`w-full grid grid-cols-12 items-center gap-4 my-2 py-3 px-2 rounded-lg ${
          isChecked ? "text-white bg-black" : "bg-white text-black"
        }`}>
        {/* Checkbox - 1 column */}
        <div className="col-span-1 flex justify-center">
          <input
            type="checkbox"
            className="w-3.5 cursor-pointer accent-gray-400"
            checked={isChecked}
            onChange={handleCheck}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {/* Doctor profile & name - 4 columns */}
        <div className="col-span-4 flex items-center gap-3">
          <img
            src="assets/doctorProfile.jpg"
            alt="doctor Image"
            className="w-10 h-10 rounded-full flex-shrink-0 object-cover"
          />
          <p className="text-sm font-bold truncate">
            <span className="text-xs font-light mr-1">Dr.</span>
            {name}
          </p>
        </div>

        {/* Device number - 1 column */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <svg width="18" height="18" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M22.47 6.91V13.41H2.5V6.91C2.5 4.48 4.48 2.5 6.91 2.5H18.06C20.49 2.5 22.47 4.48 22.47 6.91Z"
              fill="currentColor"
            />
            <path
              d="M2.5 13.4199V13.6199C2.5 16.0599 4.48 18.0299 6.91 18.0299H10.75C11.3 18.0299 11.75 18.4799 11.75 19.0299V19.9999C11.75 20.5499 11.3 20.9999 10.75 20.9999H8.33C7.92 20.9999 7.58 21.3399 7.58 21.7499C7.58 22.1599 7.91 22.4999 8.33 22.4999H16.68C17.09 22.4999 17.43 22.1599 17.43 21.7499C17.43 21.3399 17.09 20.9999 16.68 20.9999H14.26C13.71 20.9999 13.26 20.5499 13.26 19.9999V19.0299C13.26 18.4799 13.71 18.0299 14.26 18.0299H18.07C20.51 18.0299 22.48 16.0499 22.48 13.6199V13.4199H2.5Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{device}</p>
        </div>

        {/* Patient number - 1 column */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <svg width="18" height="18" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M21.09 22C21.09 22.28 20.87 22.5 20.59 22.5H3.41003C3.13003 22.5 2.91003 22.28 2.91003 22C2.91003 17.86 6.99003 14.5 12 14.5C13.03 14.5 14.03 14.64 14.95 14.91C14.36 15.61 14 16.52 14 17.5C14 18.25 14.21 18.96 14.58 19.56C14.78 19.9 15.04 20.21 15.34 20.47C16.04 21.11 16.97 21.5 18 21.5C19.12 21.5 20.13 21.04 20.85 20.3C21.01 20.84 21.09 21.41 21.09 22Z"
              fill="currentColor"
            />
            <path
              d="M20.97 14.83C20.25 14.01 19.18 13.5 18 13.5C16.88 13.5 15.86 13.96 15.13 14.71C14.43 15.43 14 16.42 14 17.5C14 18.25 14.21 18.96 14.58 19.56C14.78 19.9 15.04 20.21 15.34 20.47C16.04 21.11 16.97 21.5 18 21.5C19.46 21.5 20.73 20.72 21.42 19.56C21.63 19.22 21.79 18.83 21.88 18.43C21.96 18.13 22 17.82 22 17.5C22 16.48 21.61 15.54 20.97 14.83ZM19.5 18.23H18.75V19.01C18.75 19.42 18.41 19.76 18 19.76C17.59 19.76 17.25 19.42 17.25 19.01V18.23H16.5C16.09 18.23 15.75 17.89 15.75 17.48C15.75 17.07 16.09 16.73 16.5 16.73H17.25V16.02C17.25 15.61 17.59 15.27 18 15.27C18.41 15.27 18.75 15.61 18.75 16.02V16.73H19.5C19.91 16.73 20.25 17.07 20.25 17.48C20.25 17.89 19.91 18.23 19.5 18.23Z"
              fill="currentColor"
            />
            <path
              d="M12 12.5C14.7614 12.5 17 10.2614 17 7.5C17 4.73858 14.7614 2.5 12 2.5C9.23858 2.5 7 4.73858 7 7.5C7 10.2614 9.23858 12.5 12 12.5Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{patient}</p>
        </div>

        {/* Canceled Patient - 2 columns (conditional) */}
        {isDoctorPage && (
          <div className="col-span-2 flex items-center justify-center gap-1">
            <svg width="18" height="18" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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

        {/* Usage - 2 columns */}
        <div className={`${isDoctorPage ? "col-span-2" : "col-span-4"} flex flex-col items-center `}>
          <span className={`${isChecked ? "text-white" : " text-black"} text-sm font-medium`}>{usage}%</span>
          <div className="w-12 h-1 bg-gray-400 rounded-full mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                usage > 80 ? "bg-red-500" : usage > 60 ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${usage}%` }}></div>
          </div>
        </div>

        {/* === Modals === */}
        <Modal open={deleteDocModal} onClose={() => setDeleteDocModal(false)}>
          <div className="w-full flex flex-col gap-6 items-center">
            <div className="border-3 p-4 rounded-full">
              <svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M33.53 59.5C33.53 58.0503 34.7053 56.875 36.155 56.875H47.81C49.2598 56.875 50.435 58.0503 50.435 59.5C50.435 60.9497 49.2598 62.125 47.81 62.125H36.155C34.7053 62.125 33.53 60.9497 33.53 59.5Z"
                  fill="#121212"
                />
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M30.625 45.5C30.625 44.0503 31.8003 42.875 33.25 42.875H50.75C52.1997 42.875 53.375 44.0503 53.375 45.5C53.375 46.9497 52.1997 48.125 50.75 48.125H33.25C31.8003 48.125 30.625 46.9497 30.625 45.5Z"
                  fill="#121212"
                />
              </svg>
            </div>
            <div>
              <h5 className="font-semibold text-lg">You Want To Delete Dr."{name}"</h5>
              <p className="font-light text-sm">Are you sure?</p>
            </div>
            <div className="flex gap-4">
              <Button varient="outline" onClick={() => setDeleteDocModal(false)} className="!px-2 !py-1.5">
                Cancel
              </Button>
              <Button varient="primary" className="bg-red-500 text-white">
                Delete
              </Button>
            </div>
          </div>
        </Modal>
        <Modal open={assignmentModal} onClose={() => setAssignmentModal(false)} title="Assing Permission" size="lg">
          <Device
            name={"Device Testing name"}
            doctorUsing={5}
            deviceID={"0x12483ad49"}
            isToggled={isToggled}
            setIsToggled={() => setIsToggled(!isToggled)}
          />
        </Modal>


      </div>
    </div>
  );
}
