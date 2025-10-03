export default function ProgressIndicator({ currentStep, totalSteps }) {
  const steps = [
    { number: 1, label: "Clinic Info" },
    { number: 2, label: "Admin Account" },
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  currentStep >= step.number ? "bg-black text-white" : "bg-gray-300 text-gray-600"
                }`}>
                {step.number}
              </div>
              <span
                className={`ml-2 text-sm transition-colors ${
                  currentStep >= step.number ? "text-black font-medium" : "text-gray-500"
                }`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-1 mx-4 transition-colors ${
                  currentStep > step.number ? "bg-black" : "bg-gray-300"
                }`}></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}