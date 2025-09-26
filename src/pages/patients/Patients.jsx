import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Patient from "../../components/Patient";
import TextInput from "../../UI/TextInput";
import TableTitle from "../../UI/TableTitle";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllPatients, addPatient } from "../../redux/slices/doctorSlice";
import fixProfilePhoto from "../../hooks/usePhotoFormat";
import SelectInput from "../../UI/SelectInput";
import { toast } from "react-toastify";

// --- Image Upload Component ---
const ImageUpload = ({ onImageChange, currentImage, error, onUploadProgress }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setPreview(currentImage || null);
  }, [currentImage]);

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
    if (onUploadProgress) onUploadProgress(true);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            if (onUploadProgress) onUploadProgress(false);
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
      if (onImageChange) onImageChange(base64);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setPreview(null);
    setUploadProgress(0);
    setIsUploading(false);
    if (onImageChange) onImageChange("");
    if (onUploadProgress) onUploadProgress(false);
  };

  return (
    <div className="flex flex-col items-center">
      {preview ? (
        <div className="relative">
          <div className="w-32 h-32 rounded-xl border-2 border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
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
          className={`w-32 h-32 rounded-xl border-2 border-dashed transition-colors ${
            dragActive ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400"
          } bg-gray-50 flex flex-col items-center justify-center cursor-pointer`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById("profileUpload").click()}>
          <input id="profileUpload" type="file" accept="image/*" onChange={handleChange} className="hidden" />

          <svg width="40" height="40" viewBox="0 0 43 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0.552979" y="0.188477" width="41.5371" height="41.5371" rx="5" fill="#121212" />
            <path
              d="M21.3229 11.0674V30.847M31.2127 20.9572H11.4331"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-gray-400 text-xs mt-2">Upload Image</p>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

// --- Validation Schema ---
const schema = yup.object({
  name: yup.string().required("First name is required").min(2, "First name must be at least 2 characters"),
  lastname: yup.string().required("Last name is required").min(2, "Last name must be at least 2 characters"),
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
  address: yup.string().required("Address is required").min(5, "Address must be at least 5 characters"),
  gender: yup.string().required("Gender is required").oneOf(["male", "female"], "Invalid gender selected"),
  disease: yup.string().required("Disease is required").min(3, "Disease name must be at least 3 characters"),
  insurance: yup.string().required("Insurance is required").min(3, "Insurance must be at least 3 characters"),
  policy_number: yup.string().required("Policy number is required").matches(/^\d+$/, "Policy number must be numeric"),
  problem: yup.string().required("Please select a problem"),
  profile_image: yup.string().optional(),
});

export default function Patients() {
  const dispatch = useDispatch();
  const { patients = [], isLoading, error } = useSelector((state) => state.doctor);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Modal and selection states
  const [addPatientModal, setAddPatientModal] = useState(false);
  const [deletePatModal, setDeletePatModal] = useState(false);
  const [selectedPatientIds, setSelectedPatientIds] = useState([]);
  const [profileImage, setProfileImage] = useState("");
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [isAddingPatient, setIsAddingPatient] = useState(false);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFilter, setSearchFilter] = useState("all");
  const [limitCount, setLimitCount] = useState(50);

  useEffect(() => {
    dispatch(fetchAllPatients());
  }, [dispatch]);

  const handlePatientCheck = (patientId) => {
    setSelectedPatientIds((prevIds) =>
      prevIds.includes(patientId) ? prevIds.filter((id) => id !== patientId) : [...prevIds, patientId]
    );
  };

  const selectedPatCount = selectedPatientIds?.length || 0;

  const handleImageChange = (base64Image) => {
    setProfileImage(base64Image);
    setValue("profile_image", base64Image);
  };

  const handleImageUploadProgress = (isUploading) => {
    setIsImageUploading(isUploading);
  };

  const onSubmit = async (data) => {
    setIsAddingPatient(true);

    // If image is a data URL, convert to base64 string only
    if (data.profile_image && data.profile_image.startsWith("data:")) {
      data.profile_image = data.profile_image.split(",")[1];
    }

    try {
      await dispatch(addPatient(data)).unwrap();
      toast.success("Patient added Successfully");
    } catch (error) {
      toast.error(error?.message || "Failed to add patient");
    } finally {
      reset();
      setProfileImage("");
      setIsImageUploading(false);
      setIsAddingPatient(false);
      setAddPatientModal(false);
    }
  };

  const handleModalClose = () => {
    reset();
    setProfileImage("");
    setIsImageUploading(false);
    setAddPatientModal(false);
  };

  // Enhanced search functionality
  const filterPatients = (patientsArr, searchTermStr, searchFilterStr) => {
    if (!searchTermStr) return patientsArr;

    const searchLower = searchTermStr.toLowerCase();

    return patientsArr.filter((patient) => {
      switch (searchFilterStr) {
        case "name":
          const fullName = `${patient.name || ""} ${patient.lastname || ""}`.toLowerCase();
          return fullName.includes(searchLower);

        case "disease":
          return patient.disease?.toLowerCase().includes(searchLower);

        case "insurance":
          return patient.insurance?.toLowerCase().includes(searchLower);

        case "ssn":
          return patient.social_security_number?.includes(searchTermStr);

        case "age":
          return patient.age?.toString().includes(searchTermStr);

        case "all":
        default:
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
            ssn.includes(searchTermStr) ||
            age.includes(searchTermStr) ||
            address.includes(searchLower)
          );
      }
    });
  };

  const filteredAndLimitedPatients = filterPatients(patients, searchTerm, searchFilter).slice(0, limitCount);

  const handleDeleteSelected = () => {
    // Implement actual delete logic here if needed
    setSelectedPatientIds([]);
    setDeletePatModal(false);
  };

  const renderPatientsContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-32 text-gray-500">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-500"></div>
            <p>Loading patients...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-32 text-red-500">
          <p>Error loading patients: {error}</p>
        </div>
      );
    }

    if (filteredAndLimitedPatients && filteredAndLimitedPatients.length > 0) {
      return filteredAndLimitedPatients.map((pat) => (
        <Patient
          key={pat.patient_id}
          id={pat.patient_id}
          name={pat.name + " " + pat.lastname}
          imgSrc={fixProfilePhoto(pat.profile_image)}
          isCanceled={pat.isCanceled}
          lastApp={pat.lastAppoinment}
          age={pat.age}
          location={pat.location}
          pain={pat.pain}
          isChecked={selectedPatientIds.includes(pat.patient_id)}
          handleCheck={() => handlePatientCheck(pat.patient_id)}
          patUrl={`/patients/${pat.patient_id}`}
        />
      ));
    }

    if (searchTerm && patients?.length > 0) {
      return (
        <div className="flex flex-col items-center justify-center h-32 text-gray-500">
          <svg className="w-12 h-12 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <p>No patients found matching "{searchTerm}"</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filter</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-32 text-gray-500">
        <svg className="w-12 h-12 mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
        <p>No patients available</p>
        <p className="text-sm text-gray-400 mt-1">Add your first patient to get started</p>
      </div>
    );
  };

  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Add Patient Modal */}
      <Modal open={addPatientModal} onClose={handleModalClose} title="Add New Patient" size="lg">
        <form className="px-6 py-4 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Top Section */}
          <div className="grid grid-cols-3 gap-6 items-start">
            {/* Profile Image Upload */}
            <ImageUpload
              onImageChange={handleImageChange}
              currentImage={profileImage}
              error={errors.profile_image?.message}
              onUploadProgress={handleImageUploadProgress}
            />

            {/* Input Fields */}
            <div className="col-span-2 grid grid-cols-2 gap-4">
              <TextInput label="Name" name="name" register={register} error={errors.name} />
              <TextInput label="Last Name" name="lastname" register={register} error={errors.lastname} />
              <TextInput
                label="Social Security Number"
                name="social_security_number"
                register={register}
                error={errors.social_security_number}
              />
              <TextInput label="Age" name="age" register={register} error={errors.age} />
              <TextInput label="Address" name="address" register={register} error={errors.address} />
              <SelectInput
                label="Gender"
                name="gender"
                register={register}
                error={errors.gender}
                className="border w-full p-1 rounded-sm"
                options={[
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                ]}
              />
            </div>
          </div>

          <DashedHr />

          {/* Information Box */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <TextInput label="Disease" name="disease" register={register} error={errors.disease} />
              <TextInput label="Insurance" name="insurance" register={register} error={errors.insurance} />
              <TextInput label="Policy Number" name="policy_number" register={register} error={errors.policy_number} />
            </div>
            <SelectInput
              label="Problem"
              name="problem"
              register={register}
              error={errors.problem}
              className="border w-full p-1 rounded-sm"
              options={[
                { value: "problem1", label: "Problem 1" },
                { value: "problem2", label: "Problem 2" },
                { value: "problem3", label: "Problem 3" },
                { value: "problem4", label: "Problem 4" },
                { value: "problem5", label: "Problem 5" },
              ]}
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <Button
              type="submit"
              varient="primary"
              className="mt-6 flex items-center gap-2"
              disabled={isAddingPatient || isImageUploading}>
              {isAddingPatient ? "Adding Patient..." : "Add Patient"}
              {!isAddingPatient && (
                <svg width="20" height="20" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M17.75 8.75L21.5 12.5M21.5 12.5L17.75 16.25M21.5 12.5H3.5"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <div className="flex justify-end">
        <Button
          varient="primary"
          onClick={() => setAddPatientModal(true)}
          className="inline-flex items-center justify-center gap-1">
          <svg width="25" height="26" viewBox="0 0 25 26" fill="none" xmlns="http://www.w3.org/2000/svg">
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
          Add Patient
        </Button>
      </div>

      {/* TopMenu with search functionality */}
      <div className="flex-shrink-0">
        <TopMenu
          selectedCount={selectedPatCount}
          selectedItems={selectedPatientIds || []}
          deleteModal={deletePatModal}
          setDeleteModal={setDeletePatModal}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onDeleteSelected={handleDeleteSelected}
          limitCount={limitCount}
          setLimitCount={setLimitCount}
        />
      </div>

      <div className="flex-shrink-0">
        <DashedHr />
      </div>

      <div className="flex-shrink-0">
        <TableTitle />
      </div>

      {/* Scrollable patients list container */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 pb-20">{renderPatientsContent()}</div>
      </div>
    </section>
  );
}
