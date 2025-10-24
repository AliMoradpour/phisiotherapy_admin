import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  Loader2,
  Plus,
  Trash2,
  CheckSquare,
  FolderOpen,
  Clock,
  AlertTriangle,
  AlertCircle,
  X,
  Zap,
  FileText,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchDoctorAllDevices } from "../../../../redux/slices/doctorSlice";
import {
  setCaseModalOpen,
  setNewReportModalOpen,
  setDeviceSelectModalOpen,
  setReportDetailsModalOpen,
  createReport,
  startTreatmentProcess,
  setCurrentReport,
  fetchTreatmentQuestions,
  checkExecutionStatus,
  cancelProcess,
  setPendingReportData,
  clearPendingReportData,
  fetchCases,
  clearExecutionStatus,
  selectActiveTreatmentForCase,
  selectExecutionStatusForCase,
} from "../../../../redux/slices/casesSlice";

import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import ReportDetailsUI from "./ReportDetailsUI";
import TextInput from "../../../../UI/TextInput";
import LoadingSpinner from "../../../../UI/LoadingSpinner";
import SkeletonLoader from "../../../../UI/SkeletonLoader";
import { useParams } from "react-router-dom";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
];

const formatFileSize = (bytes) => {
  return (bytes / 1024 / 1024).toFixed(2);
};

