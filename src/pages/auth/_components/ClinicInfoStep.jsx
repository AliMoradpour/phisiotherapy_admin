import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import TextInput from "../../../UI/TextInput";
import { Link } from "react-router-dom";

const clinicInfoSchema = yup.object({
  name: yup.string().required("Clinic name is required"),
  owner: yup.string().required("Owner name is required"),
  address: yup.string().required("Address is required"),
  phone_number: yup.string().required("Phone number is required"),
  email: yup.string().email("Invalid email format").required("Email is required"),
  website: yup
    .string()
    .transform((value) => {
      // Convert empty string to undefined so it's treated as not provided
      return value === "" ? undefined : value;
    })
    .url("Please enter a valid URL (e.g., https://example.com)")
    .optional()
    .nullable(),
  license_number: yup.string().required("License number is required"),
});

export default function ClinicInfoStep({ onNext, defaultValues }) {
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(clinicInfoSchema),
    defaultValues: defaultValues || {},
  });

  const onSubmit = (data) => {
    onNext(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-8" id="clinic-info-form">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Clinic Information</h3>
        </div>

        <TextInput label="Clinic Name" name="name" register={register} error={errors.name} />
        <TextInput label="Owner Name" name="owner" register={register} error={errors.owner} />

        <div className="md:col-span-2">
          <TextInput label="Address" name="address" register={register} error={errors.address} />
        </div>

        <TextInput
          label="Phone Number"
          name="phone_number"
          type="tel"
          register={register}
          error={errors.phone_number}
        />
        <TextInput label="Email" name="email" type="email" register={register} error={errors.email} />
        <TextInput label="Website" name="website" type="url" register={register} error={errors.website} />
        <TextInput label="License Number" name="license_number" register={register} error={errors.license_number} />

        <div className="md:col-span-2 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?
            <Link to="/auth" className="text-blue-600 hover:text-blue-700 font-medium">
              Login here
            </Link>
          </p>
        </div>
      </div>

      <p className="text-xs text-center text-gray-500 mt-6 -mb-4">
        Powered By <span className="font-bold">Partotap Rayan</span>
      </p>
    </form>
  );
}
