import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Cake, Stethoscope, Check, Camera, Edit } from "lucide-react";

// Components
import Button from "../../../../UI/Button";
import TextInput from "../../../../UI/TextInput";
import SelectInput from "../../../../UI/SelectInput";
import Modal from "../../../../UI/Modal";
import LoadingSpinner from "../../../../UI/LoadingSpinner";
import SkeletonLoader from "../../../../UI/SkeletonLoader";

// Redux
import { editPatient } from "../../../../redux/slices/doctorSlice";

// Constants
const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

const DEFAULT_AVATAR = "/assets/patient.png";

export default function PatientInfo() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const { patients, isLoading } = useSelector((state) => state.doctor);

  // Local state
  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [profileImage, setProfileImage] = useState("");

  // Form
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  // Find current patient
  const patient = useMemo(
    () => patients.find((p) => p.patient_id === Number(patientId)),
    [patients, patientId]
  );

  // ====================== HELPER FUNCTIONS ======================

  const getImageUrl = useCallback((base64Image) => {
    if (!base64Image) return DEFAULT_AVATAR;
    return `data:image/jpeg;base64,${base64Image}`;
  }, []);

  const resetFormToPatientData = useCallback(() => {
    if (!patient) return;

    setValue("name", patient.name);
    setValue("lastname", patient.lastname);
    setValue("date_of_birth", patient.date_of_birth);
    setValue("gender", patient.gender);
    setProfileImage(patient.profile_image || "");
    setImagePreview(getImageUrl(patient.profile_image));
  }, [patient, setValue, getImageUrl]);

  // ====================== EFFECTS ======================

  // Redirect if patient not found
  useEffect(() => {
    if (!patient && !isLoading) {
      toast.error("Patient not found");
      navigate("/patients", { replace: true });
    }
  }, [patient, isLoading, navigate]);

  // Initialize form with patient data
  useEffect(() => {
    resetFormToPatientData();
  }, [resetFormToPatientData]);

  // ====================== HANDLERS ======================

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(",")[1];
      setProfileImage(base64String);
      setImagePreview(reader.result);
    };
    reader.onerror = () => {
      toast.error("Failed to read image file");
    };
    reader.readAsDataURL(file);
  }, []);

  const onSubmit = useCallback(
    async (data) => {
      try {
        const patientData = {
          patient_id: patient.patient_id,
          name: data.name.trim(),
          lastname: data.lastname.trim(),
          date_of_birth: data.date_of_birth,
          gender: data.gender,
          profile_image: profileImage,
        };

        await dispatch(editPatient(patientData)).unwrap();
        setIsEditing(false);
        toast.success(`${data.name} ${data.lastname} updated successfully!`);
      } catch (error) {
        console.error("Edit patient error:", error);
        toast.error(error?.message || "Failed to update patient. Please try again.");
      }
    },
    [dispatch, patient?.patient_id, profileImage]
  );

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    reset();
    resetFormToPatientData();
  }, [reset, resetFormToPatientData]);

  const openEditModal = useCallback(() => {
    resetFormToPatientData();
    setIsEditing(true);
  }, [resetFormToPatientData]);

  // ====================== RENDER GUARDS ======================

  // Skeleton Loading State
  if (isLoading) {
    return (
      <section className="mx-4 sm:mx-6 lg:mx-8">
        {/* Edit Button Skeleton */}
        <div className="flex justify-end mb-8 sm:mb-12 lg:mb-16">
          <div className="animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] h-10 w-32 rounded-lg" />
        </div>

        {/* Profile Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            {/* Avatar Skeleton */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 xl:w-40 xl:h-40 rounded-full flex-shrink-0 mx-auto sm:mx-0 animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />

            {/* Details Skeleton */}
            <div className="space-y-3 w-full sm:w-auto text-center sm:text-left">
              {/* Name Skeleton */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
                <div className="w-5 h-5 rounded-full mx-auto sm:mx-0 animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
                <div className="h-8 w-64 rounded animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
              </div>

              {/* Birth Date Skeleton */}
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <div className="w-7 h-7 rounded-full animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
                <div className="h-4 w-32 rounded animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
              </div>

              {/* Doctor Name Skeleton */}
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <div className="w-7 h-7 rounded-full animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
                <div className="h-4 w-40 rounded animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!patient) {
    return null;
  }

  // ====================== RENDER ======================

  return (
    <section className="mx-4 sm:mx-6 lg:mx-8">
      {/* Edit Patient Button */}
      <div className="flex justify-end mb-8 sm:mb-12 lg:mb-16">
        <Button
          varient="primary"
          className="inline-flex items-center justify-center gap-2 text-sm sm:text-base"
          onClick={openEditModal}
          disabled={isLoading}>
          <Edit className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Edit Patient</span>
          <span className="sm:hidden">Edit</span>
        </Button>
      </div>

      {/* Edit Modal */}
      <Modal open={isEditing} onClose={handleCancel} title="Edit Patient" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {/* Profile Image Section */}
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32 rounded-full border-2 border-gray-300 overflow-hidden group">
              <img
                src={imagePreview || DEFAULT_AVATAR}
                alt="Patient preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 flex items-center justify-center cursor-pointer transition-all duration-200">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={isSubmitting}
                />
                <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <TextInput
              label="First Name"
              name="name"
              register={(name) =>
                register(name, {
                  required: "First name is required",
                  minLength: { value: 2, message: "First name must be at least 2 characters" },
                  maxLength: { value: 50, message: "First name must be less than 50 characters" },
                  pattern: {
                    value: /^[a-zA-Z\s]+$/,
                    message: "First name can only contain letters",
                  },
                })
              }
              error={errors.name}
              disabled={isSubmitting}
            />

            <TextInput
              label="Last Name"
              name="lastname"
              register={(name) =>
                register(name, {
                  required: "Last name is required",
                  minLength: { value: 2, message: "Last name must be at least 2 characters" },
                  maxLength: { value: 50, message: "Last name must be less than 50 characters" },
                  pattern: {
                    value: /^[a-zA-Z\s]+$/,
                    message: "Last name can only contain letters",
                  },
                })
              }
              error={errors.lastname}
              disabled={isSubmitting}
            />

            <TextInput
              label="Date of Birth"
              name="date_of_birth"
              type="date"
              register={(name) =>
                register(name, {
                  required: "Date of birth is required",
                  validate: {
                    notFuture: (value) => {
                      const selectedDate = new Date(value);
                      const today = new Date();
                      return selectedDate <= today || "Date of birth cannot be in the future";
                    },
                    validAge: (value) => {
                      const selectedDate = new Date(value);
                      const today = new Date();
                      const age = today.getFullYear() - selectedDate.getFullYear();
                      return age <= 150 || "Please enter a valid date of birth";
                    },
                  },
                })
              }
              error={errors.date_of_birth}
              disabled={isSubmitting}
            />

            <SelectInput
              label="Gender"
              name="gender"
              register={(name) =>
                register(name, {
                  required: "Gender is required",
                })
              }
              options={GENDER_OPTIONS}
              error={errors.gender}
              disabled={isSubmitting}
            />
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              varient="secondary"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="px-6">
              Cancel
            </Button>
            <Button
              type="submit"
              varient="primary"
              disabled={isSubmitting}
              className="px-6 inline-flex items-center gap-2 min-w-[120px] justify-center">
              {isSubmitting ? (
                <>
                  <LoadingSpinner variant="spinner" size="xs" color="white" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Main Content - View Mode */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
        {/* Patient Info Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
          {/* Profile Image */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 xl:w-40 xl:h-40 rounded-full border-2 border-gray-300 overflow-hidden flex-shrink-0 mx-auto sm:mx-0 shadow-md">
            <img
              src={getImageUrl(patient.profile_image)}
              alt={`${patient.name} ${patient.lastname}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Patient Details */}
          <div className="space-y-2 sm:space-y-3 text-center sm:text-left w-full sm:w-auto">
            {/* Name and Gender */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
              <span
                className={`block rounded-full w-4 h-4 sm:w-5 sm:h-5 mx-auto sm:mx-0 flex-shrink-0 ${
                  patient.gender.toLowerCase() === "male" ? "bg-blue-400" : "bg-pink-400"
                }`}
                aria-label={patient.gender}
              />
              <h2 className="font-bold text-xl sm:text-2xl lg:text-3xl break-words">
                {patient.name} {patient.lastname}
              </h2>
            </div>

            {/* Birth Date */}
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <div className="bg-black inline-flex p-1.5 rounded-full flex-shrink-0">
                <Cake className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <p className="text-sm sm:text-base text-gray-700" title="Date of Birth">
                {patient.date_of_birth}
              </p>
            </div>

            {/* Doctor Name */}
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <div className="bg-black inline-flex p-1.5 rounded-full flex-shrink-0">
                <Stethoscope className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <p className="text-sm sm:text-base text-gray-700 break-words" title="Assigned Doctor">
                Dr. {patient.doctor_name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}