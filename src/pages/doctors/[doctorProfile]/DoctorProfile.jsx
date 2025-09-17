import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctor, updateDoctor } from "../../../redux/slices/adminSlice";
import Button from "../../../UI/Button";
import TextInput from "../../../UI/TextInput";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";

// --- Validation schema ---
const schema = yup.object({
  name: yup.string().required("First name is required"),
  lastname: yup.string().required("Last name is required"),
  social_security_number: yup.string().required("SSN is required"),
  specialization: yup.string().required("Specialization is required"),
  phone_number_office: yup.string().required("Office phone is required"),
  username: yup.string().required("Username is required"),
  password: yup.string(), // optional
});

export default function DoctorProfile() {
  const { doctorId } = useParams();
  const dispatch = useDispatch();
  const { singleDoctor, isLoading, error } = useSelector((state) => state.admin);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null); // Base64 string
  const [previewUrl, setPreviewUrl] = useState("/assets/doctorProfile.jpg");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Fix profile photo format function
  const fixProfilePhoto = (photo) => {
    if (!photo || photo === "None") return "/assets/doctorProfile.jpg";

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

  // --- Fetch doctor on mount ---
  useEffect(() => {
    if (doctorId) dispatch(fetchDoctor(doctorId));
  }, [dispatch, doctorId]);

  // --- Reset form when singleDoctor changes ---
  useEffect(() => {
    if (singleDoctor) {
      reset({
        name: singleDoctor.name || "",
        lastname: singleDoctor.lastname || "",
        social_security_number: singleDoctor.social_security_number || "",
        specialization: singleDoctor.specialization || "",
        phone_number_office: singleDoctor.phone_number_office || "",
        username: singleDoctor.username || "",
        password: "", // always empty
      });

      const fixedProfilePhoto = fixProfilePhoto(singleDoctor.profile_photo);

      setPreviewUrl(fixedProfilePhoto);
      setSelectedFile(null);
      setErrorMessage(""); // Clear any previous API errors on successful data load
    }
  }, [singleDoctor, reset]);

  // --- Handle file input (convert to Base64) ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert("Image size should be less than 10MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        let base64 = reader.result;

        if (base64 && !base64.startsWith("data:image/")) {
          const imageType = file.type || "image/jpeg";
          base64 = `data:${imageType};base64,${base64}`;
        }

        setPreviewUrl(base64);
        setSelectedFile(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Cancel editing ---
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedFile(null);
    setErrorMessage("");

    const fixedProfilePhoto = fixProfilePhoto(singleDoctor?.profile_photo);
    setPreviewUrl(fixedProfilePhoto);

    reset({
      name: singleDoctor.name || "",
      lastname: singleDoctor.lastname || "",
      social_security_number: singleDoctor.social_security_number || "",
      specialization: singleDoctor.specialization || "",
      phone_number_office: singleDoctor.phone_number_office || "",
      username: singleDoctor.username || "",
      password: "",
    });
  };

  // --- Submit updated doctor ---
  const onSubmit = async (data) => {
    try {
      setSaving(true);
      setErrorMessage("");

      const payload = { ...data };

      if (!payload.password) delete payload.password;

      if (selectedFile) {
        payload.profile_photo = selectedFile;
      }

      // The unwrap() method will throw an error if the thunk is rejected.
      await dispatch(updateDoctor({ doctorId, formData: payload })).unwrap();
      toast.success("Doctor updated successfully!");
      setIsEditing(false);
      setSelectedFile(null);

      dispatch(fetchDoctor(doctorId));
    } catch (err) {
      let apiError = "An unknown error occurred.";
      if (typeof err === "string") {
        apiError = err;
      } else if (err.message) {
        apiError = err.message;
      }

      setErrorMessage(apiError);
      toast.error(`Error updating doctor: ${apiError}`);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <p>Loading doctor...</p>;

  // Use the local errorMessage state, or the error from the Redux state
  const displayError = errorMessage || (error ? error : null);

  if (!singleDoctor) {
    return (
      <>
        {displayError && <p className="text-red-500">{displayError}</p>}
        <p>No doctor found</p>
      </>
    );
  }

  return (
    <section className="mx-8">
      {displayError && <p className="text-red-500 mb-4">{displayError}</p>}

      <div className="flex justify-end gap-2">
        {isEditing && (
          <Button varient="secondary" onClick={handleCancel}>
            Cancel
          </Button>
        )}
        <Button
          varient="primary"
          onClick={isEditing ? handleSubmit(onSubmit) : () => setIsEditing(true)}
          disabled={saving}>
          {isEditing ? (saving ? "Saving..." : "Save Changes") : "Edit Doctor"}
        </Button>
      </div>

      <div className="flex items-center gap-10 max-w-3xl mt-6">
        <div className="relative">
          <img src={previewUrl} alt="doctor profile" className="w-50 h-50 object-cover rounded-xl" />
          {isEditing && (
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Profile Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-medium
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100
                  file:cursor-pointer cursor-pointer"
              />
              <p className="mt-1 text-sm text-gray-500">PNG, JPG up to 10MB</p>
            </div>
          )}
        </div>

        <div className="w-1/2 space-y-6">
          {isEditing ? (
            <>
              <TextInput label="First Name" name="name" register={register} error={errors.name?.message} />
              <TextInput label="Last Name" name="lastname" register={register} error={errors.lastname?.message} />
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
              <TextInput label="Username" name="username" register={register} error={errors.username?.message} />
              <TextInput
                label="Password"
                name="password"
                register={register}
                error={errors.password?.message}
                type="password"
              />
            </>
          ) : (
            <div className="space-y-2">
              <h2 className="text-2xl font-black">
                Dr. {singleDoctor.name} {singleDoctor.lastname}
              </h2>
              <div className="flex gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-5 bg-black p-1 rounded-full fill-white">
                  <path
                    fillRule="evenodd"
                    d="M3 2.25a.75.75 0 0 0 0 1.5v16.5h-.75a.75.75 0 0 0 0 1.5H15v-18a.75.75 0 0 0 0-1.5H3ZM6.75 19.5v-2.25a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75ZM6 6.75A.75.75 0 0 1 6.75 6h.75a.75.75 0 0 1 0 1.5h-.75A.75.75 0 0 1 6 6.75ZM6.75 9a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75ZM6 12.75a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75ZM10.5 6a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Zm-.75 3.75A.75.75 0 0 1 10.5 9h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75ZM10.5 12a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75ZM16.5 6.75v15h5.25a.75.75 0 0 0 0-1.5H21v-12a.75.75 0 0 0 0-1.5h-4.5Zm1.5 4.5a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Zm.75 2.25a.75.75 0 0 0-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 0 0 .75-.75v-.008a.75.75 0 0 0-.75-.75h-.008ZM18 17.25a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Z"
                    clipRule="evenodd"
                  />
                </svg>
                <p>Office Phone: {singleDoctor.phone_number_office}</p>
              </div>
              <div className="flex gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-5 bg-black p-1 rounded-full fill-white">
                  <path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.233.96 10.088 10.088 0 0 0 5.06-1.01.75.75 0 0 0 .42-.643 4.875 4.875 0 0 0-6.957-4.611 8.586 8.586 0 0 1 1.71 5.157v.003Z" />
                </svg>
                <p>Username: {singleDoctor.username}</p>
              </div>
              <div className="flex gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-5 bg-black p-1 rounded-full fill-white">
                  <path
                    fillRule="evenodd"
                    d="M11.097 1.515a.75.75 0 0 1 .589.882L10.666 7.5h4.47l1.079-5.397a.75.75 0 1 1 1.47.294L16.665 7.5h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.2 6h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103h-4.47l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103H3.75a.75.75 0 0 1 0-1.5h3.885l1.2-6H5.25a.75.75 0 0 1 0-1.5h3.885l1.08-5.397a.75.75 0 0 1 .882-.588ZM10.365 9l-1.2 6h4.47l1.2-6h-4.47Z"
                    clipRule="evenodd"
                  />
                </svg>
                <p>Specialization: {singleDoctor.specialization}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
