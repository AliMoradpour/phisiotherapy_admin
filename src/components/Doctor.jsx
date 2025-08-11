import { useLocation, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import Button from "../UI/Button";
import Modal from "../UI/Modal";
import Device from "./Device";
import useDoctorPage from "../hooks/useDoctorPage";

export default function Doctor({ name, device, patient, usage, canceledPatient, isChecked, handleCheck }) {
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
          />
        </div>

        {/* Doctor profile & name - 4 columns */}
        <div className="col-span-4 flex items-center gap-3">
          <img src="assets/doctorProfile.png" alt="doctor Image" className="w-10 h-10 rounded-full flex-shrink-0" />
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
        <div className={`${isDoctorPage ? "col-span-2" : "col-span-4"} flex items-center justify-center gap-1`}>
          <svg width="18" height="18" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M12.5 22.5C18.0228 22.5 22.5 18.0228 22.5 12.5C22.5 6.97715 18.0228 2.5 12.5 2.5C6.97715 2.5 2.5 6.97715 2.5 12.5C2.5 18.0228 6.97715 22.5 12.5 22.5Z"
              fill="currentColor"
            />
            <path
              d="M8.82001 16.5201C8.63001 16.5201 8.44001 16.4501 8.29001 16.3001C8.00001 16.0101 8.00001 15.5301 8.29001 15.2401L14.84 8.69016C15.13 8.40016 15.61 8.40016 15.9 8.69016C16.19 8.98016 16.19 9.46015 15.9 9.75015L9.35001 16.3001C9.20001 16.4501 9.01001 16.5201 8.82001 16.5201Z"
              fill="currentColor"
            />
            <path
              d="M9.23001 8.16016C8.42001 8.16016 7.75 8.82017 7.75 9.64017C7.75 10.4502 8.41001 11.1201 9.23001 11.1201C10.04 11.1201 10.71 10.4602 10.71 9.64017C10.7 8.82017 10.04 8.16016 9.23001 8.16016Z"
              fill="currentColor"
            />
            <path
              d="M15.77 13.8906C14.96 13.8906 14.29 14.5506 14.29 15.3706C14.29 16.1806 14.95 16.8506 15.77 16.8506C16.58 16.8506 17.25 16.1906 17.25 15.3706C17.25 14.5506 16.59 13.8906 15.77 13.8906Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{usage}</p>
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
          <Device name={"Device Testing name"} doctorUsing={5} deviceID={"0x12483ad49"} isToggled={isToggled} setIsToggled={() => setIsToggled(!isToggled)}/>
        </Modal>

        {/* Action Button - 1 column */}
        <div className="col-span-1 flex justify-center relative">
          {isDoctorPage ? (
            <>
              <button
                ref={buttonRef}
                type="button"
                onClick={handleActionClick}
                className="rounded-full p-1.5 hover:bg-gray-200 cursor-pointer transition-colors">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={isChecked ? "text-white" : "text-gray-700"}>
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

              {/* Action Box */}
              {showDropdown && (
                <div
                  ref={dropdownRef}
                  className="absolute right-10 top-7 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg px-1 py-2 z-50 min-w-[200px]">
                  <div className="flex flex-col gap-1">
                    <Button
                      className="flex items-center gap-1 text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
                      onClick={() => setAssignmentModal(true)}>
                      <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M2.57495 6.10824C2.57495 5.42491 3.09163 4.64991 3.7333 4.39158L8.37494 2.4916C9.41661 2.0666 10.5916 2.0666 11.6333 2.4916L16.275 4.39158C16.9083 4.64991 17.4333 5.42491 17.4333 6.10824V9.76658C17.4333 13.8416 14.4749 17.6582 10.4333 18.7749C10.1583 18.8499 9.85829 18.8499 9.58329 18.7749C5.54162 17.6582 2.58329 13.8416 2.58329 9.76658"
                          stroke="#171717"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.99992 10.9163C10.9204 10.9163 11.6666 10.1701 11.6666 9.24967C11.6666 8.3292 10.9204 7.58301 9.99992 7.58301C9.07944 7.58301 8.33325 8.3292 8.33325 9.24967C8.33325 10.1701 9.07944 10.9163 9.99992 10.9163Z"
                          stroke="#171717"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M10 10.916V13.416"
                          stroke="#171717"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Assign Permission
                    </Button>

                    <Button className="flex items-center gap-1 text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200">
                      <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 7.27539V11.3004" stroke="#171717" strokeLinecap="round" strokeLinejoin="round" />
                        <path
                          d="M3.5334 5.66706C3.5334 4.78372 4.2584 4.05872 5.14173 4.05872H6.5834C6.91673 4.05872 7.3834 3.88372 7.6334 3.67539L8.95006 2.55039C9.5334 2.05872 10.4751 2.05872 11.0417 2.55039L12.3584 3.67539C12.6084 3.88372 13.0834 4.05872 13.4167 4.05872H14.8334C15.7167 4.05872 16.4417 4.78372 16.4417 5.66706V7.08372C16.4417 7.41706 16.6167 7.88372 16.8251 8.13372L17.9501 9.45039C18.4417 10.0337 18.4417 10.9754 17.9501 11.5421L16.8251 12.8587C16.6167 13.1087 16.4417 13.5754 16.4417 13.9087V15.3254C16.4417 16.2087 15.7167 16.9337 14.8334 16.9337H13.4167C13.0834 16.9337 12.6167 17.1087 12.3667 17.3171L11.0501 18.4421C10.4667 18.9337 9.52506 18.9337 8.9584 18.4421L7.64173 17.3171C7.39173 17.1087 6.91673 16.9337 6.59173 16.9337H5.14173C4.2584 16.9337 3.5334 16.2087 3.5334 15.3254V13.9004C3.5334 13.5754 3.36673 13.1004 3.1584 12.8587L2.0334 11.5337C1.55007 10.9587 1.55007 10.0254 2.0334 9.45039L2.50007 8.90039"
                          stroke="#171717"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.99536 13.833H10.0028"
                          stroke="#171717"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Information
                    </Button>

                    <Button
                      className="flex items-center gap-1 text-xs bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                      onClick={handleDeleteClick}>
                      <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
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
              onClick={() => navigate("/doctors")}
              className={`rounded-full p-1.5 hover:bg-gray-200 cursor-pointer ${
                isChecked ? "bg-gray-500" : "bg-gray-300"
              }`}>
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
    </div>
  );
}
