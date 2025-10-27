import { useState, useEffect, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";

// Components
import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import TextInput from "../../UI/TextInput";
import TableTitle from "../../UI/TableTitle";
import DoctorReassignmentModal from "../../components/DoctorReassignmentModal";
import ImageUpload from "../../components/ImageUpload";
import LoadingSpinner from "../../UI/LoadingSpinner";
import SkeletonLoader from "../../UI/SkeletonLoader";

// Redux
import {
  fetchAllDoctors,
  fetchAllDevices,
  addDoctor,
  reassignAndDeleteDoctors,
  clearError,
} from "../../redux/slices/adminSlice";

// Utils
import fixProfilePhoto from "../../utils/fixProfilePhoto";

// ====================== CONSTANTS ======================
const DOCTOR_SCHEMA = yup.object({
  name: yup.string().required("First name is required").trim(),
  lastname: yup.string().required("Last name is required").trim(),
  social_security_number: yup
    .string()
    .required("SSN is required")
    .matches(/^\d{10}$/, "SSN must be 10 digits"),
  specialization: yup.string().required("Specialization is required").trim(),
  phone_number_office: yup
    .string()
    .required("Office phone is required")
    .matches(/^(\+98|0)?9\d{9}$/, "Phone number not valid"),
  username: yup.string().required("Username is required").trim(),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters"),
  profile_photo: yup.string().optional(),
});

const DEFAULT_LIMIT = 100;
const MAX_DOCTORS_LIMIT = 7; // Maximum number of doctors allowed

// ====================== SUB COMPONENTS ======================
const LoadingState = () => (
  <div className="py-8">
    <SkeletonLoader variant="list" count={7} />
  </div>
);

const ErrorState = ({ message }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-red-500 text-center">
      <svg
        className="w-12 h-12 mx-auto mb-2"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <p>{message}</p>
    </div>
  </div>
);

const EmptyState = ({ searchTerm }) => (
  <div className="text-center py-12 text-gray-500">
    <svg
      className="w-16 h-16 mx-auto mb-4 text-gray-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
    <p className="text-lg font-medium">
      {searchTerm
        ? `No doctors found matching "${searchTerm}"`
        : "No doctors available"}
    </p>
    {!searchTerm && (
      <p className="text-sm mt-2">
        Click "Add Doctor" to create your first doctor profile
      </p>
    )}
  </div>
);

const DoctorLimitReachedModal = ({
  isOpen,
  onClose,
  currentCount,
  maxLimit,
}) => (
  <Modal open={isOpen} onClose={onClose} title="Doctor Limit Reached" size="md">
    <div className="p-6 text-center">
      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
        <svg
          className="h-8 w-8 text-amber-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3l-7.108-12c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Cannot Add More Doctors
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        You have reached the maximum limit of{" "}
        <strong>{maxLimit} doctors</strong>. You currently have{" "}
        <strong>{currentCount} doctors</strong> registered.
      </p>
      <p className="text-sm text-gray-700 mb-6">
        To add more doctors, please contact our support team to upgrade your
        plan.
      </p>
      <div className="flex justify-center gap-4">
        <Button varient="secondary" onClick={onClose}>
          Close
        </Button>
        <Button
          varient="primary"
          onClick={() => {
            window.location.href =
              "mailto:Protop2010@gmail.com?subject=Request to Add More Doctors";
          }}
        >
          Contact Support
        </Button>
      </div>
    </div>
  </Modal>
);

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  selectedCount,
  onConfirm,
}) => (
  <Modal open={isOpen} onClose={onClose} title="Delete Doctors" size="md">
    <div className="p-6 text-center">
      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
        <svg
          className="h-8 w-8 text-red-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Delete {selectedCount} Doctor{selectedCount > 1 ? "s" : ""}
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        You are about to delete {selectedCount} doctor
        {selectedCount > 1 ? "s" : ""}. Their data will need to be reassigned to
        another doctor before deletion.
      </p>
      <div className="flex justify-center gap-4">
        <Button varient="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button varient="danger" onClick={onConfirm}>
          Continue to Reassignment
        </Button>
      </div>
    </div>
  </Modal>
);

