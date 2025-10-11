import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Clock, AlertTriangle, X, User, FileText } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTreatmentTimer,
  cancelProcess,
  completeProcess,
  checkExecutionStatus,
} from "../../../../redux/slices/casesSlice";
import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";

export default function ProcessTimer() {
  const dispatch = useDispatch();
  const { treatmentTimerEnd, activeReportId, currentCaseId, activePatientName, activeCaseTitle } = useSelector(
    (state) => state.cases
  );

  const [remainingTime, setRemainingTime] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    if (!treatmentTimerEnd) {
      setRemainingTime(null);
      return;
    }

    const calculateRemainingTime = () => {
      const now = Date.now();
      const difference = treatmentTimerEnd - now;

      if (difference <= 0) {
        if (activeReportId) {
          dispatch(completeProcess(activeReportId))
            .then(() => {
              if (currentCaseId) {
                dispatch(checkExecutionStatus(currentCaseId));
              }
              toast.success("Treatment completed successfully!");
            })
            .catch((error) => {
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

    const initialRemaining = calculateRemainingTime();
    setRemainingTime(initialRemaining);

    if (initialRemaining === 0) {
      return;
    }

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

      if (currentCaseId) {
        dispatch(checkExecutionStatus(currentCaseId));
      }

      setShowCancelModal(false);
      toast.success("Treatment process cancelled successfully.");
    } catch (error) {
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

  if (remainingTime === null || remainingTime <= 0) {
    return null;
  }

  const totalDuration = 30 * 60 * 1000;
  const elapsed = totalDuration - remainingTime;
  const progressPercentage = Math.min((elapsed / totalDuration) * 100, 100);

  const minutes = Math.floor(remainingTime / (60 * 1000));
  const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
  const displayTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const getTimerColor = () => {
    if (minutes < 5) return "bg-red-600";
    if (minutes < 10) return "bg-orange-600";
    return "bg-teal-600";
  };

  return (
    <>
      <div
        className={`fixed bottom-4 right-4 z-50 p-4 text-white rounded-xl shadow-2xl w-full max-w-sm transition-all duration-300 transform hover:scale-[1.02] ${getTimerColor()}`}>
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/20">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 animate-pulse" />
            <p className="font-semibold text-lg">Active Treatment</p>
          </div>
          <button
            onClick={handleCancelClick}
            disabled={isCancelling}
            className="text-white/80 hover:text-white hover:bg-white/20 transition-all text-sm px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Cancel treatment process">
            {isCancelling ? "Cancelling..." : "Cancel"}
          </button>
        </div>

        <div className="mb-3 space-y-2">
          {activePatientName && (
            <div className="flex items-center text-sm bg-white/10 rounded px-3 py-2">
              <User className="w-4 h-4 mr-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/70">Patient</p>
                <p className="font-semibold truncate">{activePatientName}</p>
              </div>
            </div>
          )}
          {activeCaseTitle && (
            <div className="flex items-center text-sm bg-white/10 rounded px-3 py-2">
              <FileText className="w-4 h-4 mr-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/70">Case</p>
                <p className="font-semibold truncate">{activeCaseTitle}</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-2 text-center bg-white/10 rounded-lg p-3">
          <p className="text-4xl font-extrabold tabular-nums tracking-wider">{displayTime}</p>
          <p className="text-sm mt-1 opacity-90">Time Remaining</p>
        </div>

        <div className="mt-3 w-full bg-white/30 rounded-full h-2 overflow-hidden">
          <div
            className="bg-white h-2 rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {activeReportId && (
          <div className="mt-3 pt-3 border-t border-white/30">
            <p className="text-xs text-white/80 text-center">
              Report ID: <span className="font-semibold text-white">#{activeReportId}</span>
            </p>
            <p className="text-xs text-white/70 text-center mt-1">{Math.round(progressPercentage)}% Complete</p>
          </div>
        )}

        {minutes < 5 && (
          <div className="mt-2 text-center">
            <p className="text-xs text-white font-semibold animate-pulse">Less than 5 minutes remaining</p>
          </div>
        )}
      </div>

      <Modal open={showCancelModal} onClose={handleCloseCancelModal} title="Cancel Treatment Process" size="sm">
        <div className="p-6">
          <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">Warning: This action cannot be undone</p>
              <p className="text-sm text-red-700 mt-1">
                Cancelling this treatment will stop the active process immediately. All progress will be lost.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 mb-6">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">Treatment Details:</h4>
            <div className="space-y-2">
              {activePatientName && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Patient:</span>
                  <span className="text-sm font-semibold text-gray-900">{activePatientName}</span>
                </div>
              )}
              {activeCaseTitle && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Case:</span>
                  <span className="text-sm font-semibold text-gray-900">{activeCaseTitle}</span>
                </div>
              )}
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

          <p className="text-center text-gray-700 font-medium mb-6">Are you sure you want to cancel this treatment?</p>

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
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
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
