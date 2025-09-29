import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Loader2, Plus, Trash2, CheckSquare, FolderOpen, Clock, AlertTriangle } from "lucide-react";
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
const newCaseSchema = yup
  .object({
    description: yup.string().required("Case description is required."),
  })
  .required();

// --- Cases List Component (Main View) ---
function CasesList() {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const { cases, status, error } = useSelector((state) => state.cases);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(newCaseSchema),
    mode: "onTouched",
  });


  useEffect(() => {
    if (patientId && (status === "idle" || status === "failed")) {
      dispatch(fetchCases(Number(patientId)));
    }
    if (status === "failed") {
      console.error("Case Fetch Failed. Error:", error);
      toast.error(`Case load failed: ${error}`);
    }
  }, [dispatch, patientId, status, error]);

  const handleOpenCaseModal = (caseId) => {
    dispatch(setCurrentCaseId(caseId));
    dispatch(setCaseModalOpen(true));
  };

  const handleCreateCase = async (data) => {
    const payload = {
      patient_id: Number(patientId),
      title: data.description,
    };
    const result = await dispatch(createCase(payload));

    if (result.meta.requestStatus === "fulfilled") {
      reset();
      setIsNewCaseModalOpen(false);
    } else {
      console.error("Create case dispatch failed:", result.payload);
    }
  };

  const handleDeleteCase = async (caseId) => {
    if (window.confirm("Are you sure you want to delete this case and all its reports?")) {
      setIsDeleting(caseId);
      await dispatch(deleteCase(caseId));
      setIsDeleting(null);
    }
  };

  const handleUpdateStatus = (caseItem) => {
    const newStatus = caseItem.status === "Open" ? "Closed" : "Open";
    dispatch(updateCaseStatus({ caseId: caseItem.id, status: newStatus }));
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case "Open":
        return "bg-green-100 text-green-700 border-green-300";
      case "Closed":
        return "bg-red-100 text-red-700 border-red-300";
      case "On Hold":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-xl mt-8">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">Patient Cases</h2>
        <Button
          varient="primary"
          className="flex items-center text-sm"
          onClick={() => {
            reset();
            setIsNewCaseModalOpen(true);
          }}
          disabled={status === "loading"}>
          <Plus size={16} className="mr-1" /> Create New Case
        </Button>
      </div>
      {/* Loading State */}
      {(status === "loading" || status === "idle") && cases.length === 0 && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          <p className="ml-2 text-gray-600">Loading cases...</p>
        </div>
      )}
      {/* Error State: Show detailed error message */}
      {status === "failed" && error && (
        <div className="flex items-start justify-center p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-1 mr-2" />
          <p className="text-sm font-medium">
            Error loading cases. Please check the network connection or API endpoint:
            <span className="block mt-1 text-xs font-mono bg-red-100 p-1 rounded break-words">{error}</span>
          </p>
        </div>
      )}
      {/* No Data State */}
      {status === "succeeded" && cases.length === 0 && (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          <FolderOpen className="w-10 h-10 mx-auto mb-3" />
          <p>This patient has no cases. Create a new case to start the treatment process.</p>
        </div>
      )}
      {/* List Cases */}
      {status === "succeeded" && cases.length > 0 && (
        <div className="space-y-4">
          {cases.map((caseItem) => (
            <div
              key={caseItem.id}
              className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center transition-shadow duration-200 hover:shadow-md">
              <div className="flex-1 min-w-0 mb-3 md:mb-0">
                <p
                  className="font-semibold text-lg text-gray-900 truncate hover:text-teal-600 transition-colors"
                  onClick={() => handleOpenCaseModal(caseItem.id)}
                  style={{ cursor: "pointer" }}>
                  {caseItem.description}
                </p>

                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full border mt-1 inline-block ${getStatusClasses(
                    caseItem.status
                  )}`}>
                  Status: {caseItem.status}
                </span>
                <p className="text-sm text-gray-500 mt-1">Reports: {caseItem.reports?.length || 0}</p>
              </div>

              <div className="flex flex-wrap gap-2 md:ml-4">
                <Button
                  varient="outline"
                  className="flex items-center justify-center text-xs px-3 py-1.5"
                  onClick={() => handleOpenCaseModal(caseItem.id)}>
                  <FolderOpen size={14} className="mr-1" /> View Reports
                </Button>

                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600"
                  onClick={() => handleUpdateStatus(caseItem)}>
                  <CheckSquare size={14} className="mr-1" />
                  {caseItem.status === "Open" ? "Close Case" : "Reopen Case"}
                </Button>

                <Button
                  varient="primary"
                  className="flex items-center justify-center text-xs px-3 py-1.5 bg-red-500 hover:bg-red-600"
                  disabled={isDeleting === caseItem.id}
                  onClick={() => handleDeleteCase(caseItem.id)}>
                  {isDeleting === caseItem.id ? (
                    <Loader2 size={14} className="mr-1 animate-spin" />
                  ) : (
                    <Trash2 size={14} className="mr-1" />
                  )}
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Modal for creating a new case */}
      <Modal open={isNewCaseModalOpen} onClose={() => setIsNewCaseModalOpen(false)} title="Create New Case" size="sm">
        <form onSubmit={handleSubmit(handleCreateCase)} className="space-y-4">
          <TextInput label="Case Description" name="description" register={register} error={errors.description} />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" varient="secondary" onClick={() => setIsNewCaseModalOpen(false)} className="px-6">
              Cancel
            </Button>

            <Button type="submit" varient="primary" disabled={status === "loading" || !isValid} className="px-6">
              Create
            </Button>
          </div>
        </form>
      </Modal>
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
