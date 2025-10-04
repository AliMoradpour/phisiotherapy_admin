import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Loader2, Plus, Zap, FileText, FolderOpen } from "lucide-react";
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
} from "../../../../redux/slices/casesSlice";

import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import TextInput from "../../../../UI/TextInput";
import ReportDetailsUI from "./ReportDetailsUI";

// --- 1. Report Details Modal Container ---
function ReportDetailsModal() {
  const dispatch = useDispatch();
  const { isReportDetailsModalOpen, currentReport } = useSelector((state) => state.cases);

  const handleClose = () => dispatch(setReportDetailsModalOpen(false));

  const title = currentReport
    ? `Report Details #${currentReport.report_id || currentReport.id || "New"}`
    : "Report Details";

  return (
    <Modal open={isReportDetailsModalOpen} onClose={handleClose} title={title} size="full">
      {currentReport ? (
        <ReportDetailsUI reportData={currentReport} />
      ) : (
        <div className="p-8 text-center text-gray-500">
          <p>No report details to display.</p>
        </div>
      )}
    </Modal>
  );
}

// --- 2. Select Device Modal ---
function SelectDeviceModal() {
  const dispatch = useDispatch();
  const { isDeviceSelectModalOpen, status } = useSelector((state) => state.cases);
  const { devices, isLoading: devicesLoading } = useSelector((state) => state.doctor);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  useEffect(() => {
    if (isDeviceSelectModalOpen && devices.length === 0) {
      dispatch(fetchDoctorAllDevices());
    }
  }, [isDeviceSelectModalOpen, devices.length, dispatch]);

  const handleStartProcess = () => {
    if (selectedDeviceId) {
      dispatch(startTreatmentProcess(selectedDeviceId));
    }
  };

  const handleClose = () => {
    dispatch(setDeviceSelectModalOpen(false));
    setSelectedDeviceId(null);
  };

  return (
    <Modal open={isDeviceSelectModalOpen} onClose={handleClose} title="Select Device for Treatment" size="md">
      <div className="space-y-6">
        <p className="text-gray-600">Please select the device to start the 30-minute treatment process.</p>

        {devicesLoading && (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-600">Searching for devices...</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto p-1">
          {devices.map((device) => (
            <div
              key={device.device_id || device.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                selectedDeviceId === (device.device_id || device.id)
                  ? "border-teal-500 bg-teal-50 shadow-md"
                  : "border-gray-300 hover:border-teal-400 bg-white"
              }`}
              onClick={() => setSelectedDeviceId(device.device_id || device.id)}>
              <Zap
                size={20}
                className={`mb-2 ${
                  selectedDeviceId === (device.device_id || device.id) ? "text-teal-600" : "text-gray-500"
                }`}
              />
              <p className="font-semibold text-gray-800">
                {device.device_name || device.name || `Device #${device.device_id || device.id}`}
              </p>
              <p className="text-xs text-gray-500 truncate">ID: {device.device_id || device.id}</p>
            </div>
          ))}
          {devices.length === 0 && !devicesLoading && (
            <p className="col-span-2 text-center text-red-500">No devices found!</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" varient="secondary" onClick={handleClose} className="px-6">
            Cancel
          </Button>
          <Button
            varient="primary"
            onClick={handleStartProcess}
            disabled={!selectedDeviceId || status === "loading"}
            className="px-6">
            Start 30-Minute Treatment
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// --- 3. New Report Modal ---
const newReportSchema = yup.object({
  description: yup
    .string()
    .transform((value) => value?.trim() || "")
    .required("Report description is required.")
    .min(5, "Description must be at least 5 characters"),

  // Treatment Questions
  painLevel: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  painLocation: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  treatmentDuration: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  patientResponse: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  sideEffects: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  mobilityImprovement: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  treatmentEffectiveness: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  patientCompliance: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  recommendedFollowUp: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
  additionalNotes: yup
    .string()
    .transform((value) => value?.trim() || "")
    .optional(),
});


function NewReportModal() {
  const dispatch = useDispatch();
  const { isNewReportModalOpen, currentCaseId, status, treatmentQuestions, questionsStatus } = useSelector(
    (state) => state.cases
  );

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch questions when modal opens
  useEffect(() => {
    if (isNewReportModalOpen && treatmentQuestions.length === 0) {
      dispatch(fetchTreatmentQuestions());
    }
  }, [isNewReportModalOpen, treatmentQuestions.length, dispatch]);

  // Build dynamic default values based on fetched questions
  const buildDefaultValues = () => {
    const defaults = { description: "" };
    treatmentQuestions.forEach((question, index) => {
      defaults[`question_${index}`] = "";
    });
    return defaults;
  };

  // Build dynamic schema
  const buildSchema = () => {
    const schemaFields = {
      description: yup
        .string()
        .transform((value) => value?.trim() || "")
        .required("Report description is required.")
        .min(5, "Description must be at least 5 characters"),
    };

    treatmentQuestions.forEach((question, index) => {
      schemaFields[`question_${index}`] = yup
        .string()
        .transform((value) => value?.trim() || "")
        .optional();
    });

    return yup.object(schemaFields);
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(buildSchema()),
    mode: "onSubmit",
    defaultValues: buildDefaultValues(),
  });

  const handleClose = () => {
    dispatch(setNewReportModalOpen(false));
    reset();
    setSelectedFile(null);
  };

  const onSubmit = async (data) => {
    if (!currentCaseId) {
      toast.error("No case selected. Please try again.");
      return;
    }

    if (!selectedFile) {
      toast.error("Please select an image file. It is required for creating a report.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("description", data.description.trim());

      // Build questions object from the responses
      const questionsObject = {};
      treatmentQuestions.forEach((question, index) => {
        const fieldKey = `question_${index}`;
        questionsObject[question] = data[fieldKey]?.trim() || "";
      });
      questionsObject.created_at = new Date().toISOString();

      formData.append("questions", JSON.stringify(questionsObject));
      formData.append("is_done", "false");
      formData.append("file", selectedFile);

      console.log("=== SUBMITTING REPORT ===");
      console.log("Case ID:", currentCaseId);
      console.log("Questions JSON:", JSON.stringify(questionsObject, null, 2));

      const result = await dispatch(
        createReport({
          caseId: currentCaseId,
          reportData: formData,
        })
      );

      console.log("Create report result:", result);

      if (result.meta.requestStatus === "fulfilled") {
        toast.success("Report created successfully!");
        reset();
        setSelectedFile(null);
        dispatch(setNewReportModalOpen(false));
        dispatch(setDeviceSelectModalOpen(true));
      } else {
        const errorData = result.payload;
        console.error("Create report failed:", errorData);

        let errorMessage = "Failed to create report. ";

        if (errorData?.data?.detail) {
          errorMessage += `Error: ${errorData.data.detail}`;
        } else if (errorData?.validationErrors && errorData.validationErrors.length > 0) {
          errorMessage += `Validation errors: ${errorData.validationErrors.join(", ")}`;
        } else if (errorData?.message) {
          errorMessage += errorData.message;
        } else {
          errorMessage += "Please check the form and try again.";
        }

        toast.error(errorMessage);
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        toast.error("File size must be less than 5MB");
        e.target.value = "";
        return;
      }

      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Please select a valid image file (JPEG, PNG, GIF)");
        e.target.value = "";
        return;
      }

      setSelectedFile(file);
    }
  };

  return (
    <Modal open={isNewReportModalOpen} onClose={handleClose} title="Create New Treatment Report" size="full">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-3">General Information</h4>
          <TextInput
            label="Report Description"
            name="description"
            register={register}
            error={errors.description}
            placeholder="Enter detailed description of the treatment session..."
          />
        </div>

        {/* Conditionally render questions section */}
        {questionsStatus === "loading" ? (
          <div className="bg-green-50 p-8 rounded-lg border border-green-200 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-green-600 mr-2" />
            <span className="text-green-700">Loading assessment questions...</span>
          </div>
        ) : questionsStatus === "failed" ? (
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <p className="text-red-700 text-sm">Failed to load questions. Continuing without assessment questions.</p>
          </div>
        ) : treatmentQuestions.length > 0 ? (
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-3">Treatment Assessment Questions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {treatmentQuestions.map((question, index) => (
                <TextInput
                  key={index}
                  label={question}
                  name={`question_${index}`}
                  register={register}
                  error={errors[`question_${index}`]}
                  placeholder={`Enter your response...`}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <h4 className="font-semibold text-yellow-800 mb-3">Treatment Documentation</h4>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Treatment Image <span className="text-red-500">*</span> (Required)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
              className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-teal-50 file:text-teal-700
              hover:file:bg-teal-100 cursor-pointer"
            />
            {selectedFile && (
              <div className="mt-2 p-2 bg-green-50 rounded-md border border-green-200">
                <p className="text-xs text-green-700">
                  ✓ Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}
            {!selectedFile && <p className="mt-1 text-xs text-red-600">Please select an image file to continue.</p>}
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t pt-4 flex justify-end gap-3">
          <Button type="button" varient="secondary" onClick={handleClose} className="px-6" disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            varient="primary"
            disabled={isSubmitting || status === "loading" || !selectedFile}
            className="px-6 flex items-center">
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Creating Report...
              </>
            ) : (
              "Submit Report & Select Device"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// --- 4. Case Modal (Reports List) ---
function CaseModal() {
  const dispatch = useDispatch();
  const { cases, currentCaseId } = useSelector((state) => state.cases);
  const selectedCase = cases.find((c) => c.case_id === currentCaseId);

  const handleOpenReportDetails = (report) => {
    dispatch(setCurrentReport(report));
    dispatch(setReportDetailsModalOpen(true));
  };

  const handleStartNewReport = () => {
    dispatch(setNewReportModalOpen(true));
  };

  const reports = selectedCase?.reports || [];

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center">
          <FolderOpen className="w-6 h-6 mr-2 text-teal-600" />
          Reports for Case: <span className="text-teal-600 ml-2">{selectedCase?.case_title || "Loading..."}</span>
        </h3>
        <div className="flex gap-3">
          <Button
            varient="primary"
            className="flex items-center bg-green-500 hover:bg-green-600"
            onClick={handleStartNewReport}
            disabled={!selectedCase}>
            <Plus size={16} className="mr-1" />
            New Report
          </Button>
          <Button varient="outline" onClick={() => dispatch(setCaseModalOpen(false))}>
            Close
          </Button>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg flex-1 flex items-center justify-center">
          <div>
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium mb-2">No reports yet</p>
            <p className="text-sm">Start by creating your first treatment report for this case.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 flex-1">
          {reports.map((report) => (
            <div
              key={report.report_id || report.id}
              className="bg-gray-100 p-4 rounded-xl shadow-sm border border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={() => handleOpenReportDetails(report)}>
              <FileText size={20} className="text-teal-600 mb-2" />
              <p className="font-medium text-gray-900 truncate">Report #{report.report_id || report.id}</p>
              <p className="text-sm text-gray-600 flex items-center mt-1">
                <Zap size={12} className="mr-1" />
                Date: {report.report_date || report.date || "N/A"}
              </p>
              <p className={`text-xs font-semibold mt-2 ${report.is_done ? "text-green-600" : "text-yellow-600"}`}>
                Status: {report.is_done ? "Completed" : "In Progress"}
              </p>
            </div>
          ))}
        </div>
      )}

      <NewReportModal />
      <SelectDeviceModal />
      <ReportDetailsModal />
    </div>
  );
}

// Export container
export default function CaseModalsContainer() {
  const dispatch = useDispatch();
  const { isCaseModalOpen } = useSelector((state) => state.cases);

  return (
    <Modal
      open={isCaseModalOpen}
      onClose={() => dispatch(setCaseModalOpen(false))}
      title="Case Reports"
      size="xl"
      closeOnOverlayClick={false}>
      <CaseModal />
    </Modal>
  );
}
