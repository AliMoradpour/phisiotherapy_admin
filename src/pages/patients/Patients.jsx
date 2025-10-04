import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

// Components
import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Patient from "../../components/Patient";
import TextInput from "../../UI/TextInput";
import TableTitle from "../../UI/TableTitle";
import SelectInput from "../../UI/SelectInput";
import ImageUpload from "../../components/ImageUpload";

// Redux
import { fetchAllPatients, addPatient } from "../../redux/slices/doctorSlice";

// Utils
import fixProfilePhoto from "../../hooks/usePhotoFormat";

// ====================== CONSTANTS ======================
const PATIENT_SCHEMA = yup.object({
  name: yup.string().required("First name is required").min(2, "First name must be at least 2 characters").trim(),
  lastname: yup.string().required("Last name is required").min(2, "Last name must be at least 2 characters").trim(),
  social_security_number: yup
    .string()
    .required("Social security number is required")
    .matches(/^\d{8,12}$/, "Social security number must be 8-12 digits"),
  age: yup
    .number()
    .typeError("Age must be a number")
    .required("Age is required")
    .positive("Age must be positive")
    .integer("Age must be an integer")
    .min(1, "Age must be at least 1")
    .max(120, "Age seems too high"),
  address: yup.string().required("Address is required").min(5, "Address must be at least 5 characters").trim(),
  gender: yup.string().required("Gender is required").oneOf(["male", "female"], "Invalid gender selected"),
  disease: yup.string().required("Disease is required").min(3, "Disease name must be at least 3 characters").trim(),
  insurance: yup.string().required("Insurance is required").min(3, "Insurance must be at least 3 characters").trim(),
  policy_number: yup.string().required("Policy number is required").matches(/^\d+$/, "Policy number must be numeric"),
  problem: yup.string().required("Please select a problem"),
  profile_image: yup.string().optional(),
});

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

const PROBLEM_OPTIONS = [
  { value: "problem1", label: "Problem 1" },
  { value: "problem2", label: "Problem 2" },
  { value: "problem3", label: "Problem 3" },
  { value: "problem4", label: "Problem 4" },
  { value: "problem5", label: "Problem 5" },
];

const DEFAULT_LIMIT = 50;

// ====================== SUB COMPONENTS ======================
const LoadingState = () => (
  <div className="flex items-center justify-center h-32 text-gray-500">
    <div className="flex items-center gap-2">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-500"></div>
      <p>Loading patients...</p>
    </div>
  </div>
);

const ErrorState = ({ message }) => (
  <div className="flex items-center justify-center h-32 text-red-500">
    <p>Error loading patients: {message}</p>
  </div>
);

const EmptyState = ({ searchTerm }) => (
  <div className="flex flex-col items-center justify-center h-32 text-gray-500">
    <svg className="w-12 h-12 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
    {searchTerm ? (
      <>
        <p>No patients found matching "{searchTerm}"</p>
        <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filter</p>
      </>
    ) : (
      <>
        <p>No patients available</p>
        <p className="text-sm text-gray-400 mt-1">Add your first patient to get started</p>
      </>
    )}
  </div>
);

const DeleteConfirmationModal = ({ isOpen, onClose, selectedCount, onConfirm }) => (
  <Modal open={isOpen} onClose={onClose} title="Delete Patients" size="md">
    <div className="p-6 text-center">
      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Delete {selectedCount} Patient{selectedCount > 1 ? "s" : ""}
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        Are you sure you want to delete {selectedCount > 1 ? "these" : "this"} patient
        {selectedCount > 1 ? "s" : ""}? This action cannot be undone.
      </p>
      <div className="flex justify-center gap-4">
        <Button varient="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button varient="danger" onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </div>
  </Modal>
);

const AddPatientForm = ({
  onSubmit,
  onCancel,
  isLoading,
  isImageUploading,
  register,
  errors,
  handleImageChange,
  handleImageUploadProgress,
  profileImage,
}) => (
  <form className="px-6 py-4 space-y-6" onSubmit={onSubmit}>
    {/* Top Section */}
    <div className="grid grid-cols-3 gap-6 items-start">
      {/* Profile Image Upload */}
      <ImageUpload
        onImageChange={handleImageChange}
        currentImage={profileImage}
        error={errors.profile_image}
        onUploadProgress={handleImageUploadProgress}
      />

      {/* Input Fields */}
      <div className="col-span-2 grid grid-cols-2 gap-4">
        <TextInput label="Name" name="name" register={register} error={errors.name} placeholder="Enter first name" />
        <TextInput
          label="Last Name"
          name="lastname"
          register={register}
          error={errors.lastname}
          placeholder="Enter last name"
        />
        <TextInput
          label="Social Security Number"
          name="social_security_number"
          register={register}
          error={errors.social_security_number}
          placeholder="8-12 digits"
        />
        <TextInput label="Age" name="age" register={register} error={errors.age} placeholder="Enter age" />
        <TextInput
          label="Address"
          name="address"
          register={register}
          error={errors.address}
          placeholder="Enter address"
        />
        <SelectInput
          label="Gender"
          name="gender"
          register={register}
          error={errors.gender}
          className="border w-full p-1 rounded-sm"
          options={GENDER_OPTIONS}
        />
      </div>
    </div>

    <DashedHr />

    {/* Information Box */}
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-4">
        <TextInput
          label="Disease"
          name="disease"
          register={register}
          error={errors.disease}
          placeholder="Enter disease"
        />
        <TextInput
          label="Insurance"
          name="insurance"
          register={register}
          error={errors.insurance}
          placeholder="Enter insurance"
        />
        <TextInput
          label="Policy Number"
          name="policy_number"
          register={register}
          error={errors.policy_number}
          placeholder="Enter policy number"
        />
      </div>
      <SelectInput
        label="Problem"
        name="problem"
        register={register}
        error={errors.problem}
        className="border w-full p-1 rounded-sm"
        options={PROBLEM_OPTIONS}
      />
    </div>

    {/* Submit */}
    <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white">
      <Button type="button" varient="secondary" onClick={onCancel} disabled={isLoading}>
        Cancel
      </Button>
      <Button
        type="submit"
        varient="primary"
        disabled={isLoading || isImageUploading}
        className="flex items-center gap-2">
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>Adding...</span>
          </>
        ) : (
          <>
            Add Patient
            <svg width="20" height="20" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M17.75 8.75L21.5 12.5M21.5 12.5L17.75 16.25M21.5 12.5H3.5"
                stroke="white"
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
);

