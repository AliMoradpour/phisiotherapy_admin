import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import TextInput from "../../../UI/TextInput";
import { Link } from "react-router-dom";

const adminCredentialsSchema = yup.object({
  admin_username: yup.string().min(3, "Username must be at least 3 characters").required("Admin username is required"),
  admin_password: yup.string().min(8, "Password must be at least 8 characters").required("Admin password is required"),
  confirm_password: yup
    .string()
    .oneOf([yup.ref("admin_password"), null], "Passwords must match")
    .required("Please confirm password"),
});

export default function AdminCredentialsStep({ onSubmit, error }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(adminCredentialsSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-8" id="admin-credentials-form">
      <div className="grid grid-cols-1 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Admin Account</h3>
        </div>

        <TextInput label="Admin Username" name="admin_username" register={register} error={errors.admin_username} />

        {/* Admin Password with Toggle */}
        <div className="space-y-2">
          <div className="relative w-full">
            <div
              className={`relative border p-1.5 max-w-md rounded-lg ${
                errors.admin_password ? "border-red-500" : "border-black"
              }`}>
              <label htmlFor="admin_password" className="absolute -top-2 left-3 bg-white px-1 text-xs">
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin_password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter admin password"
                  {...register("admin_password")}
                  className="w-full h-full border-none outline-none text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 hover:bg-gray-200 p-1.5 rounded-full transition-colors cursor-pointer">
                  {showPassword ? <EyeIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
            {errors.admin_password && (
              <span className="text-red-500 text-xs mt-1 block">&#x2022; {errors.admin_password.message}</span>
            )}
          </div>
        </div>

        {/* Confirm Password with Toggle */}
        <div className="space-y-2">
          <div className="relative w-full">
            <div
              className={`relative border p-1.5 max-w-md rounded-lg ${
                errors.confirm_password ? "border-red-500" : "border-black"
              }`}>
              <label htmlFor="confirm_password" className="absolute -top-2 left-3 bg-white px-1 text-xs">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Enter confirm password"
                  {...register("confirm_password")}
                  className="w-full h-full border-none outline-none text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 hover:bg-gray-200 p-1.5 rounded-full transition-colors cursor-pointer">
                  {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
                </button>
              </div>
            </div>
            {errors.confirm_password && (
              <span className="text-red-500 text-xs mt-1 block">&#x2022; {errors.confirm_password.message}</span>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && <div className="bg-red-100 border border-red-300 rounded-lg p-3 text-red-700 text-sm">{error}</div>}

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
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

// Eye Icon Component
function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M30.1041 12.9625C26.8316 7.81996 22.0433 4.85913 16.9999 4.85913C14.4783 4.85913 12.0274 5.5958 9.78908 6.96996C7.55075 8.3583 5.53909 10.3841 3.89575 12.9625C2.47909 15.1866 2.47909 18.7991 3.89575 21.0233C7.16825 26.18 11.9566 29.1266 16.9999 29.1266C19.5216 29.1266 21.9724 28.39 24.2108 27.0158C26.4491 25.6275 28.4608 23.6016 30.1041 21.0233C31.5208 18.8133 31.5208 15.1866 30.1041 12.9625ZM16.9999 22.7233C13.8266 22.7233 11.2766 20.1591 11.2766 17C11.2766 13.8408 13.8266 11.2766 16.9999 11.2766C20.1733 11.2766 22.7233 13.8408 22.7233 17C22.7233 20.1591 20.1733 22.7233 16.9999 22.7233Z"
        fill="#171717"
      />
      <path
        d="M16.9999 12.9482C14.7757 12.9482 12.9624 14.7616 12.9624 16.9999C12.9624 19.2241 14.7757 21.0374 16.9999 21.0374C19.2241 21.0374 21.0516 19.2241 21.0516 16.9999C21.0516 14.7757 19.2241 12.9482 16.9999 12.9482Z"
        fill="#171717"
      />
    </svg>
  );
}

// Eye Off Icon Component
function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M30.1325 13.005C29.7216 12.3533 29.2825 11.7442 28.8291 11.1775C28.305 10.5117 27.3133 10.455 26.7183 11.05L22.4683 15.3C22.78 16.235 22.8366 17.3117 22.5533 18.4308C22.0575 20.4283 20.4425 22.0433 18.445 22.5392C17.3258 22.8225 16.2491 22.7658 15.3141 22.4542C15.3141 22.4542 13.2883 24.48 11.8291 25.9392C11.1208 26.6475 11.3475 27.8942 12.2966 28.2625C13.8125 28.8433 15.385 29.1408 17 29.1408C19.5216 29.1408 21.9725 28.4042 24.2108 27.03C26.4916 25.6133 28.5458 23.5308 30.2033 20.8817C31.5491 18.7425 31.4783 15.1442 30.1325 13.005Z"
        fill="#171717"
      />
      <path
        d="M19.8616 14.1382L14.1382 19.8616C13.4157 19.1249 12.9482 18.1049 12.9482 16.9999C12.9482 14.7757 14.7616 12.9482 16.9999 12.9482C18.1049 12.9482 19.1249 13.4157 19.8616 14.1382Z"
        fill="#171717"
      />
      <path
        d="M25.8541 8.1458L21.0516 12.9483C20.0174 11.9 18.5866 11.2766 16.9999 11.2766C13.8266 11.2766 11.2766 13.8408 11.2766 17C11.2766 18.5866 11.9141 20.0175 12.9483 21.0516L8.15992 25.8541H8.14575C6.57325 24.5791 5.12825 22.95 3.89575 21.0233C2.47909 18.7991 2.47909 15.1866 3.89575 12.9625C5.53909 10.3841 7.55075 8.3583 9.78908 6.96996C12.0274 5.60996 14.4783 4.85913 16.9999 4.85913C20.1591 4.85913 23.2191 6.0208 25.8541 8.1458Z"
        fill="#171717"
      />
      <path
        d="M21.0518 17.0001C21.0518 19.2243 19.2384 21.0518 17.0001 21.0518C16.9151 21.0518 16.8443 21.0518 16.7593 21.0234L21.0234 16.7593C21.0518 16.8443 21.0518 16.9151 21.0518 17.0001Z"
        fill="#171717"
      />
      <path
        d="M30.8407 3.15908C30.4158 2.73408 29.7216 2.73408 29.2966 3.15908L3.15908 29.3108C2.73408 29.7358 2.73408 30.4299 3.15908 30.8549C3.37158 31.0533 3.64075 31.1666 3.92408 31.1666C4.20742 31.1666 4.47658 31.0533 4.68908 30.8408L30.8407 4.68908C31.2799 4.26408 31.2799 3.58408 30.8407 3.15908Z"
        fill="#171717"
      />
    </svg>
  );
}
