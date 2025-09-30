import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SubscriptionCard from "./_components/SubscriptionCard";
import CustomePlan from "./_components/CustomePlan";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import { createPayment, fetchSubscriptionOffers, clearPaymentRedirect } from "../../redux/slices/adminSlice";
import { checkAuthStatus } from "../../redux/slices/authSlice";
import { submitPaymentForm } from "../../utils/paymentHelper";

export default function Subscription() {
  const dispatch = useDispatch();

  // Redux state
  const { isLoading, subscriptionOffers, paymentRedirect, paymentLoading, paymentError } = useSelector(
    (state) => state.admin
  );

  const { clinicId, username, role, isAuthChecked, profileCheckInProgress } = useSelector((state) => state.auth);

  // Local state
  const [isCustom, setIsCustom] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [dismissedError, setDismissedError] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthChecked && !profileCheckInProgress) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isAuthChecked, profileCheckInProgress]);

  // Load subscription offers when we have clinic info
  useEffect(() => {
    if (clinicId) {
      dispatch(fetchSubscriptionOffers());
    }
  }, [dispatch, clinicId]);

  // Handle payment redirection to Sizpay
  useEffect(() => {
    if (paymentRedirect?.redirect_url && paymentRedirect?.params) {
      const { redirect_url, params } = paymentRedirect;

      // Use the utility function to submit the form
      submitPaymentForm(redirect_url, params);

      // Clear the redirect data
      dispatch(clearPaymentRedirect());
    }
  }, [paymentRedirect, dispatch]);

  // Handle payment errors (including 409 conflicts)
  useEffect(() => {
    if (paymentError && paymentError !== dismissedError) {
      const errorMessage = typeof paymentError === "string" ? paymentError : paymentError.message || "Unknown error";
      const errorStatus = typeof paymentError === "object" ? paymentError.status : null;

      if (errorStatus === 409 || errorMessage.includes("conflict") || errorMessage.includes("اشتراک فعال")) {
        setConflictModalOpen(true);
      }
    }
  }, [paymentError, dismissedError]);

  // Event handlers
  const handleBuyButtonClick = (planId) => {
    // Ensure we're only storing the plan ID number, not the entire object
    const numericPlanId = typeof planId === "object" ? planId.plan_id : planId;
    setSelectedPlanId(numericPlanId);
    setTermsOpen(true);
    setDismissedError(null);
  };

  const handleAcceptTerms = () => {
    if (selectedPlanId && clinicId) {
      const paymentData = {
        plan_id: parseInt(selectedPlanId), // Ensure it's a number
        clinic_id: parseInt(clinicId), // Ensure it's a number
      };

      dispatch(createPayment(paymentData));
      setTermsOpen(false);
      setSelectedPlanId(null);
    }
  };

  const handleTermsClose = () => {
    setTermsOpen(false);
    setSelectedPlanId(null);
  };

  const handleConflictModalClose = () => {
    setConflictModalOpen(false);
    setDismissedError(paymentError);
  };

  const handleViewCurrentSubscription = () => {
    setConflictModalClose(false);
    setDismissedError(paymentError);
    // Navigate to subscription status page or show current subscription
    window.location.href = "/subscription/status";
  };

  const handleDismissError = () => {
    setDismissedError(paymentError);
  };

  // Check if we should show the error
  const shouldShowError = paymentError && paymentError !== dismissedError && !conflictModalOpen;

  // Get error message safely
  const getErrorMessage = (error) => {
    if (typeof error === "string") return error;
    if (typeof error === "object" && error.message) return error.message;
    if (typeof error === "object" && error.detail) {
      // Handle detail array from 422 errors
      if (Array.isArray(error.detail)) {
        return error.detail
          .map((item) => (typeof item === "string" ? item : item.msg || item.message || JSON.stringify(item)))
          .join(", ");
      }
      return typeof error.detail === "string" ? error.detail : JSON.stringify(error.detail);
    }
    return "An error occurred. Please try again.";
  };

  // Loading state
  if (!isAuthChecked || profileCheckInProgress) {
    return (
      <section className="w-full flex flex-col items-center justify-center h-96">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </section>
    );
  }

  // Error state - not authenticated or no clinic access
  if (!username || !clinicId) {
    return (
      <section className="w-full flex flex-col items-center justify-center h-96">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Access Required</h3>
          <p className="text-gray-600 mb-6">
            {!username ? "Please log in to access subscription plans." : "No clinic access found for your account."}
          </p>
          <button
            onClick={() => (window.location.href = "/auth")}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium">
            Go to Login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full flex flex-col items-center px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Choose Your Plan</h1>
        <p className="text-gray-600 text-lg">Select the perfect subscription for your clinic</p>
      </div>

      {/* Plan Type Toggle */}
      <div className="bg-gray-200 p-1 rounded-full mb-8">
        <div className="flex">
          {["Suggestion", "Customize"].map((label, idx) => {
            const isSelected = idx === 1 ? isCustom : !isCustom;
            return (
              <button
                key={label}
                onClick={() => setIsCustom(idx === 1)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isSelected ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
                }`}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {isCustom ? (
        <CustomePlan />
      ) : (
        <div className="w-full max-w-7xl">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-600">Loading subscription plans...</p>
            </div>
          ) : subscriptionOffers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Plans Available</h3>
              <p className="text-gray-600">Subscription plans will be available soon.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
                {subscriptionOffers.map((plan) => {
                  const { plan_id, plan_name, monthly_price, features } = plan;
                  return (
                    <SubscriptionCard
                      key={plan_id}
                      id={plan_id}
                      title={plan_name}
                      price={monthly_price}
                      features={features || []}
                      onBuyClick={() => handleBuyButtonClick(plan_id)} // Only pass the plan_id number
                      isLoading={paymentLoading}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Payment Error (non-conflict errors) */}
      {shouldShowError && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg max-w-md relative">
          <button onClick={handleDismissError} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
          <div className="flex items-center pr-8">
            <svg className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"></path>
            </svg>
            <p className="text-red-700 text-sm">{getErrorMessage(paymentError)}</p>
          </div>
        </div>
      )}

      {/* Payment Loading Overlay */}
      {paymentLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-sm mx-4 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
            <p className="text-gray-600">Please wait while we prepare your payment...</p>
          </div>
        </div>
      )}

      {/* Terms & Conditions Modal */}
      <Modal open={termsOpen} onClose={handleTermsClose} title="Terms and Conditions" size="xl">
        <div className="bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription Agreement</h3>
          <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
            <p>By purchasing a subscription plan, you agree to the following terms and conditions:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Your subscription will be activated immediately upon successful payment</li>
              <li>Access to features is based on your selected subscription plan</li>
              <li>Subscription usage is monitored and limited according to plan restrictions</li>
              <li>All payments are processed securely through our payment provider</li>
              <li>You may cancel your subscription at any time</li>
              <li>Refunds are subject to our refund policy</li>
              <li>Terms are subject to change with prior notice</li>
            </ul>
            <p>For complete terms and conditions, please visit our website or contact our support team.</p>
          </div>
        </div>

        <div className="flex justify-end mt-6 gap-3">
          <Button varient="outline" onClick={handleTermsClose} disabled={paymentLoading} className="px-6 py-2">
            Cancel
          </Button>
          <Button
            varient="primary"
            onClick={handleAcceptTerms}
            disabled={paymentLoading || !clinicId}
            className="px-6 py-2 min-w-[140px]">
            {paymentLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Processing...</span>
              </div>
            ) : (
              "Accept & Continue"
            )}
          </Button>
        </div>
      </Modal>

      {/* Conflict Modal (Active Subscription Exists) */}
      <Modal open={conflictModalOpen} onClose={handleConflictModalClose} title="Active Subscription Found" size="md">
        <div className="text-center py-4">
          <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Subscription Already Active</h3>
          <p className="text-gray-600 mb-6">
            Your clinic already has an active subscription. You cannot purchase a new subscription while the current one
            is active.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button varient="primary" onClick={handleViewCurrentSubscription} className="px-6 py-2">
              View Current Subscription
            </Button>
            <Button varient="outline" onClick={handleConflictModalClose} className="px-6 py-2">
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Footer */}
      <div className="text-center mt-12 mb-8">
        <p className="text-sm text-gray-500">
          Questions about our plans?{" "}
          <button
            type="button"
            className="text-blue-500 hover:text-blue-600 underline font-medium"
            onClick={() => setTermsOpen(true)}>
            View Terms & Conditions
          </button>
        </p>
      </div>
    </section>
  );
}