const validateFile = (file) => {
  if (!file) return { valid: false, error: "No file selected" };

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size must be less than ${formatFileSize(MAX_FILE_SIZE)} MB`,
    };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Please select a valid image file (JPEG, PNG, GIF)",
    };
  }

  return { valid: true };
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

function ReportDetailsModal() {
  const dispatch = useDispatch();
  const { isReportDetailsModalOpen, currentReport } = useSelector(
    (state) => state.cases
  );

  const handleClose = () => dispatch(setReportDetailsModalOpen(false));

  return (
    <Modal
      open={isReportDetailsModalOpen}
      onClose={handleClose}
      title={"Report Details"}
      size="full"
    >
      {currentReport ? (
        <ReportDetailsUI reportData={currentReport} />
      ) : (
        <div className="p-8 text-center text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No report details to display.</p>
        </div>
      )}
    </Modal>
  );
}

function SelectDeviceModal() {
  const dispatch = useDispatch();
  const { isDeviceSelectModalOpen, pendingReportData, currentCaseId } =
    useSelector((state) => state.cases);
  const {
    devices,
    isLoading: devicesLoading,
    patients,
  } = useSelector((state) => state.doctor);
  const { cases } = useSelector((state) => state.cases);
  const { patientId } = useParams();

  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isDeviceSelectModalOpen && devices.length === 0) {
      dispatch(fetchDoctorAllDevices());
    }
  }, [isDeviceSelectModalOpen, devices.length, dispatch]);

  useEffect(() => {
    if (!isDeviceSelectModalOpen) {
      setSelectedDeviceId(null);
      setIsProcessing(false);
    }
  }, [isDeviceSelectModalOpen]);

  const handleStartProcess = async () => {
    if (!selectedDeviceId) {
      toast.warning("Please select a device first.");
      return;
    }

    if (!pendingReportData) {
      toast.error("No report data found. Please try again.");
      dispatch(setDeviceSelectModalOpen(false));
      dispatch(setNewReportModalOpen(true));
      return;
    }

    const selectedDevice = devices.find(
      (d) => (d.device_id || d.id) === selectedDeviceId
    );

    if (selectedDevice?.is_running) {
      toast.error(
        "This device is currently in use. Please select another device."
      );
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("description", pendingReportData.description);
      formData.append("questions", JSON.stringify(pendingReportData.questions));
      formData.append("is_done", "false");

      const base64Response = await fetch(pendingReportData.fileBase64);
      const blob = await base64Response.blob();
      const file = new File([blob], pendingReportData.fileName, {
        type: pendingReportData.fileType,
      });
      formData.append("file", file);

      const reportResult = await dispatch(
        createReport({
          caseId: pendingReportData.caseId,
          reportData: formData,
        })
      );

      if (createReport.rejected.match(reportResult)) {
        throw new Error(
          reportResult.payload?.message || "Failed to create report"
        );
      }

      const createdReport = reportResult.payload.report;

      const currentCase = cases.find((c) => c.case_id === currentCaseId);
      const casePatientId = currentCase?.patient_id;
      const patient = patients.find(
        (p) => (p.patient_id || p.id) === casePatientId
      );

      const patientName = patient
        ? `${patient.name} ${patient.lastname}`
        : "Unknown Patient";
      const caseTitle = currentCase?.case_title || "Unknown Case";

      const processResult = await dispatch(
        startTreatmentProcess({
          deviceId: selectedDeviceId,
          reportId: createdReport.report_id,
          patientName: patientName,
          caseTitle: caseTitle,
          caseId: currentCaseId,
          patientId: casePatientId,
        })
      );

      if (startTreatmentProcess.rejected.match(processResult)) {
        throw new Error("Failed to start treatment process");
      }

      await dispatch(fetchDoctorAllDevices());

      if (patientId) {
        await dispatch(fetchCases(Number(patientId)));
      }

      if (currentCaseId) {
        await dispatch(checkExecutionStatus(currentCaseId));
      }

      dispatch(clearPendingReportData());
      dispatch(setDeviceSelectModalOpen(false));
      setSelectedDeviceId(null);

      toast.success("Treatment started successfully!");
    } catch (error) {
      toast.error(
        error.message || "Failed to start treatment. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    if (isProcessing) {
      toast.warning("Please wait while we process your request...");
      return;
    }

    dispatch(clearPendingReportData());
    dispatch(setDeviceSelectModalOpen(false));
    setSelectedDeviceId(null);
    toast.info("Report creation cancelled.");
  };

  const availableDevices = devices.filter(
    (device) => !device.is_running && device.is_online
  );
  const busyDevices = devices.filter(
    (device) => device.is_running || !device.is_online
  );

  return (
    <Modal
      open={isDeviceSelectModalOpen}
      onClose={handleCancel}
      title="Select Device for Treatment"
      size="lg"
    >
      <div className="space-y-6">
        {pendingReportData && (
          <div className="flex p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 mr-3" />
            <div className="flex-1">
              <p className="text-sm text-blue-800 font-semibold">
                Ready to Create Report
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Description: {pendingReportData.description}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                File: {pendingReportData.fileName}
              </p>
            </div>
          </div>
        )}

        {devicesLoading && (
          <div className="space-y-4">
            <SkeletonLoader variant="card" count={2} />
          </div>
        )}

        {!devicesLoading && devices.length === 0 && (
          <div className="text-center py-8 text-red-500">
            <AlertTriangle className="w-10 h-10 mx-auto mb-3" />
            <p className="font-medium">No devices found!</p>
            <p className="text-sm mt-1">Please contact your administrator.</p>
          </div>
        )}

        {!devicesLoading &&
          availableDevices.length === 0 &&
          devices.length > 0 && (
            <div className="text-center py-8 text-orange-500">
              <Clock className="w-10 h-10 mx-auto mb-3" />
              <p className="font-medium">All devices are currently in use</p>
              <p className="text-sm mt-1">
                Please wait for a device to become available or use a different
                device.
              </p>
            </div>
          )}

        {!devicesLoading && availableDevices.length > 0 && (
          <>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                Available Devices ({availableDevices.length})
              </h3>
              <div className="grid grid-cols-2 gap-4 max-h-80 overflow-y-auto p-1">
                {availableDevices.map((device) => {
                  const deviceId = device.device_id || device.id;
                  const isSelected = selectedDeviceId === deviceId;

                  return (
                    <div
                      key={deviceId}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                        isSelected
                          ? "border-teal-500 bg-teal-50 shadow-md"
                          : "border-gray-300 hover:border-teal-400 bg-white"
                      }`}
                      onClick={() => setSelectedDeviceId(deviceId)}
                    >
                      <Zap
                        size={20}
                        className={`mb-2 ${
                          isSelected ? "text-teal-600" : "text-gray-500"
                        }`}
                      />
                      <p className="font-semibold text-gray-800 truncate">
                        {device.device_name ||
                          device.name ||
                          `Device #${deviceId}`}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        ID: {deviceId}
                      </p>
                      <div className="mt-2 flex items-center text-xs text-green-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                        Available
                      </div>
                      {isSelected && (
                        <div className="mt-2 flex items-center text-xs text-teal-600 font-medium">
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Selected
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {busyDevices.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">
                  Unavailable Devices ({busyDevices.length})
                </h3>
                <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto p-1">
                  {busyDevices.map((device) => {
                    const deviceId = device.device_id || device.id;
                    return (
                      <div
                        key={deviceId}
                        className="p-4 rounded-lg border-2 border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                      >
                        <Zap size={20} className="mb-2 text-gray-400" />
                        <p className="font-semibold text-gray-600 truncate">
                          {device.device_name ||
                            device.name ||
                            `Device #${deviceId}`}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          ID: {deviceId}
                        </p>
                        <div className="mt-2 flex items-center text-xs text-red-600">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse"></div>
                          {device.is_running && "In Use"}
                          {!device.is_online && !device.is_running && "Offline"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-t-gray-200">
          <Button
            type="button"
            varient="secondary"
            onClick={handleCancel}
            className="px-6"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            varient="primary"
            onClick={handleStartProcess}
            disabled={!selectedDeviceId || isProcessing || devicesLoading}
            className="px-6 flex items-center"
          >
            {isProcessing ? (
              <>
                <LoadingSpinner
                  variant="dots"
                  size="sm"
                  color="white"
                  className="mr-2"
                />
                Creating & Starting...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Create Report & Start
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function NoDeviceAccessModal({ isOpen, onClose }) {
  return (
    <Modal open={isOpen} onClose={onClose} title="No Device Access" size="md">
      <div className="p-6 text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
          <Zap className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Cannot Create Report
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          You don't have access to any devices. Device access is required to
          create treatment reports.
        </p>
        <p className="text-sm text-gray-700 font-semibold mb-6">
          Please contact your administrator to assign you a device before
          creating reports.
        </p>
        <div className="flex justify-center gap-4">
          <Button varient="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            varient="primary"
            onClick={() => {
              window.location.href =
                "mailto:admin@yourcompany.com?subject=Request Device Access";
            }}
          >
            Contact Admin
          </Button>
        </div>
      </div>
    </Modal>
  );
}

const newReportSchema = yup.object({
  description: yup
    .string()
    .transform((value) => value?.trim() || "")
    .required("Report description is required.")
    .min(5, "Description must be at least 5 characters"),
});

function NewReportModal() {
  const dispatch = useDispatch();
  const {
    isNewReportModalOpen,
    currentCaseId,
    treatmentQuestions,
    questionsStatus,
  } = useSelector((state) => state.cases);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  useEffect(() => {
    if (isNewReportModalOpen) {
      dispatch(fetchTreatmentQuestions());
    }
  }, [isNewReportModalOpen, dispatch]);

  const dynamicSchema = useMemo(() => {
    const schemaFields = {
      description: yup
        .string()
        .required("Report description is required.")
        .min(5, "Description must be at least 5 characters"),
    };

    if (treatmentQuestions && treatmentQuestions.length > 0) {
      treatmentQuestions.forEach((question, index) => {
        schemaFields[`question_${index}`] = yup.string().optional();
      });
    }

    return yup.object().shape(schemaFields);
  }, [treatmentQuestions]);

  const defaultValues = useMemo(() => {
    const defaults = { description: "" };

    if (treatmentQuestions && treatmentQuestions.length > 0) {
      treatmentQuestions.forEach((question, index) => {
        defaults[`question_${index}`] = "";
      });
    }

    return defaults;
  }, [treatmentQuestions]);

  const formKey = useMemo(() => {
    return `form-${treatmentQuestions?.length || 0}`;
  }, [treatmentQuestions]);

  const form = useForm({
    resolver: yupResolver(dynamicSchema),
    mode: "onChange",
    defaultValues: defaultValues,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (!isNewReportModalOpen) {
      reset(defaultValues);
      setSelectedFile(null);
      setIsSubmitting(false);
      setFileInputKey(Date.now());
    }
  }, [isNewReportModalOpen, reset, defaultValues]);

  const handleClose = () => {
    if (isSubmitting) {
      toast.warning("Please wait for the report to be submitted.");
      return;
    }
    dispatch(setNewReportModalOpen(false));
  };

  const onSubmit = async (data) => {
    if (!currentCaseId) {
      toast.error("No case selected. Please try again.");
      return;
    }

    if (!selectedFile) {
      toast.error(
        "Please select an image file. It is required for creating a report."
      );
      return;
    }

    const trimmedDescription = data.description?.trim();
    if (!trimmedDescription || trimmedDescription.length < 5) {
      toast.error(
        "Please provide a valid report description (minimum 5 characters)."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const questionsObject = {};

      if (treatmentQuestions && treatmentQuestions.length > 0) {
        treatmentQuestions.forEach((question, index) => {
          const fieldKey = `question_${index}`;
          const answer = data[fieldKey]?.trim() || "";
          questionsObject[question] = answer;
        });
      }

      questionsObject.created_at = new Date().toISOString();

      const fileBase64 = await fileToBase64(selectedFile);

      dispatch(
        setPendingReportData({
          caseId: currentCaseId,
          description: trimmedDescription,
          fileName: selectedFile.name,
          fileType: selectedFile.type,
          fileBase64: fileBase64,
          questions: questionsObject,
        })
      );

      dispatch(setNewReportModalOpen(false));
      dispatch(setDeviceSelectModalOpen(true));

      toast.info("Please select a device to continue...");
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validation = validateFile(file);

    if (!validation.valid) {
      toast.error(validation.error);
      e.target.value = "";
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setFileInputKey(Date.now());
  };

  const canSubmit = selectedFile && !isSubmitting;

  if (questionsStatus === "loading") {
    return (
      <Modal
        open={isNewReportModalOpen}
        onClose={handleClose}
        title="Create New Treatment Report"
        size="full"
      >
        <div className="p-8">
          <SkeletonLoader variant="form" count={5} />
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={isNewReportModalOpen}
      onClose={handleClose}
      title="Create New Treatment Report"
      size="full"
    >
      <form
        key={formKey}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 p-4"
      >
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-4 flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            General Information
          </h4>
          <TextInput
            label={"Report Description"}
            name={"description"}
            register={register}
            error={errors.description}
          />
        </div>

        {questionsStatus === "failed" ? (
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5 mr-3" />
              <div className="flex-1">
                <p className="text-red-700 text-sm font-semibold">
                  Failed to load assessment questions
                </p>
                <p className="text-red-600 text-xs mt-1">
                  Continuing without assessment questions. You can still submit
                  the report with a description and image.
                </p>
                <Button
                  type="button"
                  varient="outline"
                  className="mt-3 text-xs flex items-center"
                  onClick={() => dispatch(fetchTreatmentQuestions())}
                >
                  <Loader2 className="w-3 h-3 mr-1" />
                  Retry Loading Questions
                </Button>
              </div>
            </div>
          </div>
        ) : treatmentQuestions && treatmentQuestions.length > 0 ? (
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-4 flex items-center">
              <CheckSquare className="w-5 h-5 mr-2" />
              Treatment Assessment Questions
              <span className="ml-2 text-xs font-normal text-green-600 bg-green-100 px-2 py-1 rounded-full">
                {treatmentQuestions.length} question
                {treatmentQuestions.length !== 1 ? "s" : ""} loaded
              </span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {treatmentQuestions.map((question, index) => (
                <div key={index} className="m-2">
                  <TextInput
                    label={`${index + 1}. ${question}`}
                    name={`question_${index}`}
                    register={register}
                    error={errors[`question_${index}`]}
                    placeholder={question}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <label className="font-semibold text-yellow-800 mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2" />
            Treatment Documentation *
          </label>
          <div>
            {!selectedFile ? (
              <div>
                <input
                  key={fileInputKey}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-teal-50 file:text-teal-700
                  hover:file:bg-teal-100 cursor-pointer transition-colors"
                />
                <p className="mt-2 text-xs text-gray-500 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Maximum file size: 5MB | Accepted formats: JPEG, PNG
                </p>
              </div>
            ) : (
              <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200 flex items-center justify-between">
                <div className="flex items-center flex-1 min-w-0">
                  <CheckSquare className="w-5 h-5 text-green-600 flex-shrink-0 mr-2" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-800 truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(selectedFile.size)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeSelectedFile}
                  className="ml-3 p-1 rounded-full hover:bg-green-100 text-green-600 transition-colors flex-shrink-0"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t pt-4 flex justify-end gap-3 -mx-4 px-4">
          <Button
            type="button"
            varient="secondary"
            onClick={handleClose}
            className="px-6"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            varient="primary"
            disabled={!canSubmit}
            className="px-6 flex items-center"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner
                  variant="spinner"
                  size="sm"
                  color="white"
                  className="mr-2"
                />
                Processing...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Continue to Device Selection
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CaseModal() {
  const dispatch = useDispatch();
  const { cases, currentCaseId } = useSelector((state) => state.cases);
  const { devices } = useSelector((state) => state.doctor);
  const { patientId } = useParams();

  const [noDeviceModalOpen, setNoDeviceModalOpen] = useState(false);
  const [showCancelProcessModal, setShowCancelProcessModal] = useState(false);
  const [isCancellingProcess, setIsCancellingProcess] = useState(false);
  const [localRemainingSeconds, setLocalRemainingSeconds] = useState(null);
  const [isCheckingExecutionStatus, setIsCheckingExecutionStatus] =
    useState(false);
  const [lastExecutionCheck, setLastExecutionCheck] = useState(0);

  // Use selectors to get case-specific data
  const activeTreatment = useSelector(
    selectActiveTreatmentForCase(currentCaseId)
  );
  const executionStatus = useSelector(
    selectExecutionStatusForCase(currentCaseId)
  );

  const selectedCase = cases.find((c) => c.case_id === currentCaseId);
  const hasDeviceAccess = devices && devices.length > 0;
  const reports = selectedCase?.reports || [];

  // Check if THIS SPECIFIC CASE has an active treatment
  const caseHasActiveTreatment = !!(
    activeTreatment ||
    (executionStatus?.execution &&
      executionStatus.execution.report_id &&
      executionStatus.execution.is_executed === false &&
      executionStatus.execution.started_at !== null &&
      executionStatus.execution.started_at !== undefined)
  );

  // Get all execution statuses and active treatments from Redux state
  const {
    executionStatusByCase,
    activeTreatmentsByCaseId,
    executionStatusLoading,
  } = useSelector((state) => state.cases);

  // Check if PATIENT has ANY active treatment across ALL their cases
  const patientHasActiveTreatment = useMemo(() => {
    if (!patientId || !cases.length) return false;

    // Check all cases for this patient for active treatments
    return cases.some((caseItem) => {
      const caseExecutionStatus = executionStatusByCase[caseItem.case_id];
      const caseActiveTreatment = activeTreatmentsByCaseId[caseItem.case_id];

      return !!(
        caseActiveTreatment ||
        (caseExecutionStatus?.execution &&
          caseExecutionStatus.execution.report_id &&
          caseExecutionStatus.execution.is_executed === false &&
          caseExecutionStatus.execution.started_at !== null &&
          caseExecutionStatus.execution.started_at !== undefined)
      );
    });
  }, [patientId, cases, executionStatusByCase, activeTreatmentsByCaseId]);

  const activeExecutionReportId = caseHasActiveTreatment
    ? activeTreatment?.reportId || executionStatus?.execution?.report_id
    : null;

  const isNewReportButtonDisabled =
    !selectedCase ||
    !hasDeviceAccess ||
    patientHasActiveTreatment ||
    !executionStatus?.can_add_report;

  // Debug information to show why button is disabled
  const buttonDisabledReasons = [];
  if (!selectedCase) buttonDisabledReasons.push("No selected case");
  if (!hasDeviceAccess) buttonDisabledReasons.push("No device access");
  if (patientHasActiveTreatment)
    buttonDisabledReasons.push("Patient has active treatment");
  if (!executionStatus?.can_add_report)
    buttonDisabledReasons.push("Backend says can_add_report is false");
  if (isCheckingExecutionStatus)
    buttonDisabledReasons.push("Checking execution status");

  useEffect(() => {
    if (executionStatus?.execution?.remaining_seconds) {
      setLocalRemainingSeconds(executionStatus.execution.remaining_seconds);
    } else {
      setLocalRemainingSeconds(null);
    }
  }, [executionStatus?.execution?.remaining_seconds]);

  useEffect(() => {
    if (localRemainingSeconds === null || localRemainingSeconds <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setLocalRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [localRemainingSeconds]);

  useEffect(() => {
    if (patientId) {
      setIsCheckingExecutionStatus(false);
      dispatch(fetchCases(Number(patientId)));
    }
  }, [patientId, dispatch]);

  // Check execution status for all cases when cases are loaded (only once)
  useEffect(() => {
    if (cases.length > 0 && !isCheckingExecutionStatus) {
      const now = Date.now();
      const timeSinceLastCheck = now - lastExecutionCheck;

      // Debounce: only check if it's been more than 2 seconds since last check
      if (timeSinceLastCheck > 2000) {
        setIsCheckingExecutionStatus(true);
        setLastExecutionCheck(now);

        // Only check execution status for cases that don't already have it
        const casesToCheck = cases.filter(
          (caseItem) => !executionStatusByCase[caseItem.case_id]
        );

        if (casesToCheck.length > 0) {
          const promises = casesToCheck.map((caseItem) =>
            dispatch(checkExecutionStatus(caseItem.case_id))
          );

          // Wait for all execution status checks to complete
          Promise.allSettled(promises).then(() => {
            setIsCheckingExecutionStatus(false);
          });
        } else {
          // All cases already have execution status, no need to check
          setIsCheckingExecutionStatus(false);
        }
      }
    }
  }, [
    cases,
    dispatch,
    executionStatusByCase,
    isCheckingExecutionStatus,
    lastExecutionCheck,
  ]);

  useEffect(() => {
    if (!patientId || cases.length === 0) return;

    let intervalId;

    if (patientHasActiveTreatment) {
      intervalId = setInterval(() => {
        // Only check execution status for cases that have active treatments
        cases.forEach((caseItem) => {
          const caseExecutionStatus = executionStatusByCase[caseItem.case_id];
          const caseActiveTreatment =
            activeTreatmentsByCaseId[caseItem.case_id];

          // Only check if this case has an active treatment or incomplete execution
          if (
            caseActiveTreatment ||
            (caseExecutionStatus?.execution &&
              caseExecutionStatus.execution.is_executed === false)
          ) {
            dispatch(checkExecutionStatus(caseItem.case_id));
          }
        });
      }, 30000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [
    patientId,
    cases,
    patientHasActiveTreatment,
    dispatch,
    executionStatusByCase,
    activeTreatmentsByCaseId,
  ]);

  useEffect(() => {
    return () => {
      // Clear execution status for all cases when component unmounts
      cases.forEach((caseItem) => {
        dispatch(clearExecutionStatus(caseItem.case_id));
      });
    };
  }, [cases, dispatch]);

  const handleOpenReportDetails = (report) => {
    dispatch(setCurrentReport(report));
    dispatch(setReportDetailsModalOpen(true));
  };

  const handleStartNewReport = () => {
    if (!hasDeviceAccess) {
      setNoDeviceModalOpen(true);
      return;
    }

    if (patientHasActiveTreatment) {
      toast.warning(
        "This patient has an active treatment running in another case. Please wait for it to complete before starting a new report."
      );
      return;
    }

    dispatch(setNewReportModalOpen(true));
  };

  const handleCancelProcess = () => {
    setShowCancelProcessModal(true);
  };

  const handleConfirmCancelProcess = async () => {
    if (!activeExecutionReportId || !currentCaseId) {
      toast.error("No active process to cancel.");
      return;
    }

    setIsCancellingProcess(true);
    try {
      await dispatch(
        cancelProcess({
          reportId: activeExecutionReportId,
          caseId: currentCaseId,
        })
      ).unwrap();

      await dispatch(fetchDoctorAllDevices());

      if (patientId) {
        await dispatch(fetchCases(Number(patientId)));
      }

      if (currentCaseId) {
        await dispatch(checkExecutionStatus(currentCaseId));
      }

      setShowCancelProcessModal(false);
      toast.success("Treatment process cancelled successfully!");
    } catch (error) {
      toast.error("Failed to cancel the treatment process. Please try again.");
    } finally {
      setIsCancellingProcess(false);
    }
  };

  const getRemainingTimeDisplay = () => {
    const remainingSeconds = localRemainingSeconds;

    if (!remainingSeconds || remainingSeconds <= 0) return null;

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    return `${minutes}m ${seconds}s`;
  };

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-3">
        <h3 className="text-xl font-bold text-gray-800 flex items-center">
          <FolderOpen className="w-6 h-6 mr-2 text-teal-600 flex-shrink-0" />
          <span className="truncate">
            Reports for Case:{" "}
            <span className="text-teal-600">
              {selectedCase?.case_title || "Loading..."}
            </span>
          </span>
        </h3>
        <div className="flex gap-3 flex-shrink-0">
          <Button
            varient="primary"
            className={`flex items-center text-sm ${
              isNewReportButtonDisabled || isCheckingExecutionStatus
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-500 hover:bg-green-600"
            }`}
            onClick={handleStartNewReport}
            disabled={isNewReportButtonDisabled || isCheckingExecutionStatus}
            title={
              isCheckingExecutionStatus
                ? "Checking treatment status..."
                : !hasDeviceAccess
                ? "No device access"
                : patientHasActiveTreatment
                ? "This patient has an active treatment running in another case"
                : "Create new report"
            }
          >
            {isCheckingExecutionStatus ? (
              <>
                <LoadingSpinner
                  variant="spinner"
                  size="xs"
                  color="white"
                  className="mr-1"
                />
                Checking...
              </>
            ) : (
              <>
                <Plus size={16} className="mr-1" />
                New Report
              </>
            )}
          </Button>
          <Button
            varient="outline"
            onClick={() => dispatch(setCaseModalOpen(false))}
            className="text-sm"
          >
            Close
          </Button>
        </div>
      </div>

      {/* ============= Debug Information - Remove this in production ============= */}
      {isNewReportButtonDisabled && (
        <div className="mb-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 mr-3" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-blue-800">
                Debug: New Report Button Disabled
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Reasons: {buttonDisabledReasons.join(", ")}
              </p>
              <div className="mt-2 text-xs text-blue-600">
                <p>
                  <strong>Debug Info:</strong>
                </p>
                <p>
                  • Selected Case:{" "}
                  {selectedCase ? `Yes (ID: ${selectedCase.case_id})` : "No"}
                </p>
                <p>
                  • Has Device Access: {hasDeviceAccess ? "Yes" : "No"}{" "}
                  (Devices: {devices?.length || 0})
                </p>
                <p>
                  • Patient Has Active Treatment:{" "}
                  {patientHasActiveTreatment ? "Yes" : "No"}
                </p>
                <p>
                  • Can Add Report:{" "}
                  {executionStatus?.can_add_report ? "Yes" : "No"}
                </p>
                <p>
                  • Is Checking Status:{" "}
                  {isCheckingExecutionStatus ? "Yes" : "No"}
                </p>
                <p>• Cases Count: {cases.length}</p>
                <p>
                  • Execution Status:{" "}
                  {executionStatus ? "Loaded" : "Not loaded"}
                </p>
                <p>• Current Case ID: {currentCaseId || "None"}</p>
                <p>• Patient ID: {patientId}</p>
                {executionStatus && (
                  <div className="mt-1 p-2 bg-blue-100 rounded">
                    <p>
                      <strong>Execution Status Details:</strong>
                    </p>
                    <p>
                      • Can Add Report:{" "}
                      {executionStatus.can_add_report ? "true" : "false"}
                    </p>
                    {executionStatus.execution && (
                      <>
                        <p>
                          • Report ID:{" "}
                          {executionStatus.execution.report_id || "None"}
                        </p>
                        <p>
                          • Is Executed:{" "}
                          {executionStatus.execution.is_executed
                            ? "true"
                            : "false"}
                        </p>
                        <p>
                          • Started At:{" "}
                          {executionStatus.execution.started_at || "None"}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {patientHasActiveTreatment && (
        <div className="mb-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-start flex-1">
              <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5 mr-3 animate-pulse" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-800">
                  Active Treatment in Progress for This Patient
                </p>
                <p className="text-sm text-yellow-700 mt-1">
                  This patient has an active treatment running in another case.
                  New reports cannot be created until the current treatment
                  completes.
                </p>

                {executionStatus?.execution && (
                  <div className="mt-3 p-3 bg-white rounded border border-yellow-200">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-yellow-600 font-semibold">
                          Report ID:
                        </span>
                        <span className="ml-1 text-yellow-800">
                          #{activeExecutionReportId}
                        </span>
                      </div>
                      {executionStatus.execution.device_name && (
                        <div>
                          <span className="text-yellow-600 font-semibold">
                            Device:
                          </span>
                          <span className="ml-1 text-yellow-800">
                            {executionStatus.execution.device_name}
                          </span>
                        </div>
                      )}
                      {executionStatus.execution.started_at && (
                        <div>
                          <span className="text-yellow-600 font-semibold">
                            Started:
                          </span>
                          <span className="ml-1 text-yellow-800">
                            {new Date(
                              executionStatus.execution.started_at
                            ).toLocaleTimeString()}
                          </span>
                        </div>
                      )}
                      {getRemainingTimeDisplay() && (
                        <div>
                          <span className="text-yellow-600 font-semibold">
                            Time Remaining:
                          </span>
                          <span className="ml-1 text-yellow-800 font-bold">
                            {getRemainingTimeDisplay()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Button
              varient="primary"
              className="flex items-center ml-3 bg-red-500 hover:bg-red-600 text-xs px-3 py-1.5 flex-shrink-0"
              onClick={handleCancelProcess}
              disabled={isCancellingProcess}
            >
              <XCircle size={14} className="mr-1" />
              Cancel Process
            </Button>
          </div>
        </div>
      )}

      {executionStatus?.execution &&
        executionStatus.execution.started_at === null &&
        executionStatus.execution.report_id && (
          <div className="mb-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5 mr-3" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-800">
                  Incomplete Report Found
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Report #{executionStatus.execution.report_id} was created but
                  the treatment was never started. You can still create new
                  reports for this case.
                </p>
              </div>
            </div>
          </div>
        )}

      {!hasDeviceAccess && (
        <div className="mb-4 p-4 bg-amber-50 border-l-4 border-amber-400 rounded-lg">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5 mr-3" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                No Device Access
              </p>
              <p className="text-sm text-amber-700 mt-1">
                You don't have access to any devices. Contact your administrator
                to create reports.
              </p>
            </div>
          </div>
        </div>
      )}

      {reports.length === 0 ? (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg flex-1 flex items-center justify-center">
          <div>
            {isCheckingExecutionStatus ? (
              <>
                <LoadingSpinner
                  variant="spinner"
                  size="md"
                  color="gray"
                  className="mx-auto mb-4"
                />
                <p className="text-lg font-medium mb-2">
                  Checking treatment status...
                </p>
                <p className="text-sm">
                  Please wait while we verify if there are any active
                  treatments.
                </p>
              </>
            ) : (
              <>
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">No reports yet</p>
                <p className="text-sm">
                  {hasDeviceAccess
                    ? !patientHasActiveTreatment
                      ? "Start by creating your first treatment report for this case."
                      : "This patient has an active treatment running in another case. Wait for it to complete before creating new reports."
                    : "You need device access to create reports. Contact your administrator."}
                </p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 flex-1">
          {reports.map((report) => {
            const reportId = report.report_id || report.id;
            const isUnfinished = report.is_done === false;
            const isActiveExecution = reportId === activeExecutionReportId;

            return (
              <div
                key={reportId}
                className={`p-4 rounded-xl border-2 cursor-pointer hover:shadow-md transition-all ${
                  isActiveExecution
                    ? "border-yellow-400 bg-yellow-50"
                    : isUnfinished
                    ? "border-orange-400 bg-orange-50"
                    : "border-gray-200 bg-gray-100 hover:bg-gray-200"
                }`}
                onClick={() => handleOpenReportDetails(report)}
              >
                <div className="flex items-start justify-between">
                  <FileText
                    size={20}
                    className={
                      isActiveExecution
                        ? "text-yellow-600 mb-2"
                        : isUnfinished
                        ? "text-orange-600 mb-2"
                        : "text-teal-600 mb-2"
                    }
                  />
                  {isActiveExecution && (
                    <Clock
                      size={16}
                      className="text-yellow-600 animate-pulse"
                    />
                  )}
                </div>
                <p className="font-medium text-gray-900 truncate">
                  Report #{reportId}
                  {isActiveExecution && (
                    <span className="ml-1 text-xs text-yellow-600">
                      (Active)
                    </span>
                  )}
                  {isUnfinished && !isActiveExecution && (
                    <span className="ml-1 text-xs text-orange-600">
                      (Incomplete)
                    </span>
                  )}
                </p>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <Zap size={12} className="mr-1" />
                  Date:{" "}
                  {report.report_date
                    ? new Date(report.report_date).toLocaleDateString()
                    : "N/A"}
                </p>
                <p
                  className={`text-xs font-semibold mt-2 ${
                    report.is_done
                      ? "text-green-600"
                      : isActiveExecution
                      ? "text-yellow-600"
                      : "text-orange-600"
                  }`}
                >
                  Status:{" "}
                  {report.is_done
                    ? "Completed"
                    : isActiveExecution
                    ? "In Progress"
                    : "Pending"}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <NoDeviceAccessModal
        isOpen={noDeviceModalOpen}
        onClose={() => setNoDeviceModalOpen(false)}
      />

      <Modal
        open={showCancelProcessModal}
        onClose={() => !isCancellingProcess && setShowCancelProcessModal(false)}
        title="Cancel Active Treatment"
        size="lg"
      >
        <div className="p-6">
          <div className="flex items-start space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                Warning: This action cannot be undone
              </p>
              <p className="text-sm text-red-700 mt-1">
                Cancelling this treatment will stop the active process
                immediately. All progress will be lost.
              </p>
            </div>
          </div>

          {executionStatus?.execution && (
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 mb-6">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">
                Treatment Details:
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Report ID:</span>
                  <span className="text-sm font-semibold text-gray-900">
                    #{activeExecutionReportId}
                  </span>
                </div>
                {executionStatus.execution.device_name && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Device:</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {executionStatus.execution.device_name}
                    </span>
                  </div>
                )}
                {getRemainingTimeDisplay() && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Time Remaining:
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {getRemainingTimeDisplay()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <p className="text-center text-gray-700 font-medium mb-6">
            Are you sure you want to cancel this active treatment?
          </p>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              varient="secondary"
              onClick={() => setShowCancelProcessModal(false)}
              disabled={isCancellingProcess}
              className="px-6"
            >
              No, Keep Running
            </Button>

            <Button
              type="button"
              varient="primary"
              onClick={handleConfirmCancelProcess}
              disabled={isCancellingProcess}
              className="px-6 bg-red-600 hover:bg-red-700"
            >
              {isCancellingProcess ? (
                <div className="flex items-center">
                  <LoadingSpinner
                    variant="spinner"
                    size="xs"
                    color="white"
                    className="mr-2"
                  />
                  Cancelling...
                </div>
              ) : (
                <div className="flex items-center">
                  <XCircle className="w-4 h-4 mr-2" />
                  Yes, Cancel Treatment
                </div>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      <NewReportModal />
      <SelectDeviceModal />
      <ReportDetailsModal />
    </div>
  );
}

export default function CaseModalsContainer() {
  const dispatch = useDispatch();
  const { isCaseModalOpen } = useSelector((state) => state.cases);

  return (
    <Modal
      open={isCaseModalOpen}
      onClose={() => dispatch(setCaseModalOpen(false))}
      title="Case Reports"
      size="xl"
      closeOnOverlayClick={false}
    >
      <CaseModal />
    </Modal>
  );
}
