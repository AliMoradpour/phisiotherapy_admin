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
      toast.success("Case deleted successfully!");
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
      toast.success("Case status updated!");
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
      toast.success("Report submitted successfully. Starting device selection...");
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
    
    status: "idle",
    questionsStatus: "idle",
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
    },
    
    setDeviceSelectModalOpen: (state, action) => {
      state.isDeviceSelectModalOpen = action.payload;
    },
  },
  
  extraReducers: (builder) => {
    builder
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

      .addCase(deleteCase.pending, (state) => {
        state.status = "loading";
      })
      .addCase(deleteCase.fulfilled, (state, action) => {
        state.status = "succeeded";
        const deletedCaseId = action.payload;
        state.cases = state.cases.filter((c) => c.case_id !== deletedCaseId);
      })
      .addCase(deleteCase.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(updateCaseStatus.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateCaseStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        const { caseId, status } = action.payload;
        const caseIndex = state.cases.findIndex((c) => c.case_id === caseId);
        if (caseIndex !== -1) {
          state.cases[caseIndex].case_status = status;
        }
      })
      .addCase(updateCaseStatus.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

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
        state.isDeviceSelectModalOpen = true;
        state.currentReport = report;
      })
      .addCase(createReport.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message || "Failed to create report";
      })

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

      .addCase(checkExecutionStatus.pending, (state) => {
        state.executionStatus = null;
      })
      .addCase(checkExecutionStatus.fulfilled, (state, action) => {
        state.executionStatus = action.payload;
      })
      .addCase(checkExecutionStatus.rejected, (state, action) => {
        state.executionStatus = null;
      })

      .addCase(startTreatmentProcess.pending, (state) => {
        state.status = "loading";
      })
      .addCase(startTreatmentProcess.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.treatmentTimerEnd = action.payload.timerEnd;
        state.activeReportId = action.payload.reportId;
        state.activePatientName = action.payload.patientName;
        state.activeCaseTitle = action.payload.caseTitle;
        state.activeDeviceId = action.payload.deviceId;
        state.isDeviceSelectModalOpen = false;
      })
      .addCase(startTreatmentProcess.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to start treatment";
      })

      .addCase(cancelProcess.pending, (state) => {
        state.status = "loading";
      })
      .addCase(cancelProcess.fulfilled, (state) => {
        state.status = "succeeded";
        state.treatmentTimerEnd = null;
        state.activeReportId = null;
        state.activePatientName = null;
        state.activeCaseTitle = null;
        state.activeDeviceId = null;
        state.executionStatus = null;
      })
      .addCase(cancelProcess.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to cancel process";
      })

      .addCase(completeProcess.pending, (state) => {
        state.status = "loading";
      })
      .addCase(completeProcess.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.treatmentTimerEnd = null;
        state.activeReportId = null;
        state.activePatientName = null;
        state.activeCaseTitle = null;
        state.activeDeviceId = null;
        state.executionStatus = null;
        
        const reportId = action.payload;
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
        state.status = "failed";
        state.error = action.payload || "Failed to complete process";
      });
  },
});

export const {
  clearTreatmentTimer,
  setCurrentCaseId,
  setCurrentReport,
  setCaseModalOpen,
  setNewReportModalOpen,
  setReportDetailsModalOpen,
  setDeviceSelectModalOpen,
} = casesSlice.actions;

export default casesSlice.reducer;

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