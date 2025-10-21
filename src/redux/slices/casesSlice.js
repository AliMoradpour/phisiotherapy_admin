import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as api from "../../services/doctorService";

// ====================== ASYNC THUNKS ======================

export const fetchCases = createAsyncThunk(
  "cases/fetchCases", 
  async (patientId, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchCasesApi(patientId);
      return data;
    } catch (error) {
      toast.error("Failed to fetch cases.");
      return rejectWithValue(error.message);
    }
  }
);

export const createCase = createAsyncThunk(
  "cases/createCase", 
  async (caseData, { rejectWithValue }) => {
    try {
      const { data } = await api.createCaseApi(caseData);
      toast.success("Case created successfully!");
      return data;
    } catch (error) {
      toast.error("Failed to create case.");
      return rejectWithValue(error.message);
    }
  }
);

export const deleteCase = createAsyncThunk(
  "cases/deleteCase", 
  async (caseId, { rejectWithValue }) => {
    try {
      await api.deleteCaseApi(caseId);
      toast.success(`Case deleted successfully!`);
      return caseId;
    } catch (error) {
      toast.error("Failed to delete case.");
      return rejectWithValue(error.message);
    }
  }
);

export const updateCaseStatus = createAsyncThunk(
  "cases/updateCaseStatus",
  async ({ caseId, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.updateCaseStatusApi({ case_id: caseId, status });
      toast.success(`Case ${status === 'active' ? 'reopened' : 'closed'} successfully!`);
      return { caseId, status, data };
    } catch (error) {
      toast.error("Failed to update case status.");
      return rejectWithValue(error.message);
    }
  }
);

export const createReport = createAsyncThunk(
  "cases/createReport",
  async ({ caseId, reportData }, { rejectWithValue }) => {
    try {
      const { data } = await api.createReportApi(caseId, reportData);
      toast.success("Report created successfully!");
      return { caseId, report: data };
    } catch (error) {
      let validationErrors = [];
      
      if (error.response?.data?.detail && Array.isArray(error.response.data.detail)) {
        validationErrors = error.response.data.detail.map((err) => {
          if (typeof err === "string") {
            return err;
          } else if (err.msg && err.loc) {
            return `${err.loc.join(".")}: ${err.msg}`;
          } else if (err.msg) {
            return err.msg;
          } else {
            return JSON.stringify(err);
          }
        });
      }

      return rejectWithValue({
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        validationErrors: validationErrors,
        message:
          validationErrors.length > 0 
            ? validationErrors.join(", ") 
            : error.response?.data?.message || error.message,
      });
    }
  }
);

export const fetchTreatmentQuestions = createAsyncThunk(
  "cases/fetchTreatmentQuestions",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchTreatmentQuestionsApi();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const checkExecutionStatus = createAsyncThunk(
  "cases/checkExecutionStatus",
  async (caseId, { rejectWithValue }) => {
    try {
      const { data } = await api.getCaseExecutionStatusApi(caseId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const startTreatmentProcess = createAsyncThunk(
  "cases/startTreatmentProcess",
  async ({ deviceId, reportId, patientName, caseTitle }, { rejectWithValue }) => {
    try {
      await api.startProcessApi(reportId, deviceId);
      
      toast.success("Treatment process started! Timer initiated.");
      
      return {
        timerEnd: Date.now() + 30 * 60 * 1000,
        reportId: reportId,
        startTime: Date.now(),
        patientName: patientName || "Unknown Patient",
        caseTitle: caseTitle || "Unknown Case",
        deviceId: deviceId
      };
    } catch (error) {
      let errorMessage = "Failed to start treatment process";
      
      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          errorMessage = error.response.data.detail.map(err => {
            if (typeof err === 'string') return err;
            if (err.msg) return err.msg;
            return JSON.stringify(err);
          }).join(', ');
        } else if (typeof error.response.data.detail === 'string') {
          errorMessage = error.response.data.detail;
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const cancelProcess = createAsyncThunk(
  "cases/cancelProcess",
  async (reportId, { rejectWithValue }) => {
    try {
      await api.cancelProcessApi(reportId);
      toast.success("Treatment process cancelled successfully.");
      return reportId;
    } catch (error) {
      toast.error("Failed to cancel process.");
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const completeProcess = createAsyncThunk(
  "cases/completeProcess",
  async (reportId, { rejectWithValue }) => {
    try {
      toast.success("Treatment completed successfully!");
      return reportId;
    } catch (error) {
      toast.error("Failed to complete process.");
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ====================== SLICE DEFINITION ======================

const casesSlice = createSlice({
  name: "cases",
  initialState: {
    cases: [],
    treatmentQuestions: [],
    executionStatus: null,
    pendingReportData: null,
    
    // GRANULAR LOADING STATES
    status: "idle",
    questionsStatus: "idle",
    executionStatusLoading: false,
    
    // Operation-specific loading states
    loadingCaseIds: {}, // { caseId: 'deleting' | 'updating' }
    loadingReportIds: {}, // { reportId: 'starting' | 'cancelling' | 'completing' }
    
    error: null,
    
    treatmentTimerEnd: null,
    activeReportId: null,
    activePatientName: null,
    activeCaseTitle: null,
    activeDeviceId: null,
    
    currentCaseId: null,
    currentReport: null,
    
    isCaseModalOpen: false,
    isReportDetailsModalOpen: false,
    isNewReportModalOpen: false,
    isDeviceSelectModalOpen: false,
  },
  
  reducers: {
    clearTreatmentTimer: (state) => {
      state.treatmentTimerEnd = null;
      state.activeReportId = null;
      state.activePatientName = null;
      state.activeCaseTitle = null;
      state.activeDeviceId = null;
    },
    
    setPendingReportData: (state, action) => {
      state.pendingReportData = action.payload;
    },
    
    clearPendingReportData: (state) => {
      state.pendingReportData = null;
    },
    
    setCurrentCaseId: (state, action) => {
      state.currentCaseId = action.payload;
    },
    
    setCurrentReport: (state, action) => {
      state.currentReport = action.payload;
    },
    
    setCaseModalOpen: (state, action) => {
      state.isCaseModalOpen = action.payload;
      if (!action.payload) {
        state.currentCaseId = null;
      }
    },
    
    setReportDetailsModalOpen: (state, action) => {
      state.isReportDetailsModalOpen = action.payload;
      if (!action.payload) {
        state.currentReport = null;
      }
    },
    
    setNewReportModalOpen: (state, action) => {
      state.isNewReportModalOpen = action.payload;
      if (!action.payload) {
        state.pendingReportData = null;
      }
    },
    
    setDeviceSelectModalOpen: (state, action) => {
      state.isDeviceSelectModalOpen = action.payload;
      if (!action.payload) {
        state.pendingReportData = null;
      }
    },
  },
  
  extraReducers: (builder) => {
    builder
      // ===== FETCH CASES =====
      .addCase(fetchCases.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCases.fulfilled, (state, action) => {
        state.status = "succeeded";
        const data = action.payload;
        state.cases = Array.isArray(data) ? data : data.cases || [];
      })
      .addCase(fetchCases.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      // ===== CREATE CASE =====
      .addCase(createCase.pending, (state) => {
        state.status = "loading";
      })
      .addCase(createCase.fulfilled, (state, action) => {
        state.status = "succeeded";
        const newCase = action.payload;
        
        const formattedCase = {
          case_id: newCase.case_id || newCase.id,
          case_title: newCase.case_title || newCase.title || "",
          case_status: newCase.case_status || newCase.status || "active",
          reports: newCase.reports || []
        };
        
        state.cases.push(formattedCase);
      })
      .addCase(createCase.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      // ===== DELETE CASE =====
      .addCase(deleteCase.pending, (state, action) => {
        const caseId = action.meta.arg;
        state.loadingCaseIds[caseId] = 'deleting';
      })
      .addCase(deleteCase.fulfilled, (state, action) => {
        const deletedCaseId = action.payload;
        delete state.loadingCaseIds[deletedCaseId];
        state.cases = state.cases.filter((c) => c.case_id !== deletedCaseId);
      })
      .addCase(deleteCase.rejected, (state, action) => {
        const caseId = action.meta.arg;
        delete state.loadingCaseIds[caseId];
        state.error = action.payload || action.error.message;
      })

      // ===== UPDATE CASE STATUS =====
      .addCase(updateCaseStatus.pending, (state, action) => {
        const { caseId } = action.meta.arg;
        state.loadingCaseIds[caseId] = 'updating';
      })
      .addCase(updateCaseStatus.fulfilled, (state, action) => {
        const { caseId, status } = action.payload;
        delete state.loadingCaseIds[caseId];
        
        const caseIndex = state.cases.findIndex((c) => c.case_id === caseId);
        if (caseIndex !== -1) {
          state.cases[caseIndex].case_status = status;
        }
      })
      .addCase(updateCaseStatus.rejected, (state, action) => {
        const { caseId } = action.meta.arg;
        delete state.loadingCaseIds[caseId];
        state.error = action.payload || action.error.message;
      })

      // ===== CREATE REPORT =====
      .addCase(createReport.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createReport.fulfilled, (state, action) => {
        state.status = "idle";
        const { caseId, report } = action.payload;
        
        const caseIndex = state.cases.findIndex((c) => c.case_id === caseId);
        if (caseIndex !== -1) {
          if (!state.cases[caseIndex].reports) {
            state.cases[caseIndex].reports = [];
          }
          state.cases[caseIndex].reports.push(report);
        }
        
        state.isNewReportModalOpen = false;
        state.isDeviceSelectModalOpen = false;
        state.pendingReportData = null;
        state.currentReport = report;
      })
      .addCase(createReport.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to create report";
      })

      // ===== FETCH TREATMENT QUESTIONS =====
      .addCase(fetchTreatmentQuestions.pending, (state) => {
        state.questionsStatus = "loading";
      })
      .addCase(fetchTreatmentQuestions.fulfilled, (state, action) => {
        state.questionsStatus = "succeeded";
        state.treatmentQuestions = action.payload;
      })
      .addCase(fetchTreatmentQuestions.rejected, (state, action) => {
        state.questionsStatus = "failed";
        state.treatmentQuestions = [];
      })

      // ===== CHECK EXECUTION STATUS =====
      .addCase(checkExecutionStatus.pending, (state) => {
        state.executionStatusLoading = true;
      })
      .addCase(checkExecutionStatus.fulfilled, (state, action) => {
        state.executionStatusLoading = false;
        state.executionStatus = action.payload;
      })
      .addCase(checkExecutionStatus.rejected, (state, action) => {
        state.executionStatusLoading = false;
        state.executionStatus = null;
      })

      // ===== START TREATMENT PROCESS =====
      .addCase(startTreatmentProcess.pending, (state, action) => {
        const { reportId } = action.meta.arg;
        state.loadingReportIds[reportId] = 'starting';
      })
      .addCase(startTreatmentProcess.fulfilled, (state, action) => {
        const reportId = action.payload.reportId;
        delete state.loadingReportIds[reportId];
        
        state.treatmentTimerEnd = action.payload.timerEnd;
        state.activeReportId = action.payload.reportId;
        state.activePatientName = action.payload.patientName;
        state.activeCaseTitle = action.payload.caseTitle;
        state.activeDeviceId = action.payload.deviceId;
        state.isDeviceSelectModalOpen = false;
      })
      .addCase(startTreatmentProcess.rejected, (state, action) => {
        const { reportId } = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to start treatment";
      })

      // ===== CANCEL PROCESS ===== 
      .addCase(cancelProcess.pending, (state, action) => {
        const reportId = action.meta.arg;
        state.loadingReportIds[reportId] = 'cancelling';
      })
      .addCase(cancelProcess.fulfilled, (state, action) => {
        const reportId = action.payload;
        delete state.loadingReportIds[reportId];
        
        state.treatmentTimerEnd = null;
        state.activeReportId = null;
        state.activePatientName = null;
        state.activeCaseTitle = null;
        state.activeDeviceId = null;
        state.executionStatus = null;
      })
      .addCase(cancelProcess.rejected, (state, action) => {
        const reportId = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to cancel process";
      })

      // ===== COMPLETE PROCESS =====
      .addCase(completeProcess.pending, (state, action) => {
        const reportId = action.meta.arg;
        state.loadingReportIds[reportId] = 'completing';
      })
      .addCase(completeProcess.fulfilled, (state, action) => {
        const reportId = action.payload;
        delete state.loadingReportIds[reportId];
        
        state.treatmentTimerEnd = null;
        state.activeReportId = null;
        state.activePatientName = null;
        state.activeCaseTitle = null;
        state.activeDeviceId = null;
        state.executionStatus = null;
        
        // Update report status
        state.cases.forEach((caseItem) => {
          if (caseItem.reports) {
            const report = caseItem.reports.find(r => r.report_id === reportId || r.id === reportId);
            if (report) {
              report.is_done = true;
            }
          }
        });
      })
      .addCase(completeProcess.rejected, (state, action) => {
        const reportId = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to complete process";
      });
  },
});

// ====================== EXPORTS ======================

export const {
  clearTreatmentTimer,
  setPendingReportData,
  clearPendingReportData,
  setCurrentCaseId,
  setCurrentReport,
  setCaseModalOpen,
  setNewReportModalOpen,
  setReportDetailsModalOpen,
  setDeviceSelectModalOpen,
} = casesSlice.actions;

export default casesSlice.reducer;

// ====================== SELECTORS ======================

export const selectAllCases = (state) => state.cases.cases;
export const selectCasesStatus = (state) => state.cases.status;
export const selectCurrentCase = (state) => {
  const { cases, currentCaseId } = state.cases;
  return cases.find((c) => c.case_id === currentCaseId);
};
export const selectActiveTreatment = (state) => ({
  timerEnd: state.cases.treatmentTimerEnd,
  reportId: state.cases.activeReportId,
  patientName: state.cases.activePatientName,
  caseTitle: state.cases.activeCaseTitle,
  deviceId: state.cases.activeDeviceId,
});
export const selectExecutionStatus = (state) => state.cases.executionStatus;
export const selectPendingReportData = (state) => state.cases.pendingReportData;

export const selectIsCaseLoading = (state, caseId) => !!state.cases.loadingCaseIds[caseId];
export const selectCaseLoadingType = (state, caseId) => state.cases.loadingCaseIds[caseId];
export const selectIsReportLoading = (state, reportId) => !!state.cases.loadingReportIds[reportId];
export const selectReportLoadingType = (state, reportId) => state.cases.loadingReportIds[reportId];