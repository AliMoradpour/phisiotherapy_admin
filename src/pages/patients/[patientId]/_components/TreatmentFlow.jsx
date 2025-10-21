import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Plus,
  Trash2,
  CheckSquare,
  FolderOpen,
  AlertTriangle,
  AlertCircle,
  Zap,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  createCase,
  deleteCase,
  updateCaseStatus,
  setCurrentCaseId,
  setCaseModalOpen,
  fetchCases,
} from "../../../../redux/slices/casesSlice";

import { fetchDoctorAllDevices } from "../../../../redux/slices/doctorSlice";

import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import TextInput from "../../../../UI/TextInput";
import LoadingSpinner from "../../../../UI/LoadingSpinner";
import SkeletonLoader from "../../../../UI/SkeletonLoader";
import CaseModalsContainer from "./CaseModals";
import ProcessTimer from "./ProcessTimer";

const newCaseSchema = yup.object({
  title: yup
    .string()
    .transform((value) => value?.trim() || "")
    .required("Case title is required.")
    .min(3, "Case title must be at least 3 characters"),
});

function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  caseTitle,
}) {
  return (
    <Modal open={isOpen} onClose={onClose} title="Confirm Deletion" size="lg">
      <div className="space-y-3">
        <div className="flex items-start space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-red-800">
              Warning: This action cannot be undone
            </p>
            <p className="text-xs text-red-700 mt-0.5">
              Deleting this case will permanently remove all associated reports
              and data.
            </p>
          </div>
        </div>

        {caseTitle && (
          <div className="p-2 bg-gray-50 rounded border border-gray-200">
            <p className="text-xs text-gray-600">You are about to delete:</p>
            <p className="text-xs font-semibold text-gray-900 mt-0.5">
              {caseTitle}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            varient="secondary"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 text-sm"
          >
            Cancel
          </Button>

          <Button
            type="button"
            varient="primary"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 text-sm bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? (
              <div className="flex items-center">
                <LoadingSpinner
                  variant="spinner"
                  size="xs"
                  color="white"
                  className="mr-1.5"
                />
                Deleting...
              </div>
            ) : (
              <div className="flex items-center">
                <Trash2 size={14} className="mr-1.5" />
                Delete Case
              </div>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function CasesList() {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const { cases, status, error, loadingCaseIds } = useSelector(
    (state) => state.cases
  );
  const { devices } = useSelector((state) => state.doctor);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    caseId: null,
    caseTitle: null,
  });
  const [blockDeleteModal, setBlockDeleteModal] = useState({
    isOpen: false,
    reason: "",
  });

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

  useEffect(() => {
    if (patientId) {
      dispatch(fetchCases(Number(patientId)));
      dispatch(fetchDoctorAllDevices());
    }
  }, [dispatch, patientId]);

  useEffect(() => {
    if (status === "failed" && error) {
      toast.error(`Failed to load cases: ${error}`);
    }
  }, [status, error]);

  const checkCaseHasActiveProcess = (caseId) => {
    const caseReports = cases.find((c) => c.case_id === caseId)?.reports || [];

    const hasActiveProcessInDevices = devices.some((device) => {
      if (!device.is_running || !device.busy_report_id) return false;

      return caseReports.some((report) => {
        const reportId = report.report_id || report.id;
        return reportId === device.busy_report_id;
      });
    });

    const hasIncompleteReport = caseReports.some(
      (report) => report.is_done === false
    );

    return {
      hasActive: hasActiveProcessInDevices,
      hasIncomplete: hasIncompleteReport,
      activeReports: caseReports.filter((report) => report.is_done === false),
    };
  };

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
        await dispatch(fetchCases(Number(patientId)));
        reset();
        setIsNewCaseModalOpen(false);
        toast.success("Case created successfully!");
      } else {
        toast.error(result.payload || "Failed to create case");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    }
  };

  const handleOpenDeleteModal = (caseId, caseTitle) => {
    const processCheck = checkCaseHasActiveProcess(caseId);

    if (processCheck.hasActive) {
      setBlockDeleteModal({
        isOpen: true,
        reason: "active",
        caseTitle: caseTitle,
        details:
          "This case has an active treatment process running. Please wait for the treatment to complete or cancel it before deleting the case.",
      });
      return;
    }

    if (processCheck.hasIncomplete) {
      setBlockDeleteModal({
        isOpen: true,
        reason: "incomplete",
        caseTitle: caseTitle,
        details: `This case has ${processCheck.activeReports.length} incomplete report(s). Please complete or remove all reports before deleting the case.`,
      });
      return;
    }

    setDeleteModalState({
      isOpen: true,
      caseId: caseId,
      caseTitle: caseTitle,
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalState({ isOpen: false, caseId: null, caseTitle: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalState.caseId) {
      toast.error("Invalid case ID");
      return;
    }

    try {
      const result = await dispatch(deleteCase(deleteModalState.caseId));

      if (deleteCase.fulfilled.match(result)) {
        handleCloseDeleteModal();
      } else {
        toast.error(result.payload || "Failed to delete case");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    }
  };

  const handleUpdateStatus = async (caseItem) => {
    const processCheck = checkCaseHasActiveProcess(caseItem.case_id);

    if (processCheck.hasActive && caseItem.case_status === "active") {
      toast.warning(
        "Cannot close case with active treatment process. Please wait for completion."
      );
      return;
    }

    const newStatus = caseItem.case_status === "active" ? "closed" : "active";

    try {
      const result = await dispatch(
        updateCaseStatus({ caseId: caseItem.case_id, status: newStatus })
      );

      if (updateCaseStatus.rejected.match(result)) {
        toast.error(result.payload || "Failed to update case status");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    }
  };

  const getStatusClasses = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700 border-green-300";
      case "closed":
        return "bg-red-100 text-red-700 border-red-300";
      case "on hold":
        return "text-yellow-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatusDisplay = (status) => {
    return (
      status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() ||
      "Unknown"
    );
  };

  const isLoading = status === "loading";
  const hasCases = cases && cases.length > 0;

  return (
    <div className="bg-white p-3 sm:p-4 rounded-lg mt-6">
      <div className="flex justify-between items-center mb-4 border-b pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">
          Patient Cases
        </h2>
        <Button
          varient="primary"
          className="flex items-center text-xs px-3 py-1.5"
          onClick={() => {
            reset();
            setIsNewCaseModalOpen(true);
          }}
          disabled={isLoading}
        >
          <Plus size={14} className="mr-1" /> Create New Case
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <SkeletonLoader variant="list" count={3} />
        </div>
      )}

      {!isLoading && status === "failed" && error && (
        <div className="flex items-start justify-center p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 mr-2" />
          <div>
            <p className="text-xs font-medium">
              Error loading cases. Please check your connection and try again.
            </p>
            <p className="text-xs font-mono bg-red-100 p-1.5 rounded mt-1.5 break-words">
              {typeof error === "object" ? JSON.stringify(error) : error}
            </p>
            <Button
              varient="primary"
              className="mt-2 text-xs px-3 py-1"
              onClick={() => dispatch(fetchCases(Number(patientId)))}
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {!isLoading && status === "succeeded" && !hasCases && (
        <div className="text-center py-6 text-sm text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
          <FolderOpen className="w-8 h-8 mx-auto mb-2" />
          <p>
            This patient has no cases. Create a new case to start the treatment
            process.
          </p>
        </div>
      )}

      {!isLoading && status === "succeeded" && hasCases && (
        <div className="space-y-3">
          {cases.map((caseItem, index) => {
            const uniqueKey =
              caseItem.case_id || `case-${index}-${caseItem.case_title}`;
            const loadingType = loadingCaseIds[caseItem.case_id];
            const isCaseLoading = !!loadingType;
            const isDeleting = loadingType === "deleting";
            const isUpdatingStatus = loadingType === "updating";

            const processCheck = checkCaseHasActiveProcess(caseItem.case_id);
            const hasActiveProcess = processCheck.hasActive;

            return (
              <div
                key={uniqueKey}
                className="bg-gray-50 p-3 rounded-lg border-2 flex flex-col md:flex-row justify-between items-start md:items-center border-gray-200
                "
              >
                <div className="flex-1 min-w-0 mb-2 md:mb-0">
                  <div className="flex items-center gap-2">
                    <p
                      className="font-semibold text-base text-black truncate cursor-pointer"
                      onClick={() => handleOpenCaseModal(caseItem.case_id)}
                    >
                      {caseItem.case_title || "Untitled Case"}
                    </p>
                    {hasActiveProcess && (
                      <span className="flex items-center text-xs font-medium px-2 py-0.5 rounded-full animate-pulse bg-yellow-100 text-yellow-700 border border-yellow-200">
                        <Zap size={10} className="mr-1 animate-pulse" />
                        Active Treatment
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded-full border mt-1 inline-block ${getStatusClasses(
                      caseItem.case_status
                    )}`}
                  >
                    Status: {getStatusDisplay(caseItem.case_status)}
                  </span>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Reports: {caseItem.reports?.length || 0}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 md:ml-3">
                  <Button
                    varient="outline"
                    className="flex items-center justify-center text-xs px-2.5 py-1"
                    onClick={() => handleOpenCaseModal(caseItem.case_id)}
                    disabled={isCaseLoading}
                  >
                    <FolderOpen size={12} className="mr-1" /> View Reports
                  </Button>

                  <Button
                    varient="primary"
                    className="flex items-center justify-center text-xs px-2.5 py-1 bg-yellow-500 hover:bg-yellow-600"
                    onClick={() => handleUpdateStatus(caseItem)}
                    disabled={isCaseLoading}
                  >
                    {isUpdatingStatus ? (
                      <LoadingSpinner
                        variant="spinner"
                        size="xs"
                        color="white"
                        className="mr-1"
                      />
                    ) : (
                      <CheckSquare size={12} className="mr-1" />
                    )}
                    {caseItem.case_status?.toLowerCase() === "active"
                      ? "Close"
                      : "Reopen"}
                  </Button>

                  <Button
                    varient="primary"
                    className={`flex items-center justify-center text-xs px-2.5 py-1 ${
                      hasActiveProcess
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-red-500 hover:bg-red-600"
                    }`}
                    disabled={isCaseLoading || hasActiveProcess}
                    onClick={() =>
                      handleOpenDeleteModal(
                        caseItem.case_id,
                        caseItem.case_title
                      )
                    }
                  >
                    {isDeleting ? (
                      <LoadingSpinner
                        variant="spinner"
                        size="xs"
                        color="white"
                        className="mr-1"
                      />
                    ) : (
                      <Trash2 size={12} className="mr-1" />
                    )}
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={isNewCaseModalOpen}
        onClose={() => setIsNewCaseModalOpen(false)}
        title="Create New Case"
        size="sm"
      >
        <form onSubmit={handleSubmit(handleCreateCase)} className="space-y-3">
          <TextInput
            label="Case Title"
            name="title"
            register={register}
            error={errors.title}
          />

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              varient="secondary"
              onClick={() => setIsNewCaseModalOpen(false)}
              className="px-4 text-sm"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              varient="primary"
              disabled={status === "loading"}
              className="px-4 text-sm"
            >
              {status === "loading" ? (
                <div className="flex items-center">
                  <LoadingSpinner
                    variant="spinner"
                    size="xs"
                    color="white"
                    className="mr-1.5"
                  />
                  Creating...
                </div>
              ) : (
                "Create"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmationModal
        isOpen={deleteModalState.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        isDeleting={loadingCaseIds[deleteModalState.caseId] === "deleting"}
        caseTitle={deleteModalState.caseTitle}
      />

      <Modal
        open={blockDeleteModal.isOpen}
        onClose={() =>
          setBlockDeleteModal({
            isOpen: false,
            reason: "",
            caseTitle: "",
            details: "",
          })
        }
        title="Cannot Delete Case"
        size="lg"
      >
        <div className="p-6">
          <div className="flex items-start space-x-3 p-4 bg-yellow-50 border border-yellow-300 rounded-lg mb-4">
            <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-yellow-800 mb-2">
                Action Blocked:{" "}
                {blockDeleteModal.reason === "active"
                  ? "Active Treatment Running"
                  : "Incomplete Reports"}
              </p>
              <p className="text-sm text-yellow-700">
                {blockDeleteModal.details}
              </p>
            </div>
          </div>

          {blockDeleteModal.caseTitle && (
            <div className="p-3 bg-gray-50 rounded border border-gray-200 mb-4">
              <p className="text-xs text-gray-600">Case:</p>
              <p className="text-sm font-semibold text-gray-900">
                {blockDeleteModal.caseTitle}
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-xs text-blue-800 font-semibold mb-1">
              What should I do?
            </p>
            <ul className="text-xs text-blue-700 space-y-1 ml-4 list-disc">
              {blockDeleteModal.reason === "active" ? (
                <>
                  <li>Wait for the active treatment process to complete</li>
                  <li>
                    Or cancel the active treatment from the case reports view
                  </li>
                  <li>Then try deleting the case again</li>
                </>
              ) : (
                <>
                  <li>Complete all pending treatment reports</li>
                  <li>Or delete the incomplete reports individually</li>
                  <li>Then try deleting the case again</li>
                </>
              )}
            </ul>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              varient="primary"
              onClick={() =>
                setBlockDeleteModal({
                  isOpen: false,
                  reason: "",
                  caseTitle: "",
                  details: "",
                })
              }
            >
              I Understand
            </Button>
          </div>
        </div>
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
