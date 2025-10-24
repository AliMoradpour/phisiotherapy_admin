import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as api from "../../services/doctorService";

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
      const { data } = await api.updateCaseStatusApi({
        case_id: caseId,
        status,
      });
      toast.success(
        `Case ${status === "active" ? "reopened" : "closed"} successfully!`
      );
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

      if (
        error.response?.data?.detail &&
        Array.isArray(error.response.data.detail)
      ) {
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
      return { caseId, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const startTreatmentProcess = createAsyncThunk(
  "cases/startTreatmentProcess",
  async (
    { deviceId, reportId, patientName, caseTitle, caseId, patientId },
    { rejectWithValue }
  ) => {
    try {
      await api.startProcessApi(reportId, deviceId);

      return {
        caseId: caseId,
        reportId: reportId,
        deviceId: deviceId,
        patientId: patientId,
        patientName: patientName || "Unknown Patient",
        caseTitle: caseTitle || "Unknown Case",
        timerEnd: Date.now() + 30 * 60 * 1000,
        startTime: Date.now(),
      };
    } catch (error) {
      let errorMessage = "Failed to start treatment process";

      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          errorMessage = error.response.data.detail
            .map((err) => {
              if (typeof err === "string") return err;
              if (err.msg) return err.msg;
              return JSON.stringify(err);
            })
            .join(", ");
        } else if (typeof error.response.data.detail === "string") {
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
  async ({ reportId, caseId }, { rejectWithValue }) => {
    try {
      await api.cancelProcessApi(reportId);
      return { reportId, caseId };
    } catch (error) {
      toast.error("Failed to cancel process.");
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const completeProcess = createAsyncThunk(
  "cases/completeProcess",
  async ({ reportId, caseId }, { rejectWithValue }) => {
    try {
      return { reportId, caseId };
    } catch (error) {
      toast.error("Failed to complete process.");
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const casesSlice = createSlice({
  name: "cases",
  initialState: {
    cases: [],
    treatmentQuestions: [],
    
    // NEW: Store execution status per case
    executionStatusByCase: {},
    pendingReportData: null,

    status: "idle",
    questionsStatus: "idle",
    executionStatusLoading: false,
    loadingCaseIds: {},
    loadingReportIds: {},
    error: null,

    // NEW: Store multiple active treatments by case ID
    activeTreatmentsByCaseId: {},

    currentCaseId: null,
    currentReport: null,

    isCaseModalOpen: false,
    isReportDetailsModalOpen: false,
    isNewReportModalOpen: false,
    isDeviceSelectModalOpen: false,
  },

  reducers: {
    clearTreatmentTimer: (state, action) => {
      const caseId = action.payload;
      if (caseId && state.activeTreatmentsByCaseId[caseId]) {
        delete state.activeTreatmentsByCaseId[caseId];
      }
    },
    
    clearAllTreatmentTimers: (state) => {
      state.activeTreatmentsByCaseId = {};
    },
    
    clearExecutionStatus: (state, action) => {
      const caseId = action.payload;
      if (caseId) {
        delete state.executionStatusByCase[caseId];
      } else {
        state.executionStatusByCase = {};
      }
      state.executionStatusLoading = false;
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
        state.pendingReportData = null;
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
      })
      .addCase(createCase.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(deleteCase.pending, (state, action) => {
        const caseId = action.meta.arg;
        state.loadingCaseIds[caseId] = "deleting";
      })
      .addCase(deleteCase.fulfilled, (state, action) => {
        const deletedCaseId = action.payload;
        delete state.loadingCaseIds[deletedCaseId];
        delete state.activeTreatmentsByCaseId[deletedCaseId];
        delete state.executionStatusByCase[deletedCaseId];
        state.cases = state.cases.filter((c) => c.case_id !== deletedCaseId);
      })
      .addCase(deleteCase.rejected, (state, action) => {
        const caseId = action.meta.arg;
        delete state.loadingCaseIds[caseId];
        state.error = action.payload || action.error.message;
      })

      .addCase(updateCaseStatus.pending, (state, action) => {
        const { caseId } = action.meta.arg;
        state.loadingCaseIds[caseId] = "updating";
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
        state.pendingReportData = null;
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
        state.executionStatusLoading = true;
      })
      .addCase(checkExecutionStatus.fulfilled, (state, action) => {
        state.executionStatusLoading = false;
        const { caseId, data } = action.payload;
        state.executionStatusByCase[caseId] = data;
      })
      .addCase(checkExecutionStatus.rejected, (state, action) => {
        state.executionStatusLoading = false;
      })

      .addCase(startTreatmentProcess.pending, (state, action) => {
        const { reportId } = action.meta.arg;
        state.loadingReportIds[reportId] = "starting";
      })
      .addCase(startTreatmentProcess.fulfilled, (state, action) => {
        const { caseId, reportId, deviceId, patientId, patientName, caseTitle, timerEnd } = action.payload;
        delete state.loadingReportIds[reportId];

        // Store treatment info by case ID
        state.activeTreatmentsByCaseId[caseId] = {
          reportId,
          deviceId,
          patientId,
          patientName,
          caseTitle,
          timerEnd,
          startTime: Date.now(),
        };
        
        state.isDeviceSelectModalOpen = false;
      })
      .addCase(startTreatmentProcess.rejected, (state, action) => {
        const { reportId } = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to start treatment";
      })

      .addCase(cancelProcess.pending, (state, action) => {
        const { reportId } = action.meta.arg;
        state.loadingReportIds[reportId] = "cancelling";
      })
      .addCase(cancelProcess.fulfilled, (state, action) => {
        const { reportId, caseId } = action.payload;
        delete state.loadingReportIds[reportId];

        if (caseId && state.activeTreatmentsByCaseId[caseId]) {
          delete state.activeTreatmentsByCaseId[caseId];
        }
        
        if (caseId && state.executionStatusByCase[caseId]) {
          delete state.executionStatusByCase[caseId];
        }
      })
      .addCase(cancelProcess.rejected, (state, action) => {
        const { reportId } = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to cancel process";
      })

      .addCase(completeProcess.pending, (state, action) => {
        const { reportId } = action.meta.arg;
        state.loadingReportIds[reportId] = "completing";
      })
      .addCase(completeProcess.fulfilled, (state, action) => {
        const { reportId, caseId } = action.payload;
        delete state.loadingReportIds[reportId];

        if (caseId && state.activeTreatmentsByCaseId[caseId]) {
          delete state.activeTreatmentsByCaseId[caseId];
        }
        
        if (caseId && state.executionStatusByCase[caseId]) {
          delete state.executionStatusByCase[caseId];
        }

        state.cases.forEach((caseItem) => {
          if (caseItem.reports) {
            const report = caseItem.reports.find(
              (r) => r.report_id === reportId || r.id === reportId
            );
            if (report) {
              report.is_done = true;
            }
          }
        });
      })
      .addCase(completeProcess.rejected, (state, action) => {
        const { reportId } = action.meta.arg;
        delete state.loadingReportIds[reportId];
        state.error = action.payload || "Failed to complete process";
      });
  },
});

export const {
  clearTreatmentTimer,
  clearAllTreatmentTimers,
  clearExecutionStatus,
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

// Selectors
export const selectAllCases = (state) => state.cases.cases;
export const selectCasesStatus = (state) => state.cases.status;

export const selectCurrentCase = (state) => {
  const { cases, currentCaseId } = state.cases;
  return cases.find((c) => c.case_id === currentCaseId);
};

export const selectActiveTreatmentForCase = (caseId) => (state) => {
  return state.cases.activeTreatmentsByCaseId[caseId] || null;
};

export const selectAllActiveTreatments = (state) => {
  return state.cases.activeTreatmentsByCaseId;
};

export const selectExecutionStatusForCase = (caseId) => (state) => {
  return state.cases.executionStatusByCase[caseId] || null;
};

export const selectPendingReportData = (state) => state.cases.pendingReportData;

export const selectCaseHasActiveTreatment = (caseId) => (state) => {
  return !!state.cases.activeTreatmentsByCaseId[caseId];
};