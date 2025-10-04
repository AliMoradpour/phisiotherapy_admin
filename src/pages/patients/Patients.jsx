import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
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
import { fetchAllPatients, addPatient, deletePatient } from "../../redux/slices/doctorSlice";

// Utils
import fixProfilePhoto from "../../utils/fixProfilePhoto";

// ====================== CONSTANTS ======================
const PATIENT_SCHEMA = yup.object().shape({
  name: yup.string().required("First name is required").min(2, "First name must be at least 2 characters").trim(),
  lastname: yup.string().required("Last name is required").min(2, "Last name must be at least 2 characters").trim(),
  social_security_number: yup
    .string()
    .required("Social security number is required")
    .matches(/^\d{8,12}$/, "Social security number must be 8-12 digits"),
  age: yup
    .number()
    .transform((value, originalValue) => {
      return originalValue === "" ? undefined : value;
    })
    .typeError("Age must be a number")
    .required("Age is required")
    .positive("Age must be positive")
    .integer("Age must be an integer")
    .min(1, "Age must be at least 1")
    .max(120, "Age seems too high"),
  address: yup.string().required("Address is required").min(5, "Address must be at least 5 characters").trim(),
  gender: yup
    .string()
    .required("Gender is required")
    .test("is-valid-gender", "Please select a gender", (value) => {
      return value && value !== "" && (value === "male" || value === "female");
    }),
  disease: yup.string().required("Disease is required").min(3, "Disease name must be at least 3 characters").trim(),
  insurance: yup.string().required("Insurance is required").min(3, "Insurance must be at least 3 characters").trim(),
  policy_number: yup.string().required("Policy number is required").matches(/^\d+$/, "Policy number must be numeric"),
  problem: yup
    .string()
    .required("Please select a problem")
    .test("is-valid-problem", "Please select a problem", (value) => {
      return value && value !== "" && value.startsWith("problem");
    }),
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

  // Loading states
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [isDeletingPatients, setIsDeletingPatients] = useState(false);

  // Image upload state
  const [profileImage, setProfileImage] = useState("");
  const [isImageUploading, setIsImageUploading] = useState(false);

  // Form handling - NO RESOLVER, manual validation
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    setError,
    clearErrors,
  } = useForm({
    defaultValues: {
      name: "",
      lastname: "",
      social_security_number: "",
      age: "",
      address: "",
      gender: "",
      disease: "",
      insurance: "",
      policy_number: "",
      problem: "",
      profile_image: "",
    },
  });

  // ====================== EFFECTS ======================
  useEffect(() => {
    dispatch(fetchAllPatients());
  }, [dispatch]);

  // ====================== MEMOIZED VALUES ======================
  const filteredAndLimitedPatients = useMemo(() => {
    if (!patients?.length) return [];

    const searchLower = searchTerm.toLowerCase().trim();

    const filtered = searchLower
      ? patients.filter((patient) => {
          const fullName = `${patient.name || ""} ${patient.lastname || ""}`.toLowerCase();
          const disease = (patient.disease || "").toLowerCase();
          const insurance = (patient.insurance || "").toLowerCase();
          const address = (patient.address || "").toLowerCase();
          const ssn = patient.social_security_number || "";
          const age = patient.age?.toString() || "";

          return (
            fullName.includes(searchLower) ||
            disease.includes(searchLower) ||
            insurance.includes(searchLower) ||
            address.includes(searchLower) ||
            ssn.includes(searchTerm) ||
            age.includes(searchTerm)
          );
        })
      : patients;

    return filtered.slice(0, limitCount);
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

  const handleModalClose = useCallback(() => {
    if (isAddingPatient || isImageUploading) {
      toast.warning("Please wait for the current operation to complete");
      return;
    }
    reset();
    setProfileImage("");
    setIsImageUploading(false);
    clearErrors();
    setAddPatientModal(false);
  }, [reset, isAddingPatient, isImageUploading, clearErrors]);

  const handleOpenAddModal = useCallback(() => {
    reset();
    setProfileImage("");
    clearErrors();
    setAddPatientModal(true);
  }, [reset, clearErrors]);

  // Manual validation function
  const validateForm = async (data) => {
    try {
      await PATIENT_SCHEMA.validate(data, { abortEarly: false });
      return true;
    } catch (err) {
      if (err.inner) {
        err.inner.forEach((error) => {
          setError(error.path, {
            type: error.type,
            message: error.message,
          });
        });
      }
      return false;
    }
  };

  const onSubmit = useCallback(
    async (data) => {
      if (isImageUploading) {
        toast.warning("Please wait for image upload to complete");
        return;
      }

      // Clear previous errors
      clearErrors();

      // Validate manually
      const isValid = await validateForm(data);
      if (!isValid) {
        toast.error("Please fill in all required fields correctly");
        return;
      }

      setIsAddingPatient(true);

      try {
        // Prepare patient data
        const patientData = {
          name: data.name.trim(),
          lastname: data.lastname.trim(),
          social_security_number: data.social_security_number.trim(),
          age: Number(data.age),
          address: data.address.trim(),
          gender: data.gender,
          disease: data.disease.trim(),
          insurance: data.insurance.trim(),
          policy_number: data.policy_number.trim(),
          problem: data.problem,
        };

        // Add profile image if exists
        if (data.profile_image) {
          patientData.profile_image = data.profile_image.startsWith("data:")
            ? data.profile_image.split(",")[1]
            : data.profile_image;
        }

        // Dispatch add patient action
        await dispatch(addPatient(patientData)).unwrap();

        toast.success("Patient added successfully!");

        // Reset form and close modal
        reset();
        setProfileImage("");
        clearErrors();
        setAddPatientModal(false);

        // Refresh patient list
        dispatch(fetchAllPatients());
      } catch (error) {
        console.error("Add patient error:", error);
        toast.error(error || "Failed to add patient. Please try again.");
      } finally {
        setIsAddingPatient(false);
      }
    },
    [dispatch, reset, isImageUploading, clearErrors, setError]
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedPatientIds.length) {
      toast.error("No patients selected");
      return;
    }

    setIsDeletingPatients(true);

    try {
      const deletePromises = selectedPatientIds.map((id) => dispatch(deletePatient(id)).unwrap());
      await Promise.all(deletePromises);

      toast.success(
        `${selectedPatientIds.length} patient${selectedPatientIds.length > 1 ? "s" : ""} deleted successfully!`
      );

      setSelectedPatientIds([]);
      setDeletePatModal(false);
      dispatch(fetchAllPatients());
    } catch (error) {
      console.error("Delete patients error:", error);
      toast.error(error || "Failed to delete patients");
    } finally {
      setIsDeletingPatients(false);
    }
  }, [selectedPatientIds, dispatch]);

  const handleOpenDeleteModal = useCallback(() => {
    if (selectedPatientIds.length === 0) {
      toast.warning("Please select at least one patient to delete");
      return;
    }
    setDeletePatModal(true);
  }, [selectedPatientIds.length]);

  // ====================== RENDER HELPERS ======================
  const renderLoadingState = () => (
    <div className="flex items-center justify-center h-32 text-gray-500">
      <div className="flex items-center gap-2">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-500" />
        <p>Loading patients...</p>
      </div>
    </div>
  );

  const renderErrorState = () => (
    <div className="flex items-center justify-center h-32 text-red-500">
      <p>Error loading patients: {error}</p>
    </div>
  );

  const renderEmptyState = () => (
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

  const renderDeleteModal = () => (
    <Modal
      open={deletePatModal}
      onClose={() => !isDeletingPatients && setDeletePatModal(false)}
      title="Delete Patients"
      size="md">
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
          Delete {selectedPatientIds.length} Patient{selectedPatientIds.length > 1 ? "s" : ""}
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Are you sure you want to delete {selectedPatientIds.length > 1 ? "these" : "this"} patient
          {selectedPatientIds.length > 1 ? "s" : ""}? This action cannot be undone.
        </p>
        <div className="flex justify-center gap-4">
          <Button varient="secondary" onClick={() => setDeletePatModal(false)} disabled={isDeletingPatients}>
            Cancel
          </Button>
          <Button varient="danger" onClick={handleDeleteConfirm} disabled={isDeletingPatients}>
            {isDeletingPatients ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Deleting...
              </span>
            ) : (
              "Delete"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );

  const renderAddPatientForm = () => (
    <form className="px-6 py-4 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Profile Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <ImageUpload
          onImageChange={handleImageChange}
          currentImage={profileImage}
          error={errors.profile_image}
          onUploadProgress={handleImageUploadProgress}
        />

        <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput
            label="First Name"
            name="name"
            register={register}
            error={errors.name}
            placeholder="Enter first name"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Last Name"
            name="lastname"
            register={register}
            error={errors.lastname}
            placeholder="Enter last name"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Social Security Number"
            name="social_security_number"
            register={register}
            error={errors.social_security_number}
            placeholder="8-12 digits"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Age"
            name="age"
            type="number"
            register={register}
            error={errors.age}
            placeholder="Enter age"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Address"
            name="address"
            register={register}
            error={errors.address}
            placeholder="Enter address"
            disabled={isAddingPatient}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
            <SelectInput
              name="gender"
              register={register}
              error={errors.gender}
              options={GENDER_OPTIONS}
              disabled={isAddingPatient}
            />
          </div>
        </div>
      </div>

      <DashedHr />

      {/* Medical Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <TextInput
            label="Disease"
            name="disease"
            register={register}
            error={errors.disease}
            placeholder="Enter disease"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Insurance"
            name="insurance"
            register={register}
            error={errors.insurance}
            placeholder="Enter insurance"
            disabled={isAddingPatient}
          />
          <TextInput
            label="Policy Number"
            name="policy_number"
            register={register}
            error={errors.policy_number}
            placeholder="Enter policy number"
            disabled={isAddingPatient}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Problem</label>
          <SelectInput
            name="problem"
            register={register}
            error={errors.problem}
            options={PROBLEM_OPTIONS}
            disabled={isAddingPatient}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white">
        <Button type="button" varient="secondary" onClick={handleModalClose} disabled={isAddingPatient}>
          Cancel
        </Button>
        <Button
          type="submit"
          varient="primary"
          disabled={isAddingPatient || isImageUploading}
          className="flex items-center gap-2">
          {isAddingPatient ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              <span>Adding...</span>
            </>
          ) : (
            <>
              <span>Add Patient</span>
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

  // ====================== RENDER ======================
  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Header - Add Patient Button */}
      <div className="flex justify-end mb-2">
        <Button varient="primary" onClick={handleOpenAddModal} className="flex items-center gap-2">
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
        {renderAddPatientForm()}
      </Modal>

      {/* Delete Confirmation Modal */}
      {renderDeleteModal()}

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
          {isLoading
            ? renderLoadingState()
            : error
            ? renderErrorState()
            : filteredAndLimitedPatients.length > 0
            ? filteredAndLimitedPatients.map((pat) => (
                <Patient
                  key={pat.patient_id || pat.id}
                  id={pat.patient_id || pat.id}
                  name={`${pat.name} ${pat.lastname}`}
                  imgSrc={fixProfilePhoto(pat.profile_image)}
                  isCanceled={pat.isCanceled}
                  lastApp={pat.lastAppoinment}
                  age={pat.age}
                  location={pat.location}
                  pain={pat.pain}
                  isChecked={selectedPatientIds.includes(pat.patient_id || pat.id)}
                  handleCheck={handlePatientCheck}
                  patUrl={`/patients/${pat.patient_id || pat.id}`}
                />
              ))
            : renderEmptyState()}
        </div>
      </div>
    </section>
  );
}
