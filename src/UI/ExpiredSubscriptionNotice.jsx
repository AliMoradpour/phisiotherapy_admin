import { useNavigate, Link } from "react-router-dom";
import Button from "./Button";
import Modal from "./Modal";

const ExpiredSubscriptionNotice = ({ open = true, role = "admin" }) => {
  const navigate = useNavigate();
  const isDoctor = role === "doctor";

  // Conditional styling based on role
  const colorScheme = isDoctor
    ? {
        bg: "bg-orange-50",
        border: "border-orange-200",
        iconBg: "bg-orange-100",
        iconColor: "text-orange-600",
        titleColor: "text-orange-900",
        textColor: "text-orange-700",
        accentColor: "text-orange-800",
        buttonBg: isDoctor
          ? "bg-orange-600 hover:bg-orange-700"
          : "bg-red-600 hover:bg-red-700",
      }
    : {
        bg: "bg-red-50",
        border: "border-red-200",
        iconBg: "bg-red-100",
        iconColor: "text-red-600",
        titleColor: "text-red-900",
        textColor: "text-red-700",
        accentColor: "text-red-800",
        buttonBg: "bg-red-600 hover:bg-red-700",
      };

  return (
    <Modal
      open={open}
      onClose={() => {}} // Prevent closing - user must take action
      title=""
      size="lg"
      showCloseButton={false} // No close button
      closeOnOverlayClick={false} // Can't close by clicking outside
    >
      <div className="flex flex-col items-center justify-center py-6">
        <div
          className={`max-w-xl w-full ${colorScheme.bg} border-2 ${colorScheme.border} rounded-xl p-8 text-center`}
        >
          {/* Warning Icon */}
          <div
            className={`w-20 h-20 mx-auto mb-6 ${colorScheme.iconBg} rounded-full flex items-center justify-center`}
          >
            <svg
              className={`w-10 h-10 ${colorScheme.iconColor}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          {/* Title */}
          <h2 className={`text-2xl font-bold ${colorScheme.titleColor} mb-3`}>
            {isDoctor ? "Clinic Subscription Expired" : "Subscription Expired"}
          </h2>

          {/* Message */}
          <p className={`${colorScheme.textColor} mb-6 leading-relaxed`}>
            {isDoctor
              ? "Your clinic's subscription has expired. Please contact your clinic administrator to renew the subscription and continue accessing the system."
              : "Your subscription has expired. Please purchase a new plan to continue accessing all features and services."}
          </p>

          {/* Conditional Content - Info Box for Doctor */}
          {isDoctor && (
            <div
              className={`bg-white border ${colorScheme.border} rounded-lg p-4 mb-6`}
            >
              <div className="flex items-start gap-3 text-left">
                <svg
                  className={`w-5 h-5 ${colorScheme.iconColor} flex-shrink-0 mt-0.5`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    What can I do?
                  </p>
                  <ul className="text-xs text-gray-700 space-y-1">
                    <li>• Contact your clinic administrator</li>
                    <li>• Request subscription renewal</li>
                    <li>• Wait for subscription activation</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* CTA Button - Only for Admin */}
          {!isDoctor && (
            <Button
              varient="primary"
              onClick={() => navigate("/subscription")}
              className={`w-full ${colorScheme.buttonBg} text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200`}
            >
              Purchase New Plan
            </Button>
          )}

          {/* Footer Message */}
          {isDoctor ? (
            <div
              className={`flex items-center justify-center gap-2 text-sm ${
                colorScheme.accentColor
              } ${!isDoctor ? "mt-4" : ""}`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span className="font-medium">Contact your administrator</span>
            </div>
          ) : (
            <p className={`text-xs ${colorScheme.accentColor} mt-4`}>
              Need help? Contact Support
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ExpiredSubscriptionNotice;