const AddDoctorForm = ({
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
  <form onSubmit={onSubmit} className="px-5 space-y-4">
    <ImageUpload
      onImageChange={handleImageChange}
      currentImage={profileImage}
      error={errors.profile_photo}
      onUploadProgress={handleImageUploadProgress}
    />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput
        label="First Name"
        name="name"
        register={register}
        error={errors.name}
        placeholder="Enter first name"
        disabled={isLoading}
      />
      <TextInput
        label="Last Name"
        name="lastname"
        register={register}
        error={errors.lastname}
        placeholder="Enter last name"
        disabled={isLoading}
      />
    </div>

    <TextInput
      label="Social Security Number"
      name="social_security_number"
      register={register}
      error={errors.social_security_number}
      placeholder="10 digits"
      disabled={isLoading}
    />

    <TextInput
      label="Specialization"
      name="specialization"
      register={register}
      error={errors.specialization}
      placeholder="e.g., Cardiologist"
      disabled={isLoading}
    />

    <TextInput
      label="Office Phone"
      name="phone_number_office"
      register={register}
      error={errors.phone_number_office}
      placeholder="09123456789"
      disabled={isLoading}
    />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput
        label="Username"
        name="username"
        register={register}
        error={errors.username}
        placeholder="Choose username"
        disabled={isLoading}
      />
      <TextInput
        type="password"
        label="Password"
        name="password"
        register={register}
        error={errors.password}
        placeholder="Min 8 characters"
        disabled={isLoading}
      />
    </div>

    <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white">
      <Button
        type="button"
        varient="secondary"
        onClick={onCancel}
        disabled={isLoading}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        varient="primary"
        disabled={isLoading || isImageUploading}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <LoadingSpinner variant="spinner" size="xs" color="white" />
            <span>Adding...</span>
          </div>
        ) : (
          "Add Doctor"
        )}
      </Button>
    </div>
  </form>
);

// ====================== MAIN COMPONENT ======================
export default function Doctors() {
  const dispatch = useDispatch();

  // Redux state
  const {
    doctors = [],
    devices = [],
    isLoading,
    isDeleting,
    isReassigning,
    error,
    deleteError,
  } = useSelector((state) => state.admin);
  const { role } = useSelector((state) => state.auth);

  // Modal states
  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
  const [reassignmentModal, setReassignmentModal] = useState(false);
  const [limitReachedModal, setLimitReachedModal] = useState(false);

  // Selection and filtering states
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(DEFAULT_LIMIT);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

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
    resolver: yupResolver(DOCTOR_SCHEMA),
    defaultValues: {
      name: "",
      lastname: "",
      social_security_number: "",
      specialization: "",
      phone_number_office: "",
      username: "",
      password: "",
      profile_photo: "",
    },
  });

  // ====================== EFFECTS ======================
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
      dispatch(fetchAllDevices());
    }
  }, [dispatch, role]);

  useEffect(() => {
    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearError());
    }
  }, [deleteError, dispatch]);

  // ====================== MEMOIZED VALUES ======================
  const filteredAndLimitedDoctors = useMemo(() => {
    if (!doctors?.length) return [];

    const searchLower = searchTerm.toLowerCase().trim();

    return doctors
      .filter((doc) => {
        if (!searchLower) return true;

        const fullName = `${doc.name || ""} ${
          doc.lastname || ""
        }`.toLowerCase();
        const ssn = doc.social_security_number || "";
        const phone = doc.phone_number_office || "";

        return (
          fullName.includes(searchLower) ||
          ssn.includes(searchTerm) ||
          phone.includes(searchTerm)
        );
      })
      .slice(0, limitCount);
  }, [doctors, searchTerm, limitCount]);

  // Check if doctor limit is reached
  const isDoctorLimitReached = useMemo(() => {
    return doctors.length >= MAX_DOCTORS_LIMIT;
  }, [doctors.length]);

  // ====================== HANDLERS ======================
  const handleAddDoctorClick = useCallback(() => {
    if (isDoctorLimitReached) {
      setLimitReachedModal(true);
      return;
    }
    reset();
    setProfileImage("");
    setIsImageUploading(false);
    setAddDoctorModal(true);
  }, [isDoctorLimitReached, reset]);

  const handleDoctorCheck = useCallback((doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId)
        ? prev.filter((id) => id !== doctorId)
        : [...prev, doctorId]
    );
  }, []);

  const handleDeleteClick = useCallback(() => {
    if (!selectedDoctorIds.length) {
      toast.error("Please select doctors to delete");
      return;
    }

    setDeleteConfirmModal(false);
    setReassignmentModal(true);
  }, [selectedDoctorIds]);

  const handleReassignmentConfirm = useCallback(
    async ({ doctor_ids, reassign_to_id }) => {
      if (!doctor_ids?.length) {
        toast.error("No doctors selected!");
        return;
      }
      if (!reassign_to_id) {
        toast.error("Select a doctor to reassign to!");
        return;
      }

      try {
        await dispatch(
          reassignAndDeleteDoctors({ doctor_ids, reassign_to_id })
        ).unwrap();
        setSelectedDoctorIds([]);
        setReassignmentModal(false);
        dispatch(fetchAllDoctors());
      } catch (err) {
        toast.error(err?.message || "Failed to delete doctors.");
      }
    },
    [dispatch]
  );

  const handleIndividualDelete = useCallback((doctorId) => {
    setSelectedDoctorIds([doctorId]);
    setReassignmentModal(true);
  }, []);

  const handleImageChange = useCallback(
    (base64Image) => {
      setProfileImage(base64Image);
      setValue("profile_photo", base64Image);
    },
    [setValue]
  );

  const handleImageUploadProgress = useCallback((isUploading) => {
    setIsImageUploading(isUploading);
  }, []);

  const handleAddDoctor = useCallback(
    async (data) => {
      // Double-check limit before adding
      if (doctors.length >= MAX_DOCTORS_LIMIT) {
        setAddDoctorModal(false);
        setLimitReachedModal(true);
        return;
      }

      if (isImageUploading) {
        toast.warning("Please wait for image upload to complete");
        return;
      }

      setIsAddingDoctor(true);

      try {
        // Build doctor data object with empty profile_photo by default
        const doctorData = {
          name: data.name.trim(),
          lastname: data.lastname.trim(),
          social_security_number: data.social_security_number.trim(),
          specialization: data.specialization.trim(),
          phone_number_office: data.phone_number_office.trim(),
          username: data.username.trim(),
          password: data.password,
          profile_photo: "",
        };

        // Override with actual image if provided
        if (data.profile_photo && data.profile_photo.trim() !== "") {
          doctorData.profile_photo = data.profile_photo.startsWith("data:")
            ? data.profile_photo.split(",")[1]
            : data.profile_photo;
        }

        await dispatch(addDoctor(doctorData)).unwrap();

        toast.success("Doctor added successfully!");

        reset();
        setProfileImage("");
        setIsImageUploading(false);
        setAddDoctorModal(false);

        // Refresh doctor list
        dispatch(fetchAllDoctors());
      } catch (error) {
        console.error("Add doctor error:", error);

        let errorMessage = "Failed to add doctor. Please try again.";

        // Error is already a formatted string from thunk
        if (typeof error === "string") {
          errorMessage = error;
        }
        // Error is an object with message
        else if (error && typeof error === "object") {
          if (error.message) {
            errorMessage = error.message;
          } else {
            errorMessage = "Failed to add doctor. Please check all fields.";
          }
        }

        toast.error(errorMessage);
      } finally {
        setIsAddingDoctor(false);
      }
    },
    [dispatch, reset, doctors.length, isImageUploading]
  );

  const handleModalClose = useCallback(() => {
    if (isAddingDoctor || isImageUploading) {
      toast.warning("Please wait for the current operation to complete");
      return;
    }
    reset();
    setProfileImage("");
    setIsImageUploading(false);
    setAddDoctorModal(false);
  }, [reset, isAddingDoctor, isImageUploading]);

  const handleOpenDeleteModal = useCallback(() => {
    if (selectedDoctorIds.length === 0) {
      toast.warning("Please select at least one doctor to delete");
      return;
    }
    setDeleteConfirmModal(true);
  }, [selectedDoctorIds.length]);

  // ====================== PERMISSION CHECK ======================
  if (role !== "admin") {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <p className="text-gray-500 text-lg font-medium">Access Denied</p>
          <p className="text-gray-400 text-sm mt-2">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  // ====================== RENDER ======================
  return (
    <section
      className="px-8 h-full flex flex-col overflow-hidden"
      style={{ height: "calc(100vh - 80px)" }}
    >
      {/* Header - Add Doctor Button */}
      <div className="flex justify-end mb-2">
        <Button
          varient="primary"
          className="flex items-center gap-2"
          onClick={handleAddDoctorClick}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 25 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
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
          <span className="hidden lg:inline">Add Doctor</span>
          <span className="inline lg:hidden">Add</span>
        </Button>
      </div>

      {/* Doctor Limit Reached Modal */}
      <DoctorLimitReachedModal
        isOpen={limitReachedModal}
        onClose={() => setLimitReachedModal(false)}
        currentCount={doctors.length}
        maxLimit={MAX_DOCTORS_LIMIT}
      />

      {/* Add Doctor Modal */}
      <Modal
        open={addDoctorModal}
        onClose={handleModalClose}
        title="Add New Doctor"
        size="lg"
      >
        <AddDoctorForm
          onSubmit={handleSubmit(handleAddDoctor)}
          onCancel={handleModalClose}
          isLoading={isAddingDoctor}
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
        isOpen={deleteConfirmModal}
        onClose={() => setDeleteConfirmModal(false)}
        selectedCount={selectedDoctorIds.length}
        onConfirm={handleDeleteClick}
      />

      {/* Doctor Reassignment Modal */}
      <DoctorReassignmentModal
        isOpen={reassignmentModal}
        onClose={() => {
          setReassignmentModal(false);
          setSelectedDoctorIds([]);
        }}
        onConfirm={handleReassignmentConfirm}
        selectedDoctorIds={selectedDoctorIds}
        isLoading={isDeleting || isReassigning}
      />

      {/* Top Menu + Search */}
      <TopMenu
        selectedCount={selectedDoctorIds.length}
        selectedItems={selectedDoctorIds}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onDeleteClick={handleOpenDeleteModal}
        limitCount={limitCount}
        setLimitCount={setLimitCount}
        role={role}
      />

      <DashedHr />
      <TableTitle />

      {/* Doctor List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} />
        ) : filteredAndLimitedDoctors.length > 0 ? (
          filteredAndLimitedDoctors.map((doc) => {
            const doctorDevices = devices.filter((d) =>
              doc.device_ids?.includes(d.id)
            );
            return (
              <Doctor
                key={doc.doctor_id}
                id={doc.doctor_id}
                name={`${doc.name} ${doc.lastname}`}
                profile={fixProfilePhoto(doc.profile_photo)}
                devices={doctorDevices}
                patient={doc.patients_count || 0}
                usage={
                  doc.allocated_minutes > 0
                    ? (
                        (doc.used_minutes / doc.allocated_minutes) *
                        100
                      ).toFixed(1)
                    : 0
                }
                canceledPatient={doc.canceledPatients || 0}
                isChecked={selectedDoctorIds.includes(doc.doctor_id)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${doc.doctor_id}`}
                onDelete={handleIndividualDelete}
                isLoadingDelete={
                  isDeleting && selectedDoctorIds.includes(doc.doctor_id)
                }
              />
            );
          })
        ) : (
          <EmptyState searchTerm={searchTerm} />
        )}
      </div>
    </section>
  );
}
