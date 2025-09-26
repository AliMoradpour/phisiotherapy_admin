import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import Button from "../../../../UI/Button";
import TextInput from "../../../../UI/TextInput";
import Modal from "../../../../UI/Modal"; // <-- use your custom Modal
import { useSelector, useDispatch } from "react-redux";
import { Cake, Stethoscope, Check, Camera } from "lucide-react";
import { editPatient } from "../../../../redux/slices/doctorSlice";
import { toast } from "react-toastify";

export default function PatientInfo() {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const { patients, isLoading } = useSelector((state) => state.doctor);
  const patient = patients.find((p) => p.patient_id === Number(patientId));

  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [profileImage, setProfileImage] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm();

  useEffect(() => {
    if (patient) {
      setValue("name", patient.name);
      setValue("lastname", patient.lastname);
      setValue("date_of_birth", patient.date_of_birth);
      setValue("gender", patient.gender);
      setProfileImage(patient.profile_image || "");
      setImagePreview(
        patient.profile_image ? `data:image/jpeg;base64,${patient.profile_image}` : "/assets/patient.png"
      );
    }
  }, [patient, setValue]);

  if (!patient) {
    window.location.href = "/patients";
    return null;
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result.split(",")[1];
        setProfileImage(base64String);
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data) => {
    const patientData = {
      patient_id: patient.patient_id,
      name: data.name,
      lastname: data.lastname,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      profile_image: profileImage,
    };
    try {
      dispatch(editPatient(patientData));
      setIsEditing(false);
      toast.success(data.name + " is edited!");
    } catch (error) {
      toast.error("THERE IS SOMTHING WRONG !");
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    reset();
    setProfileImage(patient.profile_image || "");
    setImagePreview(patient.profile_image ? `data:image/jpeg;base64,${patient.profile_image}` : "/assets/patient.png");
  };

  const openEditModal = () => {
    setIsEditing(true);
    setValue("name", patient.name);
    setValue("lastname", patient.lastname);
    setValue("date_of_birth", patient.date_of_birth);
    setValue("gender", patient.gender);
    setProfileImage(patient.profile_image || "");
    setImagePreview(patient.profile_image ? `data:image/jpeg;base64,${patient.profile_image}` : "/assets/patient.png");
  };

  return (
    <section className="mx-4 sm:mx-6 lg:mx-8">
      {/* Edit Patient Button */}
      <div className="flex justify-end mb-8 sm:mb-12 lg:mb-16">
        <Button
          varient="primary"
          className="inline-flex items-center justify-center gap-1 text-sm sm:text-base"
          onClick={openEditModal}
          disabled={isLoading}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="sm:w-5 sm:h-5">
            <path
              d="M5.43278 13.9171L6.69478 10.7621C6.89592 10.2594 7.197 9.80289 7.57978 9.42006L14.4998 2.50206C14.8976 2.10423 15.4372 1.88074 15.9998 1.88074C16.5624 1.88074 17.102 2.10423 17.4998 2.50206C17.8976 2.89988 18.1211 3.43945 18.1211 4.00206C18.1211 4.56467 17.8976 5.10423 17.4998 5.50206L10.5798 12.4201C10.1968 12.8031 9.73978 13.1051 9.23678 13.3061L6.08278 14.5681C5.99191 14.6044 5.89237 14.6133 5.7965 14.5937C5.70062 14.574 5.61263 14.5266 5.54342 14.4574C5.47421 14.3882 5.42684 14.3002 5.40717 14.2043C5.3875 14.1085 5.39641 14.0089 5.43278 13.9181V13.9171Z"
              fill="white"
            />
            <path
              d="M3.5 5.75C3.5 5.06 4.06 4.5 4.75 4.5H10C10.1989 4.5 10.3897 4.42098 10.5303 4.28033C10.671 4.13968 10.75 3.94891 10.75 3.75C10.75 3.55109 10.671 3.36032 10.5303 3.21967C10.3897 3.07902 10.1989 3 10 3H4.75C4.02065 3 3.32118 3.28973 2.80546 3.80546C2.28973 4.32118 2 5.02065 2 5.75V15.25C2 15.9793 2.28973 16.6788 2.80546 17.1945C3.32118 17.7103 4.02065 18 4.75 18H14.25C14.9793 18 15.6788 17.7103 16.1945 17.1945C16.7103 16.6788 17 15.9793 17 15.25V10C17 9.80109 16.921 9.61032 16.7803 9.46967C16.6397 9.32902 16.4489 9.25 16.25 9.25C16.0511 9.25 15.8603 9.32902 15.7197 9.46967C15.579 9.61032 15.5 9.80109 15.5 10V15.25C15.5 15.94 14.94 16.5 14.25 16.5H4.75C4.06 16.5 3.5 15.94 3.5 15.25V5.75Z"
              fill="white"
            />
          </svg>
          <span className="hidden sm:inline">Edit Patient</span>
          <span className="sm:hidden">Edit</span>
        </Button>
      </div>

      {/* Edit Modal */}
      <Modal open={isEditing} onClose={handleCancel} title="Edit Patient" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {/* Profile Image Section */}
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32 rounded-full border overflow-hidden">
              <img src={imagePreview} alt="Patient Image" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center cursor-pointer hover:bg-opacity-70 transition-all">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Camera className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <TextInput
              label="First Name"
              name="name"
              register={register}
              error={errors.name}
              rules={{ required: "First name is required" }}
            />

            <TextInput
              label="Last Name"
              name="lastname"
              register={register}
              error={errors.lastname}
              rules={{ required: "Last name is required" }}
            />

            <TextInput
              label="Date of Birth"
              name="date_of_birth"
              type="date"
              register={register}
              error={errors.date_of_birth}
              rules={{ required: "Date of birth is required" }}
            />

            <div className="relative w-full">
              <div
                className={`relative border p-1.5 max-w-md rounded-lg ${
                  errors.gender ? "border-red-500" : "border-black"
                }`}>
                <label htmlFor="gender" className="absolute -top-2 left-3 bg-white px-1 text-xs">
                  Gender
                </label>
                <select
                  id="gender"
                  {...register("gender", { required: "Gender is required" })}
                  className="w-full h-full border-none outline-none text-sm pr-8">
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              {errors.gender && (
                <span className="text-red-500 text-xs mt-1 block">&#x2022; {errors.gender.message}</span>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" varient="secondary" onClick={handleCancel} disabled={isLoading} className="px-6">
              Cancel
            </Button>
            <Button
              type="submit"
              varient="primary"
              disabled={isLoading}
              className="px-6 inline-flex items-center gap-2">
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Save Changes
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
          <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 xl:w-40 xl:h-40 rounded-full border overflow-hidden flex-shrink-0 mx-auto sm:mx-0">
            <img
              src={patient?.profile_image ? `data:image/jpeg;base64,${patient.profile_image}` : "/assets/patient.png"}
              alt="Patient Image"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Patient Details */}
          <div className="space-y-2 sm:space-y-3 text-center sm:text-left w-full sm:w-auto">
            {/* Name and Gender */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
              <span
                className={`block rounded-full w-4 h-4 sm:w-5 sm:h-5 mx-auto sm:mx-0 flex-shrink-0 ${
                  patient.gender.toLowerCase() === "male" ? "bg-blue-200" : "bg-pink-200"
                }`}></span>
              <h2 className="font-bold text-xl sm:text-2xl lg:text-3xl break-words">
                {patient.name + " " + patient.lastname}
              </h2>
            </div>

            {/* Birth Date */}
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <div className="bg-black inline-flex p-1 rounded-full flex-shrink-0">
                <Cake className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <p className="text-sm sm:text-base text-gray-700">{patient.date_of_birth}</p>
            </div>

            {/* Doctor Name */}
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <div className="bg-black inline-flex p-1 rounded-full flex-shrink-0">
                <Stethoscope className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <p className="text-sm sm:text-base text-gray-700 break-words">{patient.doctor_name}</p>
            </div>
          </div>
        </div>

        {/* Last Session Section */}
        <div className="w-full lg:w-auto lg:min-w-[280px] xl:min-w-[320px]">
          <h4 className="font-bold text-lg sm:text-xl mb-2 sm:mb-3 text-center lg:text-left">Last Session:</h4>
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-3 sm:gap-4 bg-green-100 p-3 sm:p-4 rounded-lg">
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left lg:text-center xl:text-left">
              <p className="text-sm sm:text-base font-medium">Appointment</p>
              <p className="text-sm sm:text-base text-gray-700">18th khordad 1404</p>
            </div>
            <div className="flex-shrink-0">
              <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-yellow-200 flex items-center justify-center">
                <p className="font-bold text-sm sm:text-base">5</p>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
