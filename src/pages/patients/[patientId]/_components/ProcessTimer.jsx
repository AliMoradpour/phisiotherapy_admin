import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Clock, AlertTriangle, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  clearTreatmentTimer,
  cancelProcess,
  completeProcess,
  checkExecutionStatus,
} from "../../../../redux/slices/casesSlice";
import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import LoadingSpinner from "../../../../UI/LoadingSpinner";

export default function ProcessTimer() {
  const dispatch = useDispatch();
  const { treatmentTimerEnd, activeReportId, currentCaseId, executionStatus } = useSelector((state) => state.cases);
  const [remainingTime, setRemainingTime] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Sync with backend remaining_seconds if available
  useEffect(() => {
    if (executionStatus?.execution?.remaining_seconds && activeReportId) {
      const backendRemainingMs = executionStatus.execution.remaining_seconds * 1000;
      const backendTimerEnd = Date.now() + backendRemainingMs;

      // Only update if significantly different (more than 5 seconds difference)
      if (treatmentTimerEnd && Math.abs(backendTimerEnd - treatmentTimerEnd) > 5000) {
        console.log("Syncing timer with backend remaining time");
        // You could dispatch an action to update the timer if needed
      }
    }
  }, [executionStatus, activeReportId, treatmentTimerEnd]);

  useEffect(() => {
    if (!treatmentTimerEnd) {
      setRemainingTime(null);
      return;
    }

    const calculateRemainingTime = () => {
      const now = Date.now();
      const difference = treatmentTimerEnd - now;

      if (difference <= 0) {
        // Auto-complete the process after 30 minutes
        if (activeReportId) {
          dispatch(completeProcess(activeReportId))
            .then(() => {
              // Refresh execution status after completion
              if (currentCaseId) {
                dispatch(checkExecutionStatus(currentCaseId));
              }
              toast.success("Treatment completed successfully!");
            })
            .catch((error) => {
              console.error("Failed to complete process:", error);
              toast.error("Failed to complete treatment. Please check the report status.");
            });
        } else {
          dispatch(clearTreatmentTimer());
          toast.info("Treatment time has ended.");
        }
        return 0;
      }
      return difference;
    };

    // Initial calculation
    setRemainingTime(calculateRemainingTime());

    // Update every second
    const interval = setInterval(() => {
      const newRemainingTime = calculateRemainingTime();
      setRemainingTime(newRemainingTime);
      if (newRemainingTime === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [treatmentTimerEnd, activeReportId, currentCaseId, dispatch]);

  const handleCancelClick = () => {
    if (!activeReportId) {
      toast.error("No active process to cancel.");
      return;
    }
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    try {
      await dispatch(cancelProcess(activeReportId)).unwrap();

      // Refresh execution status after cancellation
      if (currentCaseId) {
        dispatch(checkExecutionStatus(currentCaseId));
      }

      setShowCancelModal(false);
      toast.success("Treatment process cancelled successfully.");
    } catch (error) {
      console.error("Failed to cancel process:", error);
      toast.error("Failed to cancel the treatment process. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleCloseCancelModal = () => {
    if (!isCancelling) {
      setShowCancelModal(false);
    }
  };

  // Don't render if no timer
  if (remainingTime === null || remainingTime <= 0) {
    return null;
  }

  // Calculate progress
  const totalDuration = 30 * 60 * 1000; // 30 minutes in milliseconds
  const elapsed = totalDuration - remainingTime;
  const progressPercentage = Math.min((elapsed / totalDuration) * 100, 100);

  // Format time display
  const minutes = Math.floor(remainingTime / (60 * 1000));
  const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
  const displayTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Determine color based on remaining time
  const getTimerColor = () => {
    if (minutes < 5) return "bg-red-600"; // Less than 5 minutes
    if (minutes < 10) return "bg-orange-600"; // Less than 10 minutes
    return "bg-teal-600"; // Default
  };

  return (
    <>
      {/* Timer Widget */}
      <div
        className={`fixed bottom-4 right-4 z-40 p-4 text-white rounded-xl shadow-2xl w-full max-w-xs transition-all duration-300 transform hover:scale-[1.02] ${getTimerColor()}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 animate-pulse" />
            <p className="font-semibold text-lg">⏳ Active Treatment</p>
          </div>
          <button
            onClick={handleCancelClick}
            disabled={isCancelling}
            className="text-white/80 hover:text-white hover:bg-white/20 transition-all text-sm px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Cancel treatment process">
            {isCancelling ? "Cancelling..." : "Cancel"}
          </button>
        </div>

        {/* Time Display */}
        <div className="mt-2 text-center">
          <p className="text-4xl font-extrabold tabular-nums tracking-wider">{displayTime}</p>
          <p className="text-sm mt-1 opacity-90">Time Remaining (30 min total)</p>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 w-full bg-white/30 rounded-full h-2 overflow-hidden">
          <div
            className="bg-white h-2 rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Report Info */}
        {activeReportId && (
          <div className="mt-3 pt-3 border-t border-white/30">
            <p className="text-xs text-white/80 text-center">
              Report ID: <span className="font-semibold text-white">#{activeReportId}</span>
            </p>
            <p className="text-xs text-white/70 text-center mt-1">{Math.round(progressPercentage)}% Complete</p>
          </div>
        )}

        {/* Warning for low time */}
        {minutes < 5 && (
          <div className="mt-2 text-center">
            <p className="text-xs text-white font-semibold animate-pulse">⚠️ Less than 5 minutes remaining</p>
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      <Modal open={showCancelModal} onClose={handleCloseCancelModal} title="Cancel Treatment Process" size="lg">
        <div className="p-6">
          {/* Warning Section */}
          <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">Warning: This action cannot be undone</p>
              <p className="text-sm text-red-700 mt-1">
                Cancelling this treatment will stop the active process immediately. All progress will be lost.
              </p>
            </div>
          </div>

          {/* Treatment Info */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 mb-6">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">Treatment Details:</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Report ID:</span>
                <span className="text-sm font-semibold text-gray-900">#{activeReportId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Time Elapsed:</span>
                <span className="text-sm font-semibold text-gray-900">{Math.round(progressPercentage)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Time Remaining:</span>
                <span className="text-sm font-semibold text-gray-900">{displayTime}</span>
              </div>
            </div>
          </div>

          {/* Confirmation Question */}
          <p className="text-center text-gray-700 font-medium mb-6">Are you sure you want to cancel this treatment?</p>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              varient="secondary"
              onClick={handleCloseCancelModal}
              disabled={isCancelling}
              className="px-6 flex items-center">
              <X className="w-4 h-4 mr-2" />
              No, Keep Running
            </Button>

            <Button
              type="button"
              varient="primary"
              onClick={handleConfirmCancel}
              disabled={isCancelling}
              className="px-6 bg-red-600 hover:bg-red-700">
              {isCancelling ? (
                <div className="flex items-center">
                  <LoadingSpinner variant="spinner" size="xs" color="white" />
                  Cancelling...
                </div>
              ) : (
                <div className="flex items-center">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Yes, Cancel Treatment
                </div>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
