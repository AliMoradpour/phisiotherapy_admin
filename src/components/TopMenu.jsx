import { useState } from "react";
import Button from "../UI/Button";
import Modal from "../UI/Modal";
import Select from "../UI/SelectInput";
import { specialtyOptions, availabilityOptions, experienceOptions } from "../constant";
import Drawer from "../UI/Drawer";
import { useDoctorPage, usePatientPage } from "../hooks/useLocationPage";
import DoctorReassignmentModal from "./DoctorReassignmentModal";
import { useDispatch, useSelector } from "react-redux";
import { reassignAndDeleteDoctors } from "../redux/slices/adminSlice";
import { toast } from "react-toastify";
import SelectInput from "../UI/SelectInput";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const selectOptions = [
  {
    value: 100,
    label: "Last 100",
  },
  {
    value: 80,
    label: "Last 80",
  },
  {
    value: 50,
    label: "Last 50",
  },
];

const schema = yup.object({
  options: yup.string().required(),
});

export default function TopMenu({
  selectedCount,
  selectedItems,
  deleteModal,
  setDeleteModal,
  searchTerm,
  setSearchTerm,
  onDeleteSelected,
  setLimitCount,
  role,
}) {
  const isDoctorPage = useDoctorPage();
  const isPatientPage = usePatientPage();
  const dispatch = useDispatch();

  const {
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [last, setLast] = useState(selectOptions[0]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reassignModal, setReassignModal] = useState(false);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [ratingRange, setRatingRange] = useState([0, 5]);
  const [patientCountRange, setPatientCountRange] = useState([0, 1000]);

  const handleSelectChange = (selectedOption) => {
    setLast(selectedOption);
    if (setLimitCount) {
      setLimitCount(selectedOption.value);
    }
  };

  const toggleSpecialty = (specialty) => {
    setSelectedSpecialties((prev) =>
      prev.includes(specialty) ? prev.filter((s) => s !== specialty) : [...prev, specialty]
    );
  };

  const toggleExperience = (experience) => {
    setSelectedExperience((prev) =>
      prev.includes(experience) ? prev.filter((e) => e !== experience) : [...prev, experience]
    );
  };

  const toggleAvailability = (availability) => {
    setSelectedAvailability((prev) =>
      prev.includes(availability) ? prev.filter((a) => a !== availability) : [...prev, availability]
    );
  };

  const clearAllFilters = () => {
    setSelectedSpecialties([]);
    setSelectedExperience([]);
    setSelectedAvailability([]);
    setRatingRange([0, 5]);
    setPatientCountRange([0, 1000]);
  };

  const applyFilters = () => {
    console.log("Applied filters:", {
      specialties: selectedSpecialties,
      experience: selectedExperience,
      availability: selectedAvailability,
      rating: ratingRange,
      patientCount: patientCountRange,
    });
    setIsDrawerOpen(false);
  };

  const handleConfirmDelete = async (payload) => {
    setIsDeleting(true);
    try {
      await dispatch(reassignAndDeleteDoctors(payload)).unwrap();
      toast.success("Doctors and their data have been successfully reassigned and deleted.");
      setDeleteModal(false);
      setReassignModal(false);
      onDeleteSelected();
    } catch (err) {
      toast.error(err || "Failed to reassign and delete doctors.");
    } finally {
      setIsDeleting(false);
    }
  };

  // This handles the initial click on the delete button
  const handleDeleteClick = () => {
    setDeleteModal(false); // Close the first confirmation modal
    setReassignModal(true); // Open the reassignment modal
  };

  // This handles the click on the delete button for patients
  const onDeletePatientClick = () => {
    // This function will be provided by the parent component (e.g., in a Patients page)
    if (onDeleteSelected) {
      onDeleteSelected();
    }
    setDeleteModal(false);
  };

  return (
    <>
      <div className="flex flex-col gap-8 xl:gap-0 xl:flex-row justify-between my-8">
        {/* title & delete btn */}
        <div className="flex gap-4">
          <h2 className="text-xl font-bold">
            {isDoctorPage ? "Doctors" : isPatientPage ? "Patients" : "Devices"} List
          </h2>
          {selectedCount > 0 && (
            <>
              {/* This Modal is the initial warning and confirmation for ALL types of deletion */}
              <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Confirmation" size="md">
                <div className="w-full flex flex-col gap-6 items-center p-4">
                  <div className="border-3 p-4 rounded-full bg-red-50">
                    <svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M73.7451 18.305C68.1101 17.745 62.4751 17.325 56.8051 17.01V16.975L56.0351 12.425C55.5101 9.205 54.7401 4.375 46.5501 4.375H37.3801C29.2251 4.375 28.4551 8.995 27.8951 12.39L27.1601 16.87C23.9051 17.08 20.6501 17.29 17.3951 17.605L10.2551 18.305C8.78506 18.445 7.73506 19.74 7.87506 21.175C8.01506 22.61 9.27506 23.66 10.7451 23.52L17.8851 22.82C36.2251 21 54.7051 21.7 73.2551 23.555C73.3601 23.555 73.4301 23.555 73.5351 23.555C74.8651 23.555 76.0201 22.54 76.1601 21.175C76.2651 19.74 75.2151 18.445 73.7451 18.305Z"
                        fill="#DC2626"
                      />
                      <path
                        opacity="0.3991"
                        d="M67.3051 28.49C66.4651 27.615 65.3101 27.125 64.1201 27.125H19.8801C18.6901 27.125 17.5001 27.615 16.6951 28.49C15.8901 29.365 15.4351 30.555 15.5051 31.78L17.6751 67.69C18.0601 73.01 18.5501 79.66 30.7651 79.66H53.2351C65.4501 79.66 65.9401 73.045 66.3251 67.69L68.4951 31.815C68.5651 30.555 68.1101 29.365 67.3051 28.49Z"
                        fill="#DC2626"
                      />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M33.53 59.5C33.53 58.0503 34.7053 56.875 36.155 56.875H47.81C49.2598 56.875 50.435 58.0503 50.435 59.5C50.435 60.9497 49.2598 62.125 47.81 62.125H36.155C34.7053 62.125 33.53 60.9497 33.53 59.5Z"
                        fill="#DC2626"
                      />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M30.625 45.5C30.625 44.0503 31.8003 42.875 33.25 42.875H50.75C52.1997 42.875 53.375 44.0503 53.375 45.5C53.375 46.9497 52.1997 48.125 50.75 48.125H33.25C31.8003 48.125 30.625 46.9497 30.625 45.5Z"
                        fill="#DC2626"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <h5 className="font-semibold text-xl text-gray-900 mb-2">
                      Delete {selectedCount} {isDoctorPage ? "Doctor" : "Patient"}
                      {selectedCount >= 2 && "s"}
                    </h5>
                    {isDoctorPage ? (
                      <div className="space-y-2">
                        <p className="font-medium text-sm text-gray-800">Data Reassignment Required</p>
                        <p className="text-sm text-gray-600">
                          Before deletion, all patient data and records will need to be reassigned to another doctor.
                        </p>
                      </div>
                    ) : (
                      <p className="font-light text-sm text-gray-600">
                        Are you sure you want to delete {selectedCount >= 2 ? "these" : "this"}{" "}
                        {isDoctorPage ? "doctor" : "patient"}
                        {selectedCount >= 2 && "s"}?
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <Button varient="outline" onClick={() => setDeleteModal(false)} className="!px-4 !py-2">
                      Cancel
                    </Button>
                    <Button
                      varient="danger"
                      className="bg-red-600 hover:bg-red-700 text-white !px-4 !py-2"
                      onClick={isDoctorPage ? handleDeleteClick : onDeletePatientClick}>
                      {isDoctorPage ? "Continue to Reassignment" : "Delete"}
                    </Button>
                  </div>
                </div>
              </Modal>

              <Button
                varient="outline"
                className="text-red-600 border-red-600 hover:bg-red-50 text-xs flex items-center gap-1 transition-colors"
                onClick={() => setDeleteModal(true)}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-4">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                  />
                </svg>
                Delete {selectedCount} {isDoctorPage ? "Doctor" : "Patient"}
                {selectedCount >= 2 && "s"}
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            placeholder={`search for ${isDoctorPage ? "doctors" : isPatientPage ? "patients" : "devices"}`}
            className="p-2 w-lg border border-gray-400 outline-none text-sm focus:border-gray-200 duration-150 rounded-lg"
            value={searchTerm || ""}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
          />
          {isDoctorPage && (
            <SelectInput
              register={register}
              label={"Options"}
              name={"options"}
              error={errors.options}
              options={selectOptions}
              className="text-xs border rounded-lg p-2.5"
            />
          )}
          {role === "doctor" && (
            <Button varient="outline" className="flex items-center gap-1 p-1" onClick={() => setIsDrawerOpen(true)}>
              Filter
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-4">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5"
                />
              </svg>
            </Button>
          )}
        </div>
      </div>

      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 bg-opacity-50 z-40 transition-opacity duration-300"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Filter Drawer */}
      <Drawer
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        specialtyOptions={specialtyOptions}
        experienceOptions={experienceOptions}
        selectedSpecialties={selectedSpecialties}
        selectedExperience={selectedExperience}
        ratingRange={ratingRange}
        setRatingRange={setRatingRange}
        patientCountRange={patientCountRange}
        setPatientCountRange={setPatientCountRange}
        availabilityOptions={availabilityOptions}
        selectedAvailability={selectedAvailability}
        clearAllFilters={clearAllFilters}
        applyFilters={applyFilters}
        toggleSpecialty={toggleSpecialty}
        toggleAvailability={toggleAvailability}
        toggleExperience={toggleExperience}
      />

      {/* DoctorReassignmentModal */}
      <DoctorReassignmentModal
        isOpen={reassignModal}
        onClose={() => {
          setReassignModal(false);
          setSelectedDoctorIds([]);
          setSelectedReassignDoctor(null);
        }}
        onConfirm={handleConfirmDelete}
        selectedDoctorIds={selectedItems}
        selectedReassignDoctor={selectedCount}
        // setSelectedReassignDoctor={setSelectedSpecialties}
        isLoading={isDeleting}
      />
    </>
  );
}
