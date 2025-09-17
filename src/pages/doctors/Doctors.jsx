import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import TextInput from "../../UI/TextInput";
import TableTitle from "../../UI/TableTitle";
import DoctorReassignmentModal from "../../components/DoctorReassignmentModal";
import {
  fetchAllDoctors,
  fetchAllDevices,
  addDoctor,
  reassignAndDeleteDoctors,
  clearError,
} from "../../redux/slices/adminSlice";
import { toast } from "react-toastify";

const schema = yup.object({
  name: yup.string().required("First name is required"),
  lastname: yup.string().required("Last name is required"),
  social_security_number: yup
    .string()
    .required("SSN is required")
    .matches(/^\d{10}$/, "SSN must be 10 digits"),
  specialization: yup.string().required("Specialization is required"),
  phone_number_office: yup
    .string()
    .required("Office phone is required")
    .matches(/^(\+98|0)?9\d{9}$/, "Phone number not valid"),
  username: yup.string().required("Username is required"),
  password: yup.string().required("Password is required").min(8),
  profile_photo: yup.string().optional(),
});

// Image Upload Component
const ImageUpload = ({ onImageChange, currentImage, error, onUploadProgress }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const simulateProgress = () => {
    setUploadProgress(0);
    setIsUploading(true);
    onUploadProgress(true);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            onUploadProgress(false);
          }, 300);
          return 100;
        }
        return prev + 10;
      });
    }, 50);
  };

  const handleFile = (file) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    simulateProgress();

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      setPreview(base64);
      onImageChange(base64);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setPreview(null);
    setUploadProgress(0);
    setIsUploading(false);
    onImageChange("");
    onUploadProgress(false);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Profile Photo</label>

      {preview ? (
        <div className="relative">
          <div className="w-full h-32 rounded-xl border-2 border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
            <img src={preview} alt="Profile preview" className="w-full h-full object-cover" />
          </div>
          {!isUploading && (
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors">
              ×
            </button>
          )}

          {/* Progress overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
              <div className="bg-white rounded-lg p-4 w-48">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Uploading...</span>
                  <span className="text-sm text-gray-500">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          className={`relative w-full h-32 rounded-xl border-2 border-dashed transition-colors ${
            dragActive ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400"
          } bg-gray-50 flex flex-col items-center justify-center cursor-pointer`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById("fileInput").click()}>
          <input id="fileInput" type="file" accept="image/*" onChange={handleChange} className="hidden" />

          <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>

          <div className="text-center">
            <p className="text-sm text-gray-600 font-medium">Drop an image here or click to browse</p>
            <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default function Doctors() {
  const dispatch = useDispatch();
  const { doctors, devices, isLoading, isDeleting, isReassigning, error, deleteError } = useSelector(
    (state) =>
      state.admin || {
        doctors: [],
        devices: [],
        isDeleting: false,
        isReassigning: false,
        deleteError: null,
      }
  );
  const { role } = useSelector((state) => state.auth);

  // Modal states
  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
  const [reassignmentModal, setReassignmentModal] = useState(false);
  const [selectedReassignDoctor, setSelectedReassignDoctor] = useState(null);

  // Selection and filtering states
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(100);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

  // Image upload state
  const [profileImage, setProfileImage] = useState("");
  const [isImageUploading, setIsImageUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Fetch doctors & devices on mount
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
      dispatch(fetchAllDevices());
    }
  }, [dispatch, role]);

  // Handle delete error
  useEffect(() => {
    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearError());
    }
  }, [deleteError, dispatch]);

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId) ? prev.filter((id) => id !== doctorId) : [...prev, doctorId]
    );
  };

  const handleDeleteClick = () => {
    if (!selectedDoctorIds.length) return toast.error("Please select doctors to delete");
    setDeleteConfirmModal(false);
    setReassignmentModal(true);
  };

  const handleReassignmentConfirm = async ({ doctor_ids, reassign_to_id }) => {
    if (!doctor_ids.length) return toast.error("No doctors selected!");
    if (!reassign_to_id) return toast.error("Select a doctor to reassign to!");

    const payload = { doctor_ids, reassign_to_id };

    try {
      await dispatch(reassignAndDeleteDoctors(payload)).unwrap();
      toast.success(`${doctor_ids.length} doctor${doctor_ids.length > 1 ? "s" : ""} deleted successfully!`);
      setSelectedDoctorIds([]);
      setReassignmentModal(false);
      dispatch(fetchAllDoctors());
    } catch (err) {
      toast.error(err?.message || "Failed to delete doctors.");
    }
  };

  const handleIndividualDelete = (doctorId) => {
    setSelectedDoctorIds([doctorId]);
    setReassignmentModal(true);
  };

  const handleImageChange = (base64Image) => {
    setProfileImage(base64Image);
    setValue("profile_photo", base64Image);
  };

  const handleImageUploadProgress = (isUploading) => {
    setIsImageUploading(isUploading);
  };

  const handleAddDoctor = async (data) => {
    setIsAddingDoctor(true);
    try {
      const doctorData = {
        ...data,
        profile_photo: profileImage,
      };
      await dispatch(addDoctor(doctorData)).unwrap();
      toast.success("Doctor added successfully!");
      reset();
      setProfileImage("");
      setIsImageUploading(false);
      setAddDoctorModal(false);
      dispatch(fetchAllDoctors());
    } catch (err) {
      toast.error(err?.message || "Failed to add doctor.");
    } finally {
      setIsAddingDoctor(false);
    }
  };

  const handleModalClose = () => {
    setAddDoctorModal(false);
    reset();
    setProfileImage("");
    setIsImageUploading(false);
  };

  const filteredAndLimitedDoctors = doctors
    ?.filter((doc) => {
      const fullName = `${doc.name || ""} ${doc.lastname || ""}`.toLowerCase();
      const searchLower = searchTerm.toLowerCase();
      return (
        fullName.includes(searchLower) ||
        (doc.social_security_number && doc.social_security_number.includes(searchTerm)) ||
        (doc.phone_number_office && doc.phone_number_office.includes(searchTerm))
      );
    })
    .slice(0, limitCount);

  if (role !== "admin") {
    return (
      <p className="text-center text-gray-500 h-32 flex items-center justify-center">
        You do not have permission to view this page.
      </p>
    );
  }

  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Add Doctor */}
      <div className="flex justify-end mb-2">
        <Button varient="primary" className="flex items-center gap-1" onClick={() => setAddDoctorModal(true)}>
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
          <span className="hidden lg:inline">Add Doctor</span>
          <span className="inline lg:hidden">Add</span>
        </Button>
      </div>

      {/* Add Doctor Modal */}
      <Modal open={addDoctorModal} onClose={handleModalClose} title="Add New Doctor" size="lg">
        <form onSubmit={handleSubmit(handleAddDoctor)} className="px-5 space-y-4">
          {/* Image Upload */}
          <ImageUpload
            onImageChange={handleImageChange}
            currentImage={profileImage}
            error={errors.profile_photo?.message}
            onUploadProgress={handleImageUploadProgress}
          />

          <div className="flex gap-4">
            <TextInput label="First Name" name="name" register={register} error={errors.name?.message} />
            <TextInput label="Last Name" name="lastname" register={register} error={errors.lastname?.message} />
          </div>
          <TextInput
            label="Social Security Number"
            name="social_security_number"
            register={register}
            error={errors.social_security_number?.message}
          />
          <TextInput
            label="Specialization"
            name="specialization"
            register={register}
            error={errors.specialization?.message}
          />
          <TextInput
            label="Office Phone"
            name="phone_number_office"
            register={register}
            error={errors.phone_number_office?.message}
          />
          <div className="flex gap-4">
            <TextInput label="Username" name="username" register={register} error={errors.username?.message} />
            <TextInput
              type="password"
              label="Password"
              name="password"
              register={register}
              error={errors.password?.message}
            />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button varient="secondary" onClick={handleModalClose}>
              Cancel
            </Button>
            <Button type="submit" varient="primary" disabled={isAddingDoctor || isImageUploading}>
              {isAddingDoctor ? "Adding Doctor..." : "Add Doctor"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteConfirmModal} onClose={() => setDeleteConfirmModal(false)} title="Delete Doctors" size="md">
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
            Delete {selectedDoctorIds.length} Doctor{selectedDoctorIds.length > 1 ? "s" : ""}
          </h3>
          <p className="text-sm text-gray-500 mb-6">
            You are about to delete {selectedDoctorIds.length} doctor{selectedDoctorIds.length > 1 ? "s" : ""}. Their
            data will need to be reassigned to another doctor before deletion.
          </p>
          <div className="flex justify-center gap-4">
            <Button varient="secondary" onClick={() => setDeleteConfirmModal(false)}>
              Cancel
            </Button>
            <Button varient="danger" onClick={handleDeleteClick}>
              Continue to Reassignment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Doctor Reassignment Modal */}
      <DoctorReassignmentModal
        isOpen={reassignmentModal}
        onClose={() => {
          setReassignmentModal(false);
          setSelectedDoctorIds([]);
          setSelectedReassignDoctor(null);
        }}
        onConfirm={handleReassignmentConfirm}
        selectedDoctorIds={selectedDoctorIds}
        selectedReassignDoctor={selectedReassignDoctor}
        setSelectedReassignDoctor={setSelectedReassignDoctor}
        isLoading={isDeleting || isReassigning}
      />

      {/* Top Menu + Table */}
      <TopMenu
        deleteModal={deleteConfirmModal}
        selectedCount={selectedDoctorIds.length}
        setDeleteModal={setDeleteConfirmModal}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onDeleteSelected={() => setDeleteConfirmModal(true)}
        limitCount={limitCount}
        setLimitCount={setLimitCount}
        role={role}
      />
      <DashedHr />
      <TableTitle />

      {/* Doctor List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <p>Loading doctors...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : filteredAndLimitedDoctors.length > 0 ? (
          filteredAndLimitedDoctors.map((doc) => {
            const doctorDevices = devices.filter((d) => doc.device_ids?.includes(d.id));

            // Fix profile photo format
            const fixProfilePhoto = (photo) => {
              if (!photo || photo === "None") return null;

              // If it already has proper data URI format
              if (photo.startsWith("data:image/")) {
                return photo;
              }

              // If it's malformed like 'dataimage/jpegbase64...'
              if (photo.startsWith("dataimage/")) {
                // Extract just the base64 part and reformat
                const base64Part = photo.substring(photo.indexOf("/9j/"));
                return `data:image/jpeg;base64,${base64Part}`;
              }

              // If it's just base64 string starting with /9j/ or similar
              if (photo.startsWith("/9j/") || photo.startsWith("iVBORw") || photo.startsWith("UklGR")) {
                return `data:image/jpeg;base64,${photo}`;
              }

              // If it starts with base64 data but missing data: prefix
              if (photo.includes("base64,")) {
                return `data:image/jpeg;${photo}`;
              }

              return photo; // fallback to original
            };

            const profilePhoto = fixProfilePhoto(doc.profile_photo || doc.profile);

            return (
              <Doctor
                key={doc.doctor_id}
                id={doc.doctor_id}
                name={`${doc.name} ${doc.lastname}`}
                profile={profilePhoto}
                devices={doctorDevices}
                patient={doc.patients_count || 0}
                usage={doc.allocated_minutes > 0 ? ((doc.used_minutes / doc.allocated_minutes) * 100).toFixed(1) : 0}
                canceledPatient={doc.canceledPatients || 0}
                isChecked={selectedDoctorIds.includes(doc.doctor_id)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${doc.doctor_id}`}
                onDelete={handleIndividualDelete}
                isLoadingDelete={isDeleting && selectedDoctorIds.includes(doc.doctor_id)}
              />
            );
          })
        ) : searchTerm ? (
          <p className="text-gray-500 text-center">No doctors found matching "{searchTerm}".</p>
        ) : (
          <p className="text-gray-500 text-center">No doctors available.</p>
        )}
      </div>
    </section>
  );
}
