import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useLocation } from "react-router-dom"; // ✅ ADD THIS
import { Clock, User, FileText, XCircle, AlertTriangle, Minus } from "lucide-react";
import { toast } from "react-toastify";

import Button from "../../../../UI/Button";
import { 
  completeProcess, 
  checkExecutionStatus, 
  cancelProcess 
} from "../../../../redux/slices/casesSlice";
import { fetchDoctorAllDevices } from "../../../../redux/slices/doctorSlice";

// ====================== CIRCULAR TIMER COMPONENT ======================
function CircularTimer({ 
  remainingMs, 
  totalDuration = 30 * 60 * 1000, 
  size = 70, 
  strokeWidth = 4,
  onClick 
}) {
  const { displayTime, progress, colorClass } = useMemo(() => {
    if (remainingMs <= 0) {
      return { displayTime: "00:00", progress: 100, colorClass: "text-gray-400" };
    }

    const totalSeconds = Math.ceil(remainingMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const time = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    const elapsed = totalDuration - remainingMs;
    const progressPercent = Math.min((elapsed / totalDuration) * 100, 100);

    const color = minutes < 5 
      ? "text-red-500" 
      : minutes < 10 
      ? "text-orange-500" 
      : "text-teal-500";

    return { displayTime: time, progress: progressPercent, colorClass: color };
  }, [remainingMs, totalDuration]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div 
      className="relative cursor-pointer"
      onClick={onClick}
      style={{ width: size, height: size }}>
      
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200"
        />
        
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-1000 ease-linear`}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-bold tabular-nums ${colorClass}`}>
          {displayTime}
        </span>
      </div>
    </div>
  );
}

// ====================== TREATMENT CARD (EXPANDED VIEW) ======================
function TreatmentCard({ process, onCancel, isCancelling }) {
  const formatTime = (ms) => {
    if (ms <= 0) return "00:00";
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const getProgress = (remainingMs, total = 30 * 60 * 1000) => {
    const elapsed = total - remainingMs;
    return Math.min((elapsed / total) * 100, 100);
  };

  const progress = getProgress(process.remainingMs);
  const isUrgent = process.remainingMs < 5 * 60 * 1000;
  const isWarning = process.remainingMs < 10 * 60 * 1000 && !isUrgent;

  return (
    <div 
      className={`bg-white border-2 rounded-lg p-4 space-y-3 transition-all duration-300 ${
        isUrgent 
          ? 'border-red-300 bg-red-50' 
          : isWarning 
          ? 'border-orange-300 bg-orange-50' 
          : 'border-teal-300 bg-teal-50'
      }`}>
      
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className={`p-2 rounded-full ${
            isUrgent ? 'bg-red-100' : isWarning ? 'bg-orange-100' : 'bg-teal-100'
          }`}>
            <User className={`w-5 h-5 ${
              isUrgent ? 'text-red-600' : isWarning ? 'text-orange-600' : 'text-teal-600'
            }`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-gray-900 truncate text-sm">
              {process.patientName}
            </p>
            <p className="text-xs text-gray-600 truncate">
              {process.caseTitle}
            </p>
          </div>
        </div>

        <div className={`flex flex-col items-end ${
          isUrgent ? 'text-red-600' : isWarning ? 'text-orange-600' : 'text-teal-600'
        }`}>
          <Clock className="w-4 h-4 mb-1" />
          <span className="text-lg font-bold font-mono tabular-nums">
            {formatTime(process.remainingMs)}
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-600">
          <span className="font-medium">Progress</span>
          <span className="font-semibold">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              isUrgent ? 'bg-red-500' : isWarning ? 'bg-orange-500' : 'bg-teal-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-white bg-opacity-60 rounded p-2">
          <p className="text-gray-500 mb-1">Report ID</p>
          <p className="font-semibold text-gray-900">#{process.reportId}</p>
        </div>
        <div className="bg-white bg-opacity-60 rounded p-2">
          <p className="text-gray-500 mb-1">Case ID</p>
          <p className="font-semibold text-gray-900">#{process.caseId || 'N/A'}</p>
        </div>
        {process.deviceName && (
          <div className="bg-white bg-opacity-60 rounded p-2 col-span-2">
            <p className="text-gray-500 mb-1">Device</p>
            <p className="font-semibold text-gray-900">{process.deviceName}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-gray-200">
        {isUrgent && (
          <div className="flex items-center gap-1 text-red-600 text-xs animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            <span className="font-semibold">Less than 5 min!</span>
          </div>
        )}
        
        <div className={isUrgent ? '' : 'ml-auto'}>
          <Button
            varient="danger"
            onClick={() => onCancel(process)}
            disabled={isCancelling}
            className="flex items-center gap-2 text-xs px-3 py-1.5">
            {isCancelling ? (
              <>
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Cancelling...</span>
              </>
            ) : (
              <>
                <XCircle className="w-3 h-3" />
                <span>Cancel</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ====================== HOOK: GET PATIENT ID FROM URL ======================
const usePatientIdFromUrl = () => {
  const location = useLocation();
  const params = useParams();

  return useMemo(() => {
    // Try params first (if using <Route path="/patients/:patientId">)
    if (params.patientId) {
      const id = parseInt(params.patientId, 10);
      return id;
    }

    // Fallback: Parse from pathname
    const match = location.pathname.match(/\/patients\/(\d+)/);
    if (match) {
      const id = parseInt(match[1], 10);
      return id;
    }

    return null;
  }, [location.pathname, params]);
};

// ====================== HOOK: GET ACTIVE PROCESSES ======================
const useActiveProcesses = () => {
  const { treatmentTimerEnd, activeReportId, activePatientName, activeCaseTitle, currentCaseId } = useSelector(
    (state) => state.cases
  );
  const devices = useSelector((state) => state.doctor.devices || []);
  const patients = useSelector((state) => state.doctor.patients || []);
  const cases = useSelector((state) => state.cases.cases || []);
  
  // ✅ GET PATIENT ID FROM URL
  const urlPatientId = usePatientIdFromUrl();

  return useMemo(() => {
    const processes = [];

    const findPatientName = (patientId) => {
      // Use URL patient ID as fallback
      const idToUse = patientId || urlPatientId;

      const patient = patients.find((p) => {
        const pId = p.patient_id || p.id;
        return pId === idToUse || String(pId) === String(idToUse);
      });

      if (patient) {
        const firstName = patient.name || patient.first_name || "";
        const lastName = patient.lastname || patient.last_name || "";
        const fullName = `${firstName} ${lastName}`.trim();
        return fullName || null;
      }

      return null;
    };

    // Legacy single process from Redux
    if (treatmentTimerEnd && activeReportId) {
      const now = Date.now();
      const remaining = Math.max(0, treatmentTimerEnd - now);

      if (remaining > 0) {
        let patientName = activePatientName;
        let caseTitle = activeCaseTitle;
        let caseId = currentCaseId;

        const currentCase = cases.find((c) => c.case_id === currentCaseId || c.id === currentCaseId);
        
        if (currentCase) {
          caseTitle = currentCase.case_title || currentCase.title || caseTitle || "Unknown Case";
          caseId = currentCase.case_id || currentCase.id;

          // Try to get patient name
          const foundName = findPatientName(currentCase.patient_id);
          if (foundName) {
            patientName = foundName;
          }
        }

        // If still no patient name, try URL fallback
        if ((!patientName || patientName === "Unknown Patient") && urlPatientId) {
          const foundName = findPatientName(urlPatientId);
          if (foundName) {
            patientName = foundName;
          }
        }

        processes.push({
          reportId: activeReportId,
          patientName: patientName || "Unknown Patient",
          caseTitle: caseTitle || "Unknown Case",
          deadline: treatmentTimerEnd,
          remainingMs: remaining,
          caseId: caseId,
        });

      }
    }

    // Additional processes from devices
    const runningDevices = devices.filter((d) => d.is_running && d.busy_report_id);

    runningDevices.forEach((device) => {
      if (device.busy_report_id === activeReportId) {
        return;
      }

      let patientName = null;
      let caseTitle = "Unknown Case";
      let caseId = null;
      let patientId = null;

      // Find case and extract patient ID
      for (const caseItem of cases) {
        if (!caseItem.reports || !Array.isArray(caseItem.reports)) continue;

        const report = caseItem.reports.find((r) => {
          const reportId = r.report_id || r.id;
          return reportId === device.busy_report_id || 
                 String(reportId) === String(device.busy_report_id);
        });

        if (report) {
          caseId = caseItem.case_id || caseItem.id;
          caseTitle = caseItem.case_title || caseItem.title || "Unknown Case";

          // Try multiple field names for patient ID
          patientId = caseItem.patient_id || 
                     caseItem.patientId || 
                     caseItem.patient || 
                     report.patient_id ||
                     report.patientId;

          patientName = findPatientName(patientId);
          
          break;
        }
      }

      // ✅ FALLBACK: Use URL patient ID if still not found
      if (!patientName && urlPatientId) {
        patientName = findPatientName(urlPatientId);
      }

      const remaining = device.remaining_seconds ? device.remaining_seconds * 1000 : 0;

      if (remaining > 0) {
        processes.push({
          reportId: device.busy_report_id,
          patientName: patientName || "Unknown Patient",
          caseTitle,
          deadline: device.busy_until ? new Date(device.busy_until).getTime() : Date.now() + remaining,
          remainingMs: remaining,
          caseId,
          deviceId: device.device_id,
          deviceName: device.device_name,
        });

      }
    });

    return processes;
  }, [
    treatmentTimerEnd,
    activeReportId,
    activePatientName,
    activeCaseTitle,
    currentCaseId,
    devices,
    patients,
    cases,
    urlPatientId,
  ]);
};

// ====================== MAIN PROCESS TIMER COMPONENT ======================
export default function ProcessTimer() {
  const dispatch = useDispatch();
  const activeProcesses = useActiveProcesses();
  const [isExpanded, setIsExpanded] = useState(false);
  const [processStates, setProcessStates] = useState({});
  const [cancellingId, setCancellingId] = useState(null);
  
  const completedProcessesRef = useRef(new Set());
  const previousRemainingRef = useRef({});

  const handleComplete = useCallback(
    async (reportId, caseId) => {
      
      completedProcessesRef.current.add(reportId);
      timerLogger.info("Treatment completed", { reportId });

      try {
        await dispatch(completeProcess(reportId)).unwrap();

        if (caseId) {
          await dispatch(checkExecutionStatus(caseId));
        }

        await dispatch(fetchDoctorAllDevices());

        toast.success("Treatment completed successfully!");
      } catch (error) {
        timerLogger.error("Failed to complete treatment", error, { reportId });
        toast.error("Failed to complete treatment. Please check the report status.");
        completedProcessesRef.current.delete(reportId);
      }
    },
    [dispatch]
  );

  const handleCancelProcess = useCallback(
    async (process) => {
      if (!process.reportId) return;

      setCancellingId(process.reportId);

      try {
        await dispatch(cancelProcess(process.reportId)).unwrap();

        if (process.caseId) {
          await dispatch(checkExecutionStatus(process.caseId));
        }

        await dispatch(fetchDoctorAllDevices());

        toast.success(`Treatment for ${process.patientName} cancelled`);
      } catch (error) {
        toast.error("Failed to cancel treatment");
      } finally {
        setCancellingId(null);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (activeProcesses.length === 0) {
      setProcessStates({});
      completedProcessesRef.current.clear();
      previousRemainingRef.current = {};
      return;
    }

    let rafId;
    let lastUpdate = Date.now();

    const tick = () => {
      const now = Date.now();

      if (now - lastUpdate >= 100) {
        lastUpdate = now;
        
        setProcessStates(() => {
          const newStates = {};

          activeProcesses.forEach((process) => {
            const remaining = Math.max(0, process.deadline - now);
            const previousRemaining = previousRemainingRef.current[process.reportId];
            
            newStates[process.reportId] = {
              ...process,
              remainingMs: remaining,
            };

            if (
              remaining === 0 && 
              previousRemaining > 0 &&
              !completedProcessesRef.current.has(process.reportId)
            ) {
              setTimeout(() => {
                handleComplete(process.reportId, process.caseId);
              }, 0);
            }

            previousRemainingRef.current[process.reportId] = remaining;
          });

          return newStates;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [activeProcesses, handleComplete]);

  const currentProcesses = Object.values(processStates).filter((p) => p.remainingMs > 0);
  const count = currentProcesses.length;

  useEffect(() => {
    if (count === 0 && isExpanded) {
      setIsExpanded(false);
    }
  }, [count, isExpanded]);

  if (count === 0) return null;

  const primaryProcess = currentProcesses[0];

  return (
    <div 
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ease-in-out ${
        isExpanded ? 'w-96' : 'w-auto'
      }`}>
      
      {!isExpanded && (
        <div className="relative">
          <div
            className="bg-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 p-2 border-2 border-gray-100 cursor-pointer hover:scale-105"
            onClick={() => setIsExpanded(true)}
            title="Click to expand">
            <CircularTimer remainingMs={primaryProcess.remainingMs} />
          </div>

          {count > 1 && (
            <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow-lg animate-pulse">
              {count}
            </div>
          )}
        </div>
      )}

      {isExpanded && (
        <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <h3 className="font-bold text-sm">
                Active Treatment{count > 1 ? 's' : ''} ({count})
              </h3>
            </div>
            
            <button
              onClick={() => setIsExpanded(false)}
              className="hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors"
              title="Minimize">
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-[70vh] overflow-y-auto p-3 space-y-3">
            {currentProcesses.map((process) => (
              <TreatmentCard
                key={process.reportId}
                process={process}
                onCancel={handleCancelProcess}
                isCancelling={cancellingId === process.reportId}
              />
            ))}
          </div>

          <div className="bg-gray-50 px-4 py-2 border-t border-gray-200">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span>Timers update in real-time</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}