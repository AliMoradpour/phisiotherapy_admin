import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctor, updateDoctor } from "../../../redux/slices/adminSlice";
import Button from "../../../UI/Button";
import TextInput from "../../../UI/TextInput";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const schema = yup.object({
  name: yup.string().required("First name is required"),
  lastname: yup.string().required("Last name is required"),
  social_security_number: yup.string().required("SSN is required"),
  specialization: yup.string().required("Specialization is required"),
  phone_number_office: yup.string().required("Office phone is required"),
  username: yup.string().required("Username is required"),
  password: yup.string().required("Password is required"),
});

export default function DoctorProfile() {
  const { doctorId } = useParams();
  const dispatch = useDispatch();
  const { singleDoctor, isLoading, error } = useSelector((state) => state.admin);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (doctorId) dispatch(fetchDoctor(doctorId));
  }, [dispatch, doctorId]);

  useEffect(() => {
    if (singleDoctor) {
      reset({
        name: singleDoctor.name || "",
        lastname: singleDoctor.lastname || "",
        social_security_number: singleDoctor.social_security_number || "",
        specialization: singleDoctor.specialization || "",
        phone_number_office: singleDoctor.phone_number_office || "",
        username: singleDoctor.username || "",
        password: "", // Always empty for security
      });
      setPreviewUrl(singleDoctor.profile_photo || "/assets/doctorProfile.jpg");
    }
  }, [singleDoctor, reset]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedFile(null);
    setPreviewUrl(singleDoctor?.profile_photo || "/assets/doctorProfile.jpg");
  };

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      const formData = new FormData();
      
      // Append form fields
      Object.keys(data).forEach((key) => {
        if (data[key] !== "") {
          formData.append(key, data[key]);
        }
      });

      // Append profile photo if selected
      if (selectedFile) {
        formData.append("profile_photo", selectedFile);
      }

      await dispatch(updateDoctor({ doctorId, formData })).unwrap();
      alert("Doctor updated successfully!");
      setIsEditing(false);
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      alert("Error updating doctor: " + (err.message || "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <p>Loading doctor...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!singleDoctor) return <p>No doctor found</p>;

  return (
    <section className="mx-8">
      <div className="flex justify-end gap-2">
        {isEditing && (
          <Button varient="secondary" onClick={handleCancel}>
            Cancel
          </Button>
        )}
        <Button
          varient="primary"
          onClick={isEditing ? handleSubmit(onSubmit) : () => setIsEditing(true)}
          disabled={saving}
        >
          {isEditing ? (saving ? "Saving..." : "Save Changes") : "Edit Doctor"}
        </Button>
      </div>

      <div className="flex items-center gap-10 max-w-3xl mt-6">
        <div className="relative">
          <img
            src={previewUrl}
            alt="doctor profile"
            className="w-50 h-50 object-cover rounded-xl"
          />
          {isEditing && (
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">
                Profile Photo
              </label>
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
              <p className="mt-1 text-sm text-gray-500">
                PNG, JPG up to 10MB
              </p>
            </div>
          )}
        </div>

        <div className="w-1/2 space-y-6">
          {isEditing ? (
            <>
              <TextInput 
                label="First Name" 
                name="name" 
                register={register} 
                error={errors.name?.message} 
              />
              <TextInput 
                label="Last Name" 
                name="lastname" 
                register={register} 
                error={errors.lastname?.message} 
              />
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
              <TextInput 
                label="Username" 
                name="username" 
                register={register} 
                error={errors.username?.message} 
              />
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
              <p>📞 Office Phone: {singleDoctor.phone_number_office}</p>
              <p>👤 Username: {singleDoctor.username}</p>
              <p>🩺 Specialization: {singleDoctor.specialization}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}