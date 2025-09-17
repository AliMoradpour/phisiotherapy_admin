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
import Textarea from "../../UI/Textarea";
import TableTitle from "../../UI/TableTitle";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllPatients } from "../../redux/slices/doctorSlice";
import fixProfilePhoto from "../../hooks/usePhotoFormat";

const schema = yup.object({
  age: yup
    .number()
    .typeError("Age must be a number")
    .positive("Age must be positive")
    .integer("Age must be an integer")
    .min(1, "Age must be at least 1")
    .max(120, "Age seems too high"),
  phoneNumber: yup.string().matches(/^(\+98|0)?9\d{9}$/, "Phone number is not valid"),
  fullName: yup.string().required("Name Is Required").min(5, "Name must be at least 5 characters"),
  patientNumber: yup
    .number()
    .typeError("Patient number must be a number")
    .required("Patient Number Is Required")
    .positive("Patient number must be positive")
    .integer("Patient number must be an integer")
    .max(250, "Patient number cannot exceed 250"),
  disease: yup.string().required("Disease is Required").min(3, "Disease name must be at least 3 characters"),
  password: yup.string().required("Password Is Required").min(8, "Password must be at least 8 characters"),
  information: yup.string().max(500, "Information cannot exceed 500 characters"),
  profileImage: yup.string(),
});

export default function Patients() {
  const dispatch = useDispatch();
  const { patients, isLoading, error } = useSelector((state) => state.doctor);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [addPatient, setAddPatient] = useState(false);
  const [deletePatModal, setDeletePatModal] = useState(false);
  const [selectedPatientIds, setSelectedPatientIds] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const [isImageUploading, setIsImageUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchAllPatients());
  }, [dispatch]);

  const handlePatientCheck = (patientId) => {
    setSelectedPatientIds((prevIds) => {
      if (prevIds.includes(patientId)) {
        return prevIds.filter((id) => id !== patientId);
      } else {
        return [...prevIds, patientId];
      }
    });
  };

  const selectedPatCount = selectedPatientIds.length;

  // Handle image selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB");
      return;
    }

    setIsImageUploading(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      setProfileImage(base64);
      setValue("profileImage", base64);
      setIsImageUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data) => {
    console.log("Form Data: ", data);
    // Reset form and close modal on success
    reset();
    setProfileImage(null);
    setAddPatient(false);
  };

  const handleModalClose = () => {
    reset();
    setProfileImage(null);
    setAddPatient(false);
  };

  const renderPatientsContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-32 text-gray-500">
          <p>Patients loading ...</p>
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

    if (patients && patients.length > 0) {
      return patients.map((pat) => (
        <Patient
          key={pat.patient_id}
          name={pat.name + " " + pat.lastname}
          imgSrc={fixProfilePhoto(pat.profile_image)}
          isCanceled={pat.isCanceled}
          lastApp={pat.lastAppoinment}
          age={pat.age}
          location={pat.location}
          pain={pat.pain}
          isChecked={selectedPatientIds.includes(pat.patient_id)}
          handleCheck={() => handlePatientCheck(pat.patient_id)}
          patUrl={`/patients/${pat.name.replace(" ", "-")}`}
        />
      ));
    }

    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <p>There is No Patient Available!</p>
      </div>
    );
  };

  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* add patient */}
      <div className="flex justify-end flex-shrink-0">
        <Modal open={addPatient} onClose={handleModalClose} title="Add New Patient" size="lg">
          <form className="px-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Top Section */}
            <div className="flex items-center justify-center gap-6">
              {/* Profile Image Upload */}
              <div className="w-30 h-28 border-2 border-black/40 rounded-2xl flex flex-col items-center justify-end cursor-pointer relative overflow-hidden">
                {profileImage ? (
                  <img src={profileImage} alt="Profile preview" className="w-full h-full object-cover rounded-2xl" />
                ) : (
                  <>
                    {isImageUploading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                      </div>
                    ) : (
                      <>
                        <svg width="43" height="42" viewBox="0 0 43 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="0.552979" y="0.188477" width="41.5371" height="41.5371" rx="5" fill="#121212" />
                          <path
                            d="M21.3229 11.0674V30.847M31.2127 20.9572H11.4331"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <label htmlFor="profile" className="text-gray-400 text-xs mb-2 mt-4">
                          Profile Image
                        </label>
                      </>
                    )}
                  </>
                )}
                <input id="profile" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
              </div>

              {/* Input fields */}
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center justify-center gap-4">
                  <TextInput label={"Age"} name="age" register={register} error={errors.age} />
                  <TextInput label={"Phone Number"} name="phoneNumber" register={register} error={errors.phoneNumber} />
                </div>
                <div className="flex flex-col items-center justify-center gap-4">
                  <TextInput label={"Full Name"} name="fullName" register={register} error={errors.fullName} />
                  <TextInput
                    label={"Patient Number"}
                    name="patientNumber"
                    register={register}
                    error={errors.patientNumber}
                  />
                </div>
              </div>
            </div>

            <DashedHr className="my-4" />

            {/* Information Box */}
            <div className="flex justify-between items-center">
              <div className="space-y-8">
                <TextInput label={"Disease"} name="disease" register={register} error={errors.disease} />
                <TextInput
                  label={"Password"}
                  name="password"
                  register={register}
                  type="password"
                  error={errors.password}
                />
              </div>
              <Textarea label="Information" name="information" register={register} error={errors.information} />
            </div>
            <Button type="submit" varient="primary" className="ml-auto mt-8 flex items-center gap-2">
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
            </Button>
          </form>
        </Modal>

        <Button varient="primary" className="flex items-center gap-1" onClick={() => setAddPatient(true)}>
          <svg width="20" height="20" viewBox="0 0 25 26" fill="none" xmlns="http://www.w3.org/2000/svg">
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
          <span className="hidden sm:inline">Add Patient</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      <div className="flex-shrink-0">
        <TopMenu selectedCount={selectedPatCount} deleteModal={deletePatModal} setDeleteModal={setDeletePatModal} />
      </div>

      <div className="flex-shrink-0">
        <DashedHr />
      </div>

      <div className="flex-shrink-0">
        <TableTitle />
      </div>

      {/* Scrollable patients list container with proper height calculation */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 pb-20">{renderPatientsContent()}</div>
      </div>
    </section>
  );
}
