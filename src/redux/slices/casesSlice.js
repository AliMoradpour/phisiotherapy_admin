import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import * as api from '../../services/doctorService';

// --- ASYNC THUNKS ---

export const fetchCases = createAsyncThunk(
  'cases/fetchCases',
  async (patientId, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchCasesApi(patientId);
      return data;
    } catch (error) {
      toast.error('Failed to fetch cases.');
      return rejectWithValue(error.message);
    }
  }
);

export const createCase = createAsyncThunk(
  'cases/createCase',
  async (caseData, { rejectWithValue }) => {
    try {
      const { data } = await api.createCaseApi(caseData);
      toast.success('Case created successfully!');
      return data;
    } catch (error) {
      toast.error('Failed to create case.');
      return rejectWithValue(error.message);
    }
  }
);

export const deleteCase = createAsyncThunk(
  'cases/deleteCase',
  async (caseId, { rejectWithValue }) => {
    try {
      await api.deleteCaseApi(caseId);
      toast.success('Case deleted successfully!');
      return caseId;
    } catch (error) {
      toast.error('Failed to delete case.');
      return rejectWithValue(error.message);
    }
  }
);

export const updateCaseStatus = createAsyncThunk(
  'cases/updateCaseStatus',
  async ({ caseId, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.updateCaseStatusApi({ case_id: caseId, status });
      toast.success('Case status updated!');
      return { caseId, status, data }; 
    } catch (error) {
      toast.error('Failed to update case status.');
      return rejectWithValue(error.message);
    }
  }
);

export const createReport = createAsyncThunk(
  'cases/createReport',
  async ({ caseId, reportData }, { rejectWithValue }) => {
    try {
      const { data } = await api.createReportApi(caseId, reportData);
      toast.success('Report submitted successfully. Starting device selection...');
      return { caseId, report: data }; 
    } catch (error) {
      toast.error('Failed to create report.');
      return rejectWithValue(error.message);
    }
  }
);

export const startTreatmentProcess = createAsyncThunk(
  'cases/startTreatmentProcess',
  async (deviceId, { rejectWithValue }) => {
    try {
      await api.startTreatmentProcessApi(deviceId);
      toast.success('Treatment process started! Timer initiated.');
      return Date.now() + 30 * 60 * 1000;
    } catch (error) {
      toast.error('Failed to start treatment process.');
      return rejectWithValue(error.message);
    }
  }
);

// --- SLICE DEFINITION ---

const casesSlice = createSlice({
  name: 'cases',
  initialState: {
    cases: [],
    status: 'idle', 
    treatmentTimerEnd: null,
    currentCaseId: null,
    currentReport: null,
    isCaseModalOpen: false,
    isReportDetailsModalOpen: false,
    isNewReportModalOpen: false,
    isDeviceSelectModalOpen: false,
    error: null,
  },
  reducers: {
    clearTreatmentTimer: (state) => {
      state.treatmentTimerEnd = null;
    },
    setCurrentCaseId: (state, action) => {
      state.currentCaseId = action.payload;
    },
    setCurrentReport: (state, action) => {
      state.currentReport = action.payload;
    },
    setCaseModalOpen: (state, action) => {
      state.isCaseModalOpen = action.payload;
      if (!action.payload) state.currentCaseId = null; 
    },
    setReportDetailsModalOpen: (state, action) => {
      state.isReportDetailsModalOpen = action.payload;
      if (!action.payload) state.currentReport = null;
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
      // FETCH CASES
      .addCase(fetchCases.pending, (state) => { 
        state.status = 'loading'; 
      })
      .addCase(fetchCases.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const data = action.payload;
        state.cases = Array.isArray(data) ? data : data.cases || [];
      })
      .addCase(fetchCases.rejected, (state, action) => { 
        state.status = 'failed'; 
        state.error = action.payload || action.error.message; 
      })
      
      .addCase(createCase.fulfilled, (state, action) => {
        const newCase = action.payload;
        state.cases.push(newCase);
      })
      
      // DELETE CASE - FIX: Use case_id instead of id
      .addCase(deleteCase.fulfilled, (state, action) => {
        const deletedCaseId = action.payload;
        state.cases = state.cases.filter(c => c.case_id !== deletedCaseId);
      })

      .addCase(updateCaseStatus.fulfilled, (state, action) => {
        const { caseId, status } = action.payload;
        const caseIndex = state.cases.findIndex(c => c.case_id === caseId);
        if (caseIndex !== -1) {
          state.cases[caseIndex].case_status = status;
        }
      })

      .addCase(createReport.fulfilled, (state, action) => {
        const { caseId, report } = action.payload;
        const caseIndex = state.cases.findIndex(c => c.case_id === caseId);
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

      // START TREATMENT PROCESS
      .addCase(startTreatmentProcess.fulfilled, (state, action) => {
        state.treatmentTimerEnd = action.payload;
        state.isDeviceSelectModalOpen = false;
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