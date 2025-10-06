import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

// Components
import Button from "../UI/Button";
import Modal from "../UI/Modal";

// Redux
import { deletePatient } from "../redux/slices/doctorSlice";

// Hooks
import { usePatientPage } from "../hooks/useLocationPage";

export default function Patient({ id, name, isChecked, handleCheck, patUrl, imgSrc, pain, lastApp, isCanceled }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isPatientPage = usePatientPage();

  // Modal and dropdown states
  const [deletePatientModal, setDeletePatientModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Refs for click outside detection
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  // ====================== EFFECTS ======================
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ====================== HANDLERS ======================
  const handleCheckboxChange = useCallback(
    (e) => {
      e.stopPropagation();
      handleCheck(id);
    },
    [id, handleCheck]
  );

  const handleActionClick = useCallback((e) => {
    e.stopPropagation();
    setShowDropdown((prev) => !prev);
  }, []);

  const handleDeleteClick = useCallback(async () => {
    try {
      await dispatch(deletePatient(id)).unwrap();
      toast.success("Patient deleted successfully");
      setDeletePatientModal(false);
      setShowDropdown(false);
    } catch (err) {
      toast.error(err?.message || "Failed to delete patient");
    }
  }, [dispatch, id]);

  const handleNavigateToDetails = useCallback(() => {
    navigate(patUrl);
  }, [navigate, patUrl]);

  const handleRowClick = useCallback(() => {
    navigate(patUrl);
  }, [navigate, patUrl]);

  // ====================== RENDER ======================
  return (
    <>
      <div
        onClick={handleRowClick}
        className={`w-full grid grid-cols-11 items-center gap-4 my-2 py-3 px-2 rounded-lg transition-colors cursor-pointer ${
          isChecked ? "text-white bg-black" : "bg-white text-black hover:bg-gray-100"
        }`}>
        {/* Checkbox - 1 column */}
        <div className="col-span-1 flex justify-center" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            className="w-3.5 cursor-pointer accent-gray-400"
            checked={isChecked}
            onChange={handleCheckboxChange}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {/* Patient profile & name - 3 columns */}
        <div className="col-span-3 flex items-center gap-3">
          <img src={imgSrc} alt={`${name} profile`} className="w-10 h-10 rounded-full flex-shrink-0 object-cover" />
          <p className="text-sm font-bold truncate">{name}</p>
        </div>

        {/* Spacer - 1 column */}
        <div className="col-span-1"></div>

        {/* Appointment Situation - 3 columns */}
        <div className="col-span-3">
          <div className={`text-xs ${isCanceled ? "text-red-500" : "text-green-500"}`}>
            {isCanceled ? "Canceled Appointment" : <span>Appointment Time: {lastApp?.[0] || "ـــــ"}</span>}
          </div>
        </div>

        {/* Pain - 2 columns */}
        <div className="col-span-2">
          <p className="text-xs border px-2 py-1 inline-flex rounded-lg">{pain || "unknown"}</p>
        </div>

        {/* Action Button - 1 column */}
        <div className="col-span-1 flex justify-center relative" onClick={(e) => e.stopPropagation()}>
          {isPatientPage ? (
            <>
              <button
                ref={buttonRef}
                type="button"
                onClick={handleActionClick}
                className={`rounded-full p-1.5 cursor-pointer transition-colors ${
                  isChecked ? "text-white hover:bg-gray-600" : "text-gray-700 hover:bg-gray-200"
                }`}
                aria-label="More options"
                aria-expanded={showDropdown}>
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

              {/* Action Dropdown */}
              {showDropdown && (
                <div
                  ref={dropdownRef}
                  className="absolute right-10 top-7 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg px-1 py-2 z-50 min-w-[200px]"
                  role="menu">
                  <div className="flex flex-col gap-1">
                    <Button
                      className="flex items-center gap-2 text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 justify-start"
                      onClick={handleNavigateToDetails}
                      role="menuitem">
                      <svg width="18" height="18" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                      className="flex items-center gap-2 text-xs bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 justify-start"
                      onClick={() => setDeletePatientModal(true)}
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
                navigate(`/patients/${id}`);
              }}
              className={`rounded-full p-1.5 cursor-pointer transition-colors ${
                isChecked ? "bg-gray-500 hover:bg-gray-600" : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label="View patient details">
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
      <Modal open={deletePatientModal} onClose={() => setDeletePatientModal(false)} title="Delete Patient" size="md">
        <div className="w-full flex flex-col gap-6 items-center p-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </div>
          <div className="text-center">
            <h5 className="font-semibold text-lg text-gray-900 mb-2">Delete Patient "{name}"</h5>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this patient? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-4">
            <Button varient="secondary" onClick={() => setDeletePatientModal(false)} className="!px-4 !py-2">
              Cancel
            </Button>
            <Button
              varient="danger"
              className="bg-red-600 hover:bg-red-700 text-white !px-4 !py-2"
              onClick={handleDeleteClick}>
              Delete Patient
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
