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
  password: yup.string(), // optional for update
  profile_photo: yup.string().url("Must be a valid URL"),
});

export default function DoctorProfile() {
  const { doctorId } = useParams();
  const dispatch = useDispatch();

  const { singleDoctor, isLoading, error } = useSelector((state) => state.admin);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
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

  // Fetch doctor on mount
  useEffect(() => {
    if (doctorId) {
      dispatch(fetchDoctor(doctorId));
    }
  }, [dispatch, doctorId]);

  // Sync form with fetched doctor
  useEffect(() => {
    if (singleDoctor) {
      reset({
        name: singleDoctor.name || "",
        lastname: singleDoctor.lastname || "",
        social_security_number: singleDoctor.social_security_number || "",
        specialization: singleDoctor.specialization || "",
        phone_number_office: singleDoctor.phone_number_office || "",
        username: singleDoctor.username || "",
        password: "",
        profile_photo: singleDoctor.profile_photo || "",
      });
    }
  }, [singleDoctor, reset]);

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      await dispatch(updateDoctor({ doctorId, formData: data })).unwrap();
      alert("Doctor updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert(err || "Failed to update doctor");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <p>Loading doctor...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!singleDoctor) return <p>No doctor found</p>;

  return (
    <section className="mx-8">
      <div className="flex justify-end flex-shrink-0 gap-2">
        {isEditing && (
          <Button varient="secondary" onClick={() => setIsEditing(false)}>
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
        <div>
          <img
            src={singleDoctor.profile_photo || "/assets/doctorProfile.jpg"}
            alt="doctor profile"
            className="w-50 h-50 object-cover rounded-xl"
          />
        </div>

        <div className="w-1/2 space-y-8">
          {isEditing ? (
            <>
              <TextInput label="First Name" name="name" register={register} error={errors.name?.message} />
              <TextInput label="Last Name" name="lastname" register={register} error={errors.lastname?.message} />
              <TextInput label="Social Security Number" name="ssn" register={register} error={errors.social_security_number?.message} />
              <TextInput label="Specialization" name="" register={register} error={errors.specialization?.message} />
              <TextInput label="Office Phone" name="" register={register} error={errors.phone_number_office?.message} />
              <TextInput label="Username" name="" register={register} error={errors.username?.message} />
              <TextInput label="Password" type="password" name="" register={register} error={errors.password?.message} />
              <TextInput label="Profile Photo URL" name="" register={register} error={errors.profile_photo?.message} />
            </>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-black">
                Dr. {singleDoctor.name} {singleDoctor.lastname}
              </h2>
              <p>📞 {singleDoctor.phone_number_office}</p>
              <p>👤 {singleDoctor.username}</p>
              <p>🩺 {singleDoctor.specialization}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
