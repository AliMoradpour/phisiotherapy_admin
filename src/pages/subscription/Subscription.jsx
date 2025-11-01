import { useEffect, useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import SubscriptionCard from "./_components/SubscriptionCard";
import CustomePlan from "./_components/CustomePlan";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import {
  createPayment,
  fetchSubscriptionOffers,
  clearPaymentRedirect,
  checkCurrentSubscription,
  clearPaymentError,
  resetPaymentState,
} from "../../redux/slices/adminSlice";
import { checkAuthStatus } from "../../redux/slices/authSlice";
import {
  submitPaymentForm,
  validatePaymentParams,
  isSubscriptionConflictError,
} from "../../utils/paymentHelper";
import {
  ErrorAlert,
  WarningIcon,
  CheckIcon,
  EmptyState,
} from "./_components/SubscriptionIcons";

import SkeletonLoader from "../../UI/SkeletonLoader";
import LoadingSpinner from "../../UI/LoadingSpinner";

// ====================== Constants ======================
const PLAN_TABS = ["Suggestion", "Customize"];

// ====================== Helper Functions ======================
const normalizeString = (str) => str?.toLowerCase().trim() || "";

const extractErrorMessage = (error) => {
  if (!error) return "An error occurred";
  if (typeof error === "string") return error;
  if (error.message) return error.message;

  if (error.detail) {
    if (Array.isArray(error.detail)) {
      return error.detail
        .map((item) =>
          typeof item === "string"
            ? item
            : item.msg || item.message || JSON.stringify(item)
        )
        .join(", ");
    }
    return typeof error.detail === "string"
      ? error.detail
      : JSON.stringify(error.detail);
  }

  if (error.data) {
    return typeof error.data === "string"
      ? error.data
      : JSON.stringify(error.data);
  }

  return "An error occurred. Please try again.";
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
};

const calculateDaysRemaining = (minutes) => {
  if (minutes === undefined) return null;
  return Math.floor(minutes / (24 * 60));
};

// ====================== Sub Components ======================
const ActiveSubscriptionBadge = ({ planName }) => (
  <div className="mt-3 inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
    <CheckIcon />
    <span className="text-green-700 text-sm font-medium">
      Active: {planName || "Subscribed"}
    </span>
  </div>
);

const PlanToggle = ({ isCustom, onChange }) => (
  <div className="bg-gray-200 p-1 rounded-full mb-6">
    <div className="flex">
      {/* {PLAN_TABS.map((label, idx) => {
        const isSelected = idx === 1 ? isCustom : !isCustom;
        return (
          <button
            key={label}
            onClick={() => onChange(idx === 1)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              isSelected ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
            }`}>
            {label}
          </button>
        );
      })} */}
      <button className="px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 bg-white text-gray-900 shadow-sm">
        Suggestion
      </button>
    </div>
  </div>
);

const SubscriptionDetails = ({ subscription }) => {
  if (!subscription) return null;

  const daysRemaining = calculateDaysRemaining(subscription.remaining_minutes);

  return (
    <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
      <div className="text-sm space-y-2">
        <DetailRow
          label="Current Plan"
          value={subscription.plan || "Active Plan"}
        />
        {subscription.end_date && (
          <DetailRow
            label="Expires"
            value={formatDate(subscription.end_date)}
          />
        )}
        {daysRemaining !== null && (
          <DetailRow label="Time Left" value={`${daysRemaining} days`} />
        )}
        {subscription.start_date && (
          <DetailRow
            label="Started"
            value={formatDate(subscription.start_date)}
          />
        )}
      </div>
    </div>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <span className="text-gray-600">{label}:</span>
    <span className="font-semibold text-green-800">{value}</span>
  </div>
);

const TermsContent = () => (
  <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
    <div className="space-y-3 text-gray-700 text-sm leading-relaxed">
      <p className="font-semibold text-gray-900">
        Subscription Terms and Conditions
      </p>
      <ul className="list-disc list-inside space-y-1 ml-2 text-xs">
        <li>
          By purchasing a subscription, you agree that your plan will begin
          immediately after successful payment confirmation.
        </li>
        <li>
          Subscription fees are billed in advance and are non-refundable, except
          where required by law.
        </li>
        <li>
          Your plan will remain active until the end of the paid period, even if
          you cancel before expiration.
        </li>
        <li>
          Renewals are not automatic — you must manually renew your plan to
          continue access after expiration.
        </li>
        <li>
          Features, limits, and benefits depend on the selected plan tier and
          may change with future updates.
        </li>
        <li>
          Misuse, account sharing, or attempts to circumvent plan restrictions
          may result in immediate suspension without refund.
        </li>
        <li>
          Payment processing is securely handled by authorized providers; we do
          not store your card or banking details.
        </li>
        <li>
          By completing your payment, you acknowledge that you have read and
          agree to these terms and our general privacy policy.
        </li>
      </ul>
    </div>
  </div>
);

// ====================== Main Component ======================
export default function Subscription() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state
  const {
    isLoading,
    subscriptionOffers,
    paymentRedirect,
    paymentLoading,
    paymentError,
    currentSubscription,
    currentSubscriptionLoading,
  } = useSelector((state) => state.admin);

  const { clinicId, username, role, isAuthChecked, profileCheckInProgress } =
    useSelector((state) => state.auth);

  // Local state
  const [isCustom, setIsCustom] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [viewTermsOpen, setViewTermsOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [dismissedError, setDismissedError] = useState(null);

  // ====================== Computed Values ======================
  const hasActiveSubscription = useMemo(
    () => currentSubscription?.active === true,
    [currentSubscription]
  );

  const shouldShowError = useMemo(
    () => paymentError && paymentError !== dismissedError && !conflictModalOpen,
    [paymentError, dismissedError, conflictModalOpen]
  );

  const isAuthenticated = useMemo(
    () => isAuthChecked && !profileCheckInProgress && username && clinicId,
    [isAuthChecked, profileCheckInProgress, username, clinicId]
  );

  // ====================== Effects ======================

  // Check authentication
  useEffect(() => {
    if (!isAuthChecked && !profileCheckInProgress) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isAuthChecked, profileCheckInProgress]);

  // Load subscription data
  useEffect(() => {
    if (clinicId) {
      dispatch(checkCurrentSubscription());
      dispatch(fetchSubscriptionOffers());
    }
  }, [dispatch, clinicId]);

  // ===== CRITICAL: Handle payment redirection to Sizpay =====
  useEffect(() => {
    if (paymentRedirect?.redirect_url && paymentRedirect?.params) {
      try {
        // Validate parameters before submission
        if (!validatePaymentParams(paymentRedirect.params)) {
          console.error("Invalid payment parameters received");
          dispatch(clearPaymentRedirect());
          return;
        }

        // Submit form to redirect to Sizpay
        submitPaymentForm(paymentRedirect.redirect_url, paymentRedirect.params);

        // Clear redirect data after submission
        dispatch(clearPaymentRedirect());
      } catch (error) {
        console.error("Failed to submit payment form:", error);
        // Optionally show error to user
        dispatch(clearPaymentRedirect());
      }
    }
  }, [paymentRedirect, dispatch]);

  // Handle payment errors
  useEffect(() => {
    if (paymentError && paymentError !== dismissedError) {
      if (isSubscriptionConflictError(paymentError)) {
        setConflictModalOpen(true);
      }
    }
  }, [paymentError, dismissedError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispatch(resetPaymentState());
    };
  }, [dispatch]);

  // ====================== Event Handlers ======================

  const handleBuyButtonClick = useCallback(
    (planId) => {
      // Check if user already has active subscription
      if (hasActiveSubscription) {
        setConflictModalOpen(true);
        return;
      }

      const numericPlanId =
        typeof planId === "object" ? planId.plan_id : planId;
      setSelectedPlanId(numericPlanId);
      setTermsOpen(true);
      setDismissedError(null);
      dispatch(clearPaymentError());
    },
    [hasActiveSubscription, dispatch]
  );

  const handleAcceptTerms = useCallback(() => {
    if (!selectedPlanId || !clinicId) {
      console.error("Missing required data:", { selectedPlanId, clinicId });
      return;
    }

    // Dispatch payment creation
    dispatch(
      createPayment({
        plan_id: parseInt(selectedPlanId, 10),
        clinic_id: parseInt(clinicId, 10),
      })
    );

    // Close terms modal
    setTermsOpen(false);
    setSelectedPlanId(null);
  }, [selectedPlanId, clinicId, dispatch]);

  const handleTermsClose = useCallback(() => {
    setTermsOpen(false);
    setSelectedPlanId(null);
  }, []);

  const handleConflictModalClose = useCallback(() => {
    setConflictModalOpen(false);
    setDismissedError(paymentError);
    dispatch(clearPaymentError());
  }, [paymentError, dispatch]);

  const handleDismissError = useCallback(() => {
    setDismissedError(paymentError);
    dispatch(clearPaymentError());
  }, [paymentError, dispatch]);

  const handleGoToLogin = useCallback(() => {
    navigate("/auth");
  }, [navigate]);

  const handleRefreshSubscription = useCallback(() => {
    if (clinicId) {
      dispatch(checkCurrentSubscription());
    }
  }, [clinicId, dispatch]);

  // ====================== Plan Matching Logic ======================

  const isCurrentPlan = useCallback(
    (planName) => {
      if (!hasActiveSubscription) return false;
      const currentPlanName = normalizeString(currentSubscription.plan);
      const cardPlanName = normalizeString(planName);
      return currentPlanName === cardPlanName;
    },
    [hasActiveSubscription, currentSubscription]
  );

  // ====================== Render Functions ======================

  // Loading state during authentication check
  if (!isAuthChecked || profileCheckInProgress) {
    return (
      <section className="w-full flex flex-col items-center justify-center py-20">
        <LoadingSpinner text="Loading..." />
      </section>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <section className="w-full flex flex-col items-center justify-center py-20">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <WarningIcon />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Access Required
          </h3>
          <p className="text-gray-600 mb-6">
            {!username
              ? "Please log in to access subscription plans."
              : "No clinic access found for your account."}
          </p>
          <Button
            varient="primary"
            onClick={handleGoToLogin}
            className="px-6 py-3"
          >
            Go to Login
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full flex flex-col items-center px-4 py-8">
      {/* Header */}
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Choose Your Plan
        </h1>
        <p className="text-gray-600">
          Select the perfect subscription for your clinic
        </p>
        {hasActiveSubscription && (
          <ActiveSubscriptionBadge planName={currentSubscription.plan} />
        )}
      </header>

      {/* Plan Type Toggle */}
      <PlanToggle isCustom={isCustom} onChange={setIsCustom} />

      {/* Content */}
      {isCustom ? (
        // <CustomePlan />
        ""
      ) : (
        <div className="w-full max-w-7xl">
          {isLoading || currentSubscriptionLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
            </div>
          ) : subscriptionOffers.length === 0 ? (
            <EmptyState
              title="No Plans Available"
              description="Subscription plans will be available soon."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {subscriptionOffers.map(
                ({ plan_id, plan_name, monthly_price, features }) => (
                  <SubscriptionCard
                    key={plan_id}
                    id={plan_id}
                    title={plan_name}
                    price={monthly_price / 10}
                    features={features || []}
                    onBuyClick={() => handleBuyButtonClick(plan_id)}
                    isLoading={paymentLoading}
                    inUse={isCurrentPlan(plan_name)}
                  />
                )
              )}
            </div>
          )}
        </div>
      )}

      {/* Error Display */}
      {shouldShowError && (
        <ErrorAlert
          message={extractErrorMessage(paymentError)}
          onDismiss={handleDismissError}
        />
      )}

      {/* Payment Loading Overlay */}
      {paymentLoading && (
        <LoadingSpinner
          variant="ring"
          size="xl"
          color="primary"
          fullScreen={true}
          text="Processing Payment"
        />
      )}

      {/* Terms & Conditions Modal*/}
      <Modal
        open={termsOpen}
        onClose={handleTermsClose}
        title="Terms and Conditions"
        size="lg"
      >
        <TermsContent />
        <div className="flex justify-end mt-4 gap-3">
          <Button
            varient="outline"
            onClick={handleTermsClose}
            disabled={paymentLoading}
            className="px-4 py-2 text-sm"
          >
            Cancel
          </Button>
          <Button
            varient="primary"
            onClick={handleAcceptTerms}
            disabled={paymentLoading || !clinicId || !selectedPlanId}
            className="px-4 py-2 min-w-[120px] text-sm"
          >
            {paymentLoading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner variant="spinner" size="xs" color="white" />
                Processing...
              </span>
            ) : (
              "Accept & Continue"
            )}
          </Button>
        </div>
      </Modal>

      {/* just view Terms & Conditions Modal*/}
      <Modal
        open={viewTermsOpen}
        onClose={() => setViewTermsOpen(false)}
        title="Terms and Conditions"
        size="lg"
      >
        <TermsContent />
      </Modal>

      {/* Conflict Modal - Active Subscription Exists */}
      <Modal
        open={conflictModalOpen}
        onClose={handleConflictModalClose}
        title="Active Subscription"
        size="md"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
            <WarningIcon />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Subscription Already Active
          </h3>
          <p className="text-gray-600 mb-4">
            Your clinic already has an active subscription.
          </p>
          <SubscriptionDetails subscription={currentSubscription} />
          <p className="text-gray-600 mt-4 text-sm">
            You cannot purchase a new subscription while the current one is
            active.
          </p>
          <div className="flex justify-center gap-3 mt-6">
            <Button
              varient="outline"
              onClick={handleRefreshSubscription}
              className="px-4 py-2 text-sm"
            >
              Refresh Status
            </Button>
            <Button
              varient="primary"
              onClick={handleConflictModalClose}
              className="px-6 py-2"
            >
              Got It
            </Button>
          </div>
        </div>
      </Modal>

      {/* Footer */}
      <footer className="text-center mt-8 mb-4">
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Subscribe now to unlock full access to all features and services. By
          purchasing a plan, you confirm that you have read and agreed to our
          <button
            type="button"
            className="ml-1 text-blue-500 hover:text-blue-600 underline font-medium"
            onClick={() => setViewTermsOpen(true)}
          >
            Terms & Conditions
          </button>
        </p>
      </footer>
    </section>
  );
}