// ====================== MAIN COMPONENT ======================
export default function Patients() {
  const dispatch = useDispatch();
  const { patients = [], isLoading, error } = useSelector((state) => state.doctor);

  // Modal states
  const [addPatientModal, setAddPatientModal] = useState(false);
  const [deletePatModal, setDeletePatModal] = useState(false);

  // Selection and filtering states
  const [selectedPatientIds, setSelectedPatientIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(DEFAULT_LIMIT);
  const [isAddingPatient, setIsAddingPatient] = useState(false);

  // Image upload state
  const [profileImage, setProfileImage] = useState("");
  const [isImageUploading, setIsImageUploading] = useState(false);

  // Form handling
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(PATIENT_SCHEMA),
  });

  // ====================== EFFECTS ======================
  useEffect(() => {
    dispatch(fetchAllPatients());
  }, [dispatch]);

  // ====================== MEMOIZED VALUES ======================
  const filteredAndLimitedPatients = useMemo(() => {
    if (!patients?.length) return [];

    const searchLower = searchTerm.toLowerCase().trim();

    return patients
      .filter((patient) => {
        if (!searchLower) return true;

        const name = `${patient.name || ""} ${patient.lastname || ""}`.toLowerCase();
        const disease = patient.disease?.toLowerCase() || "";
        const insurance = patient.insurance?.toLowerCase() || "";
        const ssn = patient.social_security_number || "";
        const age = patient.age?.toString() || "";
        const address = patient.address?.toLowerCase() || "";

        return (
          name.includes(searchLower) ||
          disease.includes(searchLower) ||
          insurance.includes(searchLower) ||
          ssn.includes(searchTerm) ||
          age.includes(searchTerm) ||
          address.includes(searchLower)
        );
      })
      .slice(0, limitCount);
  }, [patients, searchTerm, limitCount]);

  // ====================== HANDLERS ======================
  const handlePatientCheck = useCallback((patientId) => {
    setSelectedPatientIds((prev) =>
      prev.includes(patientId) ? prev.filter((id) => id !== patientId) : [...prev, patientId]
    );
  }, []);

  const handleImageChange = useCallback(
    (base64Image) => {
      setProfileImage(base64Image);
      setValue("profile_image", base64Image);
    },
    [setValue]
  );

  const handleImageUploadProgress = useCallback((isUploading) => {
    setIsImageUploading(isUploading);
  }, []);

  const onSubmit = useCallback(
    async (data) => {
      setIsAddingPatient(true);

      // Convert data URL to base64 string only
      if (data.profile_image?.startsWith("data:")) {
        data.profile_image = data.profile_image.split(",")[1];
      }

      try {
        await dispatch(addPatient(data)).unwrap();
        toast.success("Patient added successfully!");
        reset();
        setProfileImage("");
        setIsImageUploading(false);
        setAddPatientModal(false);
      } catch (error) {
        toast.error(error?.message || "Failed to add patient");
      } finally {
        setIsAddingPatient(false);
      }
    },
    [dispatch, reset]
  );

  const handleModalClose = useCallback(() => {
    reset();
    setProfileImage("");
    setIsImageUploading(false);
    setAddPatientModal(false);
  }, [reset]);

  const handleOpenDeleteModal = useCallback(() => {
    setDeletePatModal(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedPatientIds.length) {
      toast.error("No patients selected");
      return;
    }

    try {
      // Implement your delete logic here
      // await dispatch(deletePatients(selectedPatientIds)).unwrap();
      // toast.success(`${selectedPatientIds.length} patient${selectedPatientIds.length > 1 ? "s" : ""} deleted successfully!`);
      setSelectedPatientIds([]);
      setDeletePatModal(false);
      dispatch(fetchAllPatients());
    } catch (error) {
      toast.error(error?.message || "Failed to delete patients");
    }
  }, [selectedPatientIds, dispatch]);

  // ====================== RENDER ======================
  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Header - Add Patient Button */}
      <div className="flex justify-end mb-2">
        <Button varient="primary" onClick={() => setAddPatientModal(true)} className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 25 26" fill="none" xmlns="http://www.w3.org/2000/svg">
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
              d="M9.21751 23.2416H15.3625C20.4833 23.2416 22.5317 21.1933 22.5317 16.0725V9.92747C22.5317 4.80663 20.4833 2.7583 15.3625 2.7583H9.21751C4.09667 2.7583 2.04834 4.80663 2.04834 9.92747V16.0725C2.04834 21.1933 4.09667 23.2416 9.21751 23.2416Z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden lg:inline">Add Patient</span>
          <span className="inline lg:hidden">Add</span>
        </Button>
      </div>

      {/* Add Patient Modal */}
      <Modal open={addPatientModal} onClose={handleModalClose} title="Add New Patient" size="lg">
        <AddPatientForm
          onSubmit={handleSubmit(onSubmit)}
          onCancel={handleModalClose}
          isLoading={isAddingPatient}
          isImageUploading={isImageUploading}
          register={register}
          errors={errors}
          handleImageChange={handleImageChange}
          handleImageUploadProgress={handleImageUploadProgress}
          profileImage={profileImage}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deletePatModal}
        onClose={() => setDeletePatModal(false)}
        selectedCount={selectedPatientIds.length}
        onConfirm={handleDeleteConfirm}
      />

      {/* Top Menu + Search */}
      <TopMenu
        selectedCount={selectedPatientIds.length}
        selectedItems={selectedPatientIds}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onDeleteClick={handleOpenDeleteModal}
        limitCount={limitCount}
        setLimitCount={setLimitCount}
        role="patient"
      />

      <DashedHr />
      <TableTitle />

      {/* Patient List */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 pb-20">
          {isLoading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} />
          ) : filteredAndLimitedPatients.length > 0 ? (
            filteredAndLimitedPatients.map((pat) => (
              <Patient
                key={pat.patient_id}
                id={pat.patient_id}
                name={`${pat.name} ${pat.lastname}`}
                imgSrc={fixProfilePhoto(pat.profile_image)}
                isCanceled={pat.isCanceled}
                lastApp={pat.lastAppoinment}
                age={pat.age}
                location={pat.location}
                pain={pat.pain}
                isChecked={selectedPatientIds.includes(pat.patient_id)}
                handleCheck={handlePatientCheck}
                patUrl={`/patients/${pat.patient_id}`}
              />
            ))
          ) : (
            <EmptyState searchTerm={searchTerm} />
          )}
        </div>
      </div>
    </section>
  );
}
