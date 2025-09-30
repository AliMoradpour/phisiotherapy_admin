import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle, XCircle, Clock, Loader2, ArrowRight, RefreshCw } from 'lucide-react';
import Button from '../../../UI/Button';

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const { clinicId } = useSelector(state => state.auth);
  const [resultStatus, setResultStatus] = useState({ type: 'loading', message: 'Verifying payment status...' });
  const [subscriptionDetails, setSubscriptionDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    // Read parameters from the URL (sent by Sizpay callback)
    const success = searchParams.get('success');
    const message = searchParams.get('message');
    const errorCode = searchParams.get('errorCode');
    const status = searchParams.get('status');
    const planName = searchParams.get('plan_name');
    const expiryDate = searchParams.get('expiry_date');

    if (success === 'true' || status === 'success') {
      setResultStatus({ 
        type: 'success', 
        message: message || 'Your payment was successful! Your subscription has been activated.' 
      });
      
      // If we have plan details in URL parameters, use them
      if (planName) {
        setSubscriptionDetails({
          plan_name: planName,
          status: 'Active',
          expiry_date: expiryDate,
          // Add other details if available in URL params
        });
      }
    } else if (success === 'false' || status === 'failed') {
      setResultStatus({ 
        type: 'failure', 
        message: message || `Payment failed. ${errorCode ? `Error code: ${errorCode}` : 'Please try again.'}` 
      });
    } else {
      setResultStatus({ 
        type: 'failure', 
        message: 'Invalid payment result. Please contact support if you believe this is an error.' 
      });
    }
  }, [searchParams]);

  const handleReturnToDashboard = () => {
    navigate('/');
  };

  const handleReturnToSubscriptions = () => {
    navigate('/subscription');
  };

  const handleContactSupport = () => {
    navigate('/support');
  };

  const handleRefreshStatus = async () => {
    if (!clinicId) return;
    
    setIsLoadingDetails(true);
    try {
      // Make a direct API call to get subscription status
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'https://physio.liara.run'}/pay/status/${clinicId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization header if needed
          // 'Authorization': `Bearer ${token}`,
        },
        credentials: 'include', // If you're using cookies for auth
      });

      if (response.ok) {
        const data = await response.json();
        setSubscriptionDetails(data);
      } else {
        console.error('Failed to fetch subscription status');
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const formatTimeRemaining = (minutes) => {
    if (!minutes) return 'N/A';
    const days = Math.floor(minutes / (24 * 60));
    const hours = Math.floor((minutes % (24 * 60)) / 60);
    const mins = minutes % 60;
    
    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Determine content based on payment status
  let content;
  if (resultStatus.type === 'loading') {
    content = (
      <div className="text-center text-teal-600">
        <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin" />
        <h2 className="text-xl font-bold">{resultStatus.message}</h2>
      </div>
    );
  } else if (resultStatus.type === 'success') {
    content = (
      <div className="text-center text-green-700">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
        <h2 className="text-3xl font-bold">Payment Successful!</h2>
        <p className="mt-2 text-lg text-gray-700">{resultStatus.message}</p>
        
        {/* Subscription Status Details */}
        {subscriptionDetails ? (
          <div className="mt-8 p-6 bg-green-50 rounded-xl shadow-inner border border-green-200">
            <h3 className="text-xl font-semibold mb-4 flex items-center justify-center gap-2">
              <Clock className="text-green-600" size={20} />
              Subscription Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {subscriptionDetails.plan_name && (
                <div className="bg-white p-4 rounded-lg border">
                  <div className="font-medium text-gray-700 mb-1">Plan Name</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {subscriptionDetails.plan_name}
                  </div>
                </div>
              )}
              
              <div className="bg-white p-4 rounded-lg border">
                <div className="font-medium text-gray-700 mb-1">Status</div>
                <div className="text-lg font-semibold text-green-600">
                  {subscriptionDetails.status || 'Active'}
                </div>
              </div>
              
              {subscriptionDetails.remaining_minutes && (
                <div className="bg-white p-4 rounded-lg border">
                  <div className="font-medium text-gray-700 mb-1">Time Remaining</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatTimeRemaining(subscriptionDetails.remaining_minutes)}
                  </div>
                </div>
              )}
              
              {subscriptionDetails.expiry_date && (
                <div className="bg-white p-4 rounded-lg border">
                  <div className="font-medium text-gray-700 mb-1">Expires On</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatDate(subscriptionDetails.expiry_date)}
                  </div>
                </div>
              )}
            </div>

            <Button 
              varient="outline" 
              onClick={handleRefreshStatus}
              className="mt-4 text-sm"
              disabled={isLoadingDetails}
            >
              {isLoadingDetails ? (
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
        ) : (
          <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">Get Subscription Details</h3>
            <p className="text-blue-700 mb-4">
              Click below to fetch your current subscription information.
            </p>
            <Button 
              varient="primary" 
              onClick={handleRefreshStatus}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={isLoadingDetails || !clinicId}
            >
              {isLoadingDetails ? (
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
  } else {
    content = (
      <div className="text-center text-red-700">
        <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
        <h2 className="text-3xl font-bold">Payment Failed</h2>
        <p className="mt-2 text-lg text-gray-700">{resultStatus.message}</p>
        
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="font-semibold text-red-800 mb-2">What can you do?</h4>
          <ul className="text-sm text-red-700 space-y-1 text-left">
            <li>• Check your payment method and try again</li>
            <li>• Contact your bank if the payment was declined</li>
            <li>• Try using a different payment method</li>
            <li>• Contact our support team for assistance</li>
          </ul>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Button varient="primary" className="bg-black hover:bg-gray-800" onClick={handleReturnToSubscriptions}>
            Try Again
          </Button>
          <Button varient="outline" onClick={handleContactSupport}>
            Contact Support
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-2xl p-8 bg-white rounded-2xl shadow-2xl">
        {content}
      </div>
    </div>
  );
};

export default PaymentResult;