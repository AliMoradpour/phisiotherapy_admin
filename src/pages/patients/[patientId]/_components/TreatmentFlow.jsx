import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Loader2, Plus, Trash2, CheckSquare, FolderOpen, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import {
  clearTreatmentTimer,
  createCase,
  deleteCase,
  updateCaseStatus,
  setCurrentCaseId,
  setCaseModalOpen,
  fetchCases,
} from "../../../../redux/slices/casesSlice";

import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import TextInput from "../../../../UI/TextInput";
import CaseModalsContainer from "./CaseModals";

function ProcessTimer() {
  const dispatch = useDispatch();
  const treatmentTimerEnd = useSelector((state) => state.cases.treatmentTimerEnd);
  const [remainingTime, setRemainingTime] = useState(null);

  useEffect(() => {
    if (!treatmentTimerEnd) {
      setRemainingTime(null);
      return;
    }

    const calculateRemainingTime = () => {
      const now = Date.now();
      const difference = treatmentTimerEnd - now;

      if (difference <= 0) {
        dispatch(clearTreatmentTimer());
        toast.info("Treatment time has ended.");
        return 0;
      }
      return difference;
    };

    setRemainingTime(calculateRemainingTime());

    const interval = setInterval(() => {
      const newRemainingTime = calculateRemainingTime();
      setRemainingTime(newRemainingTime);
      if (newRemainingTime === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [treatmentTimerEnd, dispatch]);

  if (remainingTime === null || remainingTime <= 0) {
    return null;
  }

  const totalDuration = 30 * 60 * 1000;
  const elapsed = totalDuration - remainingTime;
  const progressPercentage = (elapsed / totalDuration) * 100;

  const minutes = Math.floor(remainingTime / (60 * 1000));
  const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
  const displayTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="fixed bottom-4 right-4 z-40 p-4 bg-teal-600 text-white rounded-xl shadow-2xl w-full max-w-xs transition-all duration-300 transform hover:scale-[1.02]">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 animate-pulse" />
          <p className="font-semibold text-lg">Active Treatment</p>
        </div>
        <button
          onClick={() => {
            dispatch(clearTreatmentTimer());
            toast.warning("Treatment manually stopped.");
          }}
          className="text-white/80 hover:text-white transition-colors text-sm underline">
          Stop
        </button>
      </div>

      <div className="mt-2 text-center">
        <p className="text-4xl font-extrabold">{displayTime}</p>
        <p className="text-sm mt-1">Time Remaining (30 min)</p>
      </div>

      <div className="mt-3 w-full bg-white/30 rounded-full h-2">
        <div
          className="bg-white h-2 rounded-full transition-all duration-1000 ease-linear"
          style={{ width: `${progressPercentage}%` }}></div>
      </div>
    </div>
  );
}

// --- Validation Schema ---
const newCaseSchema = yup.object({
  title: yup
    .string()
    .transform((value) => value?.trim() || "")
    .required("Case title is required.")
    .min(3, "Case title must be at least 3 characters"),
});

// --- Delete Confirmation Modal Component ---
function DeleteConfirmationModal({ isOpen, onClose, onConfirm, isDeleting, caseTitle }) {
  return (
    <Modal open={isOpen} onClose={onClose} title="Confirm Deletion" size="sm">
      <div className="space-y-4">
        <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800">Warning: This action cannot be undone</p>
            <p className="text-sm text-red-700 mt-1">
              Deleting this case will permanently remove all associated reports and data.
            </p>
          </div>
        </div>

        {caseTitle && (
          <div className="p-3 bg-gray-50 rounded border border-gray-200">
            <p className="text-sm text-gray-600">You are about to delete:</p>
            <p className="text-sm font-semibold text-gray-900 mt-1">{caseTitle}</p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button 
            type="button" 
            varient="secondary" 
            onClick={onClose}
            disabled={isDeleting}
            className="px-6">
            Cancel
          </Button>

          <Button 
            type="button" 
            varient="primary" 
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-6 bg-red-600 hover:bg-red-700">
            {isDeleting ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} className="mr-2" />
                Delete Case
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// --- Cases List Component (Main View) ---
function CasesList() {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const { cases, status, error } = useSelector((state) => state.cases);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState({ isOpen: false, caseId: null, caseTitle: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(newCaseSchema),
    mode: "onSubmit",
    defaultValues: {
      title: "",
    },
  });

  // Fetch cases only once when component mounts or patientId changes
  useEffect(() => {
    if (patientId) {
      dispatch(fetchCases(Number(patientId)));
    }
  }, [dispatch, patientId]);

  // Handle errors separately
  useEffect(() => {
    if (status === "failed" && error) {
      console.error("Case Fetch Failed. Error:", error);
      toast.error(`Failed to load cases: ${error}`);
    }
  }, [status, error]);

  const handleOpenCaseModal = (caseId) => {
    dispatch(setCurrentCaseId(caseId));
    dispatch(setCaseModalOpen(true));
  };

  const handleCreateCase = async (data) => {
    const payload = {
      patient_id: Number(patientId),
      title: data.title,
    };
    
    try {
      const result = await dispatch(createCase(payload));

      if (createCase.fulfilled.match(result)) {
        reset();
        setIsNewCaseModalOpen(false);
      } else {
        console.error("Create case failed:", result.payload);
        toast.error(result.payload || "Failed to create case");
      }
    } catch (err) {
      console.error("Unexpected error creating case:", err);
      toast.error("An unexpected error occurred");
    }
  };

  const handleOpenDeleteModal = (caseId, caseTitle) => {
    setDeleteModalState({
      isOpen: true,
      caseId: caseId,
      caseTitle: caseTitle,
    });
  };

  const handleCloseDeleteModal = () => {
    if (!isDeleting) {
      setDeleteModalState({ isOpen: false, caseId: null, caseTitle: null });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.caseId) {
      toast.error("Invalid case ID");
      return;
    }

    setIsDeleting(true);
    
    try {
      const result = await dispatch(deleteCase(deleteModalState.caseId));
      
      if (deleteCase.fulfilled.match(result)) {
        handleCloseDeleteModal();
      } else {
        toast.error(result.payload || "Failed to delete case");
      }
    } catch (err) {
      console.error("Unexpected error deleting case:", err);
      toast.error("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateStatus = async (caseItem) => {
    const newStatus = caseItem.case_status === "active" ? "closed" : "active";
    setIsUpdatingStatus(caseItem.case_id);
    
    try {
      const result = await dispatch(updateCaseStatus({ caseId: caseItem.case_id, status: newStatus }));
      
      if (updateCaseStatus.rejected.match(result)) {
        toast.error(result.payload || "Failed to update case status");
      }
    } catch (err) {
      console.error("Unexpected error updating status:", err);
      toast.error("An unexpected error occurred");
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const getStatusClasses = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700 border-green-300";
      case "closed":
        return "bg-red-100 text-red-700 border-red-300";
      case "on hold":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatusDisplay = (status) => {
    return status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() || "Unknown";
  };

  const isLoading = status === "loading";
  const hasCases = cases && cases.length > 0;

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg mt-8">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">Patient Cases</h2>
        <Button
          varient="primary"
          className="flex items-center text-sm"
          onClick={() => {
            reset();
            setIsNewCaseModalOpen(true);
          }}
          disabled={isLoading}>
          <Plus size={16} className="mr-1" /> Create New Case
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          <p className="ml-2 text-gray-600">Loading cases...</p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && status === "failed" && error && (
        <div className="flex items-start justify-center p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-1 mr-2" />
          <div>
            <p className="text-sm font-medium">
              Error loading cases. Please check your connection and try again.
            </p>
            <p className="text-xs font-mono bg-red-100 p-2 rounded mt-2 break-words">{error}</p>
            <Button
              varient="primary"
              className="mt-3 text-xs"
              onClick={() => dispatch(fetchCases(Number(patientId)))}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* No Data State */}
      {!isLoading && status === "succeeded" && !hasCases && (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          <FolderOpen className="w-10 h-10 mx-auto mb-3" />
          <p>This patient has no cases. Create a new case to start the treatment process.</p>
        </div>
      )}

      {/* List Cases */}
      {!isLoading && status === "succeeded" && hasCases && (
        <div className="space-y-4">
          {cases.map((caseItem) => (
            <div
              key={caseItem.case_id}
              className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center transition-shadow duration-200 hover:shadow-md">
              <div className="flex-1 min-w-0 mb-3 md:mb-0">
                <p
                  className="font-semibold text-lg text-gray-900 truncate hover:text-teal-600 transition-colors cursor-pointer"
                  onClick={() => handleOpenCaseModal(caseItem.case_id)}>
                  {caseItem.case_title}
                </p>

                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full border mt-1 inline-block ${getStatusClasses(
                    caseItem.case_status
                  )}`}>
                  Status: {getStatusDisplay(caseItem.case_status)}
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  Reports: {caseItem.reports?.length || 0}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 md:ml-4">
                <Button
                  varient="outline"
                  className="flex items-center justify-center text-xs px-3 py-1.5"
                  onClick={() => handleOpenCaseModal(caseItem.case_id)}>
                  <FolderOpen size={14} className="mr-1" /> View Reports
                </Button>

                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600"
                  onClick={() => handleUpdateStatus(caseItem)}
                  disabled={isUpdatingStatus === caseItem.case_id}>
                  {isUpdatingStatus === caseItem.case_id ? (
                    <Loader2 size={14} className="mr-1 animate-spin" />
                  ) : (
                    <CheckSquare size={14} className="mr-1" />
                  )}
                  {caseItem.case_status?.toLowerCase() === "active" ? "Close Case" : "Reopen Case"}
                </Button>

                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-red-500 hover:bg-red-600"
                  disabled={isDeleting}
                  onClick={() => handleOpenDeleteModal(caseItem.case_id, caseItem.case_title)}>
                  <Trash2 size={14} className="mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for creating a new case */}
      <Modal 
        open={isNewCaseModalOpen} 
        onClose={() => setIsNewCaseModalOpen(false)} 
        title="Create New Case" 
        size="sm">
        <form onSubmit={handleSubmit(handleCreateCase)} className="space-y-4">
          <TextInput 
            label="Case Title" 
            name="title" 
            register={register} 
            error={errors.title} 
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              varient="secondary" 
              onClick={() => setIsNewCaseModalOpen(false)} 
              className="px-6">
              Cancel
            </Button>

            <Button 
              type="submit" 
              varient="primary" 
              disabled={isLoading}
              className="px-6">
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalState.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        caseTitle={deleteModalState.caseTitle}
      />
    </div>
  );
}

export default function TreatmentFlow() {
  return (
    <>
      <CasesList />
      <CaseModalsContainer />
      <ProcessTimer />
    </>
  );
}