import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerClinic, resetRegistration } from "../../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useMultiStepForm } from "../../hooks/useMultiStepForm";
import ProgressIndicator from "./_components/ProgressIndicator";
import ClinicInfoStep from "./_components/ClinicInfoStep";
import AdminCredentialsStep from "./_components/AdminCredentialsStep";
import Button from "../../UI/Button";

const TOTAL_STEPS = 2;

export default function Register() {
  const [step1Data, setStep1Data] = useState(null);

  const { currentStep, goToNextStep, goToPreviousStep, isFirstStep, isLastStep } = useMultiStepForm(TOTAL_STEPS);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { registration } = useSelector((state) => state.auth);
  const { isLoading, error } = registration;

  // Handle step 1 submission
  const handleClinicInfoSubmit = (data) => {
    console.log("Step 1 completed with data:", data); // Debug
    setStep1Data(data);
    goToNextStep();
  };

  // Handle step 2 submission (final submission)
  const handleAdminCredentialsSubmit = async (data) => {
    try {
      const { confirm_password, ...credentialsData } = data;

      const clinicData = {
        ...step1Data,
        ...credentialsData,
        plan_id: 1,
        amount_paid: 0,
      };

      console.log("Submitting registration with data:", clinicData); // Debug

      // Wait for the registration to complete
      const result = await dispatch(registerClinic(clinicData)).unwrap();

      console.log("Registration successful:", result); // Debug

      // Only show success and navigate if we reach here
      toast.success("Clinic registered successfully! Please login with your credentials.");
      dispatch(resetRegistration());

      // Delay navigation to show toast
      setTimeout(() => {
        navigate("/auth", { replace: true });
      }, 1500);
    } catch (err) {
      // Error is caught here, don't navigate
      console.error("Registration failed:", err); // Debug
      const errorMessage = typeof err === "string" ? err : "Registration failed. Please try again.";
      toast.error(errorMessage);
      // Stay on the form so user can correct errors
    }
  };

  // Handle form submission based on current step
  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (currentStep === 1) {
      // Trigger clinic info form submission
      const form = document.getElementById("clinic-info-form");
      if (form) {
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    } else if (currentStep === 2) {
      // Trigger admin credentials form submission
      const form = document.getElementById("admin-credentials-form");
      if (form) {
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative SVG */}
      <div className="absolute bottom-0 left-0 right-0 opacity-20 pointer-events-none">
        <svg width="1920" height="592" viewBox="0 0 1920 592" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g opacity="0.2" clipPath="url(#clip0_222_331)">
            <path
              d="M0.856934 247.292C52.1255 242.269 103.414 237.405 154.423 230.289C205.453 223.352 256.183 213.884 305.877 200.389C318.196 196.681 330.654 193.412 342.813 189.127L351.963 186.077C355.013 185.06 358.082 184.083 361.072 182.907L379.132 176.09L383.637 174.376L388.062 172.482L396.932 168.675C402.833 166.104 408.813 163.731 414.553 160.801L431.915 152.369C437.656 149.479 443.337 146.449 449.038 143.439C471.782 131.38 494.327 118.881 517.589 107.719C540.811 96.5761 564.751 86.6094 589.728 80.0115C602.226 76.8421 614.883 74.1112 627.681 72.5365C634.059 71.5398 640.498 71.0614 646.916 70.4435C650.126 70.1046 653.355 70.0647 656.564 69.8455C659.793 69.7059 663.003 69.4269 666.232 69.4468C692.026 68.8089 717.839 70.5232 743.394 73.9517C768.968 77.2607 794.303 82.2041 819.459 87.7655C844.615 93.3867 869.612 99.586 894.548 106.104C944.401 119.101 993.936 133.273 1043.85 145.951C1093.74 158.609 1144.07 169.851 1195.06 176.828C1245.99 183.904 1297.68 186.675 1348.97 182.688C1400.2 178.761 1451.09 167.758 1498.53 147.805C1546.05 128.111 1590.82 101.958 1639.44 84.3968C1688.07 66.995 1740.34 60.4967 1791.79 63.9452C1817.52 65.4601 1843.14 68.8488 1868.45 73.7325C1893.75 78.7158 1918.76 84.9749 1943.54 92.0313C1993.11 106.164 2041.51 124.004 2090.21 140.728C2114.57 149.1 2139.01 157.213 2163.66 164.628C2188.34 171.984 2213.26 178.502 2238.47 183.764L2247.94 185.678C2251.09 186.316 2254.24 186.974 2257.43 187.452L2276.49 190.602L2295.64 192.994C2298.83 193.452 2302.04 193.691 2305.25 193.93L2314.88 194.688C2340.55 196.482 2366.39 196.303 2392.02 193.711C2366.39 196.382 2340.55 196.661 2314.86 194.927L2305.23 194.19C2302.02 193.95 2298.81 193.731 2295.62 193.273L2276.45 190.94L2257.37 187.851C2254.18 187.372 2251.03 186.735 2247.86 186.097L2238.39 184.203C2213.16 179.02 2188.2 172.562 2163.48 165.286C2138.79 157.931 2114.31 149.898 2089.93 141.605C2041.19 124.961 1992.82 107.161 1943.26 93.0877C1918.5 86.0513 1893.51 79.8321 1868.25 74.8886C1842.98 70.0249 1817.42 66.6761 1791.75 65.201C1740.44 61.8323 1688.39 68.3704 1639.98 85.7323C1591.54 103.254 1546.83 129.446 1499.19 149.26C1451.59 169.333 1400.52 180.436 1349.13 184.442C1297.68 188.489 1245.85 185.778 1194.8 178.721C1143.71 171.665 1093.32 160.343 1043.41 147.625C993.477 134.888 943.963 120.656 894.15 107.619C869.233 101.101 844.256 94.8618 819.14 89.2207C794.024 83.6194 768.749 78.6759 743.234 75.3471C717.739 71.8986 692.005 70.1644 666.311 70.7823C663.102 70.7823 659.893 71.0415 656.684 71.181C653.474 71.3803 650.265 71.4401 647.056 71.7591C640.657 72.377 634.239 72.8355 627.9 73.8122C615.143 75.3869 602.545 78.0779 590.106 81.2274C565.23 87.7655 541.369 97.6724 518.167 108.755C494.945 119.878 472.4 132.336 449.636 144.376C443.935 147.386 438.254 150.416 432.493 153.306L415.092 161.738C409.351 164.668 403.351 167.04 397.431 169.612L388.54 173.419L384.095 175.313L379.57 177.007L361.471 183.824C358.481 185.02 355.391 185.977 352.341 186.994L343.172 190.024C337.053 192.057 330.953 194.13 324.734 195.844L306.176 201.246C256.382 214.601 205.592 223.91 154.543 230.688C103.434 237.744 52.1255 242.448 0.856934 247.292Z"
              fill="#121212"
            />
          </g>
          <defs>
            <clipPath id="clip0_222_331">
              <rect width="2392" height="592.14" fill="white" />
            </clipPath>
          </defs>
        </svg>
      </div>

      <div className="relative w-full max-w-3xl z-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-bold text-3xl text-gray-800">Register Your Clinic</h1>
          <h5 className="text-gray-600 mt-2">
            {currentStep === 1 ? "Step 1: Clinic Information" : "Step 2: Admin Credentials"}
          </h5>
        </div>

        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />

        {/* Registration Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Step Content */}
          {currentStep === 1 && <ClinicInfoStep onNext={handleClinicInfoSubmit} defaultValues={step1Data} />}
          {currentStep === 2 && <AdminCredentialsStep onSubmit={handleAdminCredentialsSubmit} error={error} />}

          {/* Navigation Buttons */}
          <div className="flex">
            {!isFirstStep && (
              <Button
                type="button"
                onClick={goToPreviousStep}
                disabled={isLoading}
                className="w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-lg py-6 rounded-none rounded-bl-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
                Back
              </Button>
            )}
            <Button
              type="button"
              onClick={handleFormSubmit}
              disabled={isLoading}
              className={`${
                !isFirstStep ? "w-1/2" : "w-full"
              } bg-black hover:bg-gray-800 text-white text-lg py-6 rounded-none ${
                !isFirstStep ? "rounded-br-2xl" : "rounded-b-2xl"
              } transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-black`}>
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </div>
              ) : isLastStep ? (
                "Register Clinic"
              ) : (
                "Next"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
