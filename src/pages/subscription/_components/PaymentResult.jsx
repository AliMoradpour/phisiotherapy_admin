import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle, XCircle, Clock, Loader2, ArrowRight, RefreshCw, AlertTriangle } from "lucide-react";
import Button from "../../../UI/Button";
import { fetchSubscriptionStatus, checkCurrentSubscription } from "../../../redux/slices/adminSlice";
import { parsePaymentResult, formatTimeRemaining } from "../../../utils/paymentHelper";

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { clinicId } = useSelector((state) => state.auth);
  const {
    subscriptionDetails,
    isLoading: subscriptionLoading,
    currentSubscription,
  } = useSelector((state) => state.admin);

  const [resultStatus, setResultStatus] = useState({
    type: "loading",
    message: "Verifying payment status...",
  });
  const [shouldAutoRefresh, setShouldAutoRefresh] = useState(false);

  // Parse payment result from URL parameters
  useEffect(() => {
    const result = parsePaymentResult(searchParams);

    if (result.success) {
      setResultStatus({
        type: "success",
        message: result.message || "Your payment was successful! Your subscription has been activated.",
        transactionId: result.transactionId,
        amount: result.amount,
      });

      // Automatically fetch subscription details on success
      setShouldAutoRefresh(true);
    } else if (result.status === "failed" || result.success === false) {
      setResultStatus({
        type: "failure",
        message:
          result.message ||
          `Payment failed. ${result.errorCode ? `Error code: ${result.errorCode}` : "Please try again."}`,
        errorCode: result.errorCode,
      });
    } else {
      // No clear success/failure indicator
      setResultStatus({
        type: "unknown",
        message: "Unable to determine payment status. Please check your subscription details or contact support.",
      });
    }
  }, [searchParams]);

  // Auto-fetch subscription status on successful payment
  useEffect(() => {
    if (shouldAutoRefresh && clinicId) {
      const timer = setTimeout(() => {
        dispatch(fetchSubscriptionStatus());
        dispatch(checkCurrentSubscription());
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [shouldAutoRefresh, clinicId, dispatch]);

  const handleReturnToDashboard = () => {
    navigate("/");
  };

  const handleReturnToSubscriptions = () => {
    navigate("/subscription");
  };

  const handleRefreshStatus = () => {
    if (!clinicId) return;
    dispatch(fetchSubscriptionStatus());
    dispatch(checkCurrentSubscription());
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

  // Render subscription details card
  const renderSubscriptionDetails = () => {
    if (!subscriptionDetails && !currentSubscription) {
      return (
        <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">Get Subscription Details</h3>
          <p className="text-blue-700 mb-4">Click below to fetch your current subscription information.</p>
          <Button
            varient="primary"
            onClick={handleRefreshStatus}
            className="bg-blue-600 hover:bg-blue-700"
            disabled={subscriptionLoading || !clinicId}>
            {subscriptionLoading ? (
              <>
                <Loader2 size={14} className="mr-2 animate-spin" />
                Loading Details...
              </>
            ) : (
              <>
                <Clock size={14} className="mr-2" />
                View Subscription Details
              </>
            )}
          </Button>
        </div>
      );
    }

    const subscription = subscriptionDetails || currentSubscription;

    return (
      <div className="mt-8 p-6 bg-green-50 rounded-xl shadow-inner border border-green-200">
        <h3 className="text-xl font-semibold mb-4 flex items-center justify-center gap-2">
          <Clock className="text-green-600" size={20} />
          Subscription Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {subscription.plan_name && (
            <div className="bg-white p-4 rounded-lg border">
              <div className="font-medium text-gray-700 mb-1">Plan Name</div>
              <div className="text-lg font-semibold text-gray-900">{subscription.plan_name}</div>
            </div>
          )}

          <div className="bg-white p-4 rounded-lg border">
            <div className="font-medium text-gray-700 mb-1">Status</div>
            <div className="text-lg font-semibold text-green-600">
              {subscription.status || subscription.active ? "Active" : "Inactive"}
            </div>
          </div>

          {subscription.remaining_minutes !== undefined && (
            <div className="bg-white p-4 rounded-lg border">
              <div className="font-medium text-gray-700 mb-1">Time Remaining</div>
              <div className="text-lg font-semibold text-gray-900">
                {formatTimeRemaining(subscription.remaining_minutes)}
              </div>
            </div>
          )}

          {(subscription.expiry_date || subscription.end_date) && (
            <div className="bg-white p-4 rounded-lg border">
              <div className="font-medium text-gray-700 mb-1">Expires On</div>
              <div className="text-lg font-semibold text-gray-900">
                {formatDate(subscription.expiry_date || subscription.end_date)}
              </div>
            </div>
          )}

          {subscription.start_date && (
            <div className="bg-white p-4 rounded-lg border">
              <div className="font-medium text-gray-700 mb-1">Started On</div>
              <div className="text-lg font-semibold text-gray-900">{formatDate(subscription.start_date)}</div>
            </div>
          )}

          {resultStatus.transactionId && (
            <div className="bg-white p-4 rounded-lg border md:col-span-2">
              <div className="font-medium text-gray-700 mb-1">Transaction ID</div>
              <div className="text-sm font-mono text-gray-900 break-all">{resultStatus.transactionId}</div>
            </div>
          )}
        </div>

        <Button varient="outline" onClick={handleRefreshStatus} className="mt-4 text-sm" disabled={subscriptionLoading}>
          {subscriptionLoading ? (
            <>
              <Loader2 size={14} className="mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <RefreshCw size={14} className="mr-2" />
              Refresh Status
            </>
          )}
        </Button>
      </div>
    );
  };

  // Render content based on payment status
  const renderContent = () => {
    switch (resultStatus.type) {
      case "loading":
        return (
          <div className="text-center text-teal-600">
            <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-bold">{resultStatus.message}</h2>
          </div>
        );

      case "success":
        return (
          <div className="text-center text-green-700">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
            <h2 className="text-3xl font-bold">Payment Successful!</h2>
            <p className="mt-2 text-lg text-gray-700">{resultStatus.message}</p>

            {resultStatus.amount && (
              <div className="mt-4 p-3 bg-green-100 rounded-lg inline-block">
                <p className="text-sm text-green-800">
                  <span className="font-medium">Amount Paid:</span> ${resultStatus.amount}
                </p>
              </div>
            )}

            {/* Subscription Status Details */}
            {subscriptionLoading ? (
              <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-center">
                <Loader2 size={20} className="mr-2 animate-spin text-blue-600" />
                <span className="text-gray-700">Loading subscription details...</span>
              </div>
            ) : (
              renderSubscriptionDetails()
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <Button varient="primary" onClick={handleReturnToDashboard} className="flex items-center gap-2">
                Go to Dashboard <ArrowRight size={16} />
              </Button>
              <Button varient="outline" onClick={handleReturnToSubscriptions}>
                View Subscriptions
              </Button>
            </div>
          </div>
        );

      case "failure":
        return (
          <div className="text-center text-red-700">
            <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-3xl font-bold">Payment Failed</h2>
            <p className="mt-2 text-lg text-gray-700">{resultStatus.message}</p>

            {resultStatus.errorCode && (
              <div className="mt-4 p-3 bg-red-100 rounded-lg inline-block">
                <p className="text-sm text-red-800">
                  <span className="font-medium">Error Code:</span> {resultStatus.errorCode}
                </p>
              </div>
            )}

            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">What can you do?</h4>
              <ul className="text-sm text-red-700 space-y-1 text-left">
                <li>• Check your payment method and try again</li>
                <li>• Ensure you have sufficient funds</li>
                <li>• Contact your bank if the payment was declined</li>
                <li>• Try using a different payment method</li>
                <li>• Contact our support team for assistance</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <Button varient="primary" className="bg-black hover:bg-gray-800" onClick={handleReturnToSubscriptions}>
                Try Again
              </Button>
            </div>
          </div>
        );

      case "unknown":
      default:
        return (
          <div className="text-center text-yellow-700">
            <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-3xl font-bold">Payment Status Unclear</h2>
            <p className="mt-2 text-lg text-gray-700">{resultStatus.message}</p>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">What to do next?</h4>
              <ul className="text-sm text-yellow-700 space-y-1 text-left">
                <li>• Check your subscription status below</li>
                <li>• Verify your payment with your bank</li>
                <li>• Contact support if payment was deducted but subscription not activated</li>
                <li>• Do not retry payment until verification is complete</li>
              </ul>
            </div>

            {/* Allow user to check subscription status */}
            {renderSubscriptionDetails()}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <Button varient="primary" onClick={handleReturnToDashboard} className="flex items-center gap-2">
                Go to Dashboard <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-2xl p-8 bg-white rounded-2xl shadow-2xl">{renderContent()}</div>
    </div>
  );
};

export default PaymentResult;
