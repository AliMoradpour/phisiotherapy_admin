import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import * as api from '../../services/doctorService';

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
      return rejectWithValue(error.message);
    }
  }
);

export const updateCaseStatus = createAsyncThunk(
  'cases/updateCaseStatus',
  async ({ caseId, status }, { rejectWithValue }) => {
    try {
      // API expects { case_id: id, status: newStatus }
      const { data } = await api.updateCaseStatusApi({ case_id: caseId, status });
      toast.success('Case status updated!');
      return { caseId, status, data }; 
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createReport = createAsyncThunk(
  'cases/createReport',
  async ({ caseId, reportData }, { rejectWithValue }) => {
    try {
      // reportData must be FormData
      const { data } = await api.createReportApi(caseId, reportData);
      // Assuming 'data' contains the full new report object
      toast.success('Report submitted successfully. Starting device selection...');
      return { caseId, report: data }; 
    } catch (error) {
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
    treatmentTimerEnd: null, // Timestamp for 30-min treatment end
    currentCaseId: null, // ID of the case currently open
    currentReport: null, // Data of the report currently open
    // Modals state to manage flow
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
      // Fetch Cases
      .addCase(fetchCases.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchCases.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.cases = action.payload; 
      })
      .addCase(fetchCases.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message; })
      
      // Create Case
      .addCase(createCase.fulfilled, (state, action) => {
        state.cases.push(action.payload);
      })
      
      // Delete Case
      .addCase(deleteCase.fulfilled, (state, action) => {
        state.cases = state.cases.filter(c => c.id !== action.payload);
      })

      // Update Case Status
      .addCase(updateCaseStatus.fulfilled, (state, action) => {
        const index = state.cases.findIndex(c => c.id === action.payload.caseId);
        if (index !== -1) {
          state.cases[index].status = action.payload.status;
        }
      })

      // Create Report (Success -> Open Device Modal)
      .addCase(createReport.fulfilled, (state, action) => {
        const { caseId, report } = action.payload;
        const caseIndex = state.cases.findIndex(c => c.id === caseId);
        if (caseIndex !== -1) {
          if (!state.cases[caseIndex].reports) state.cases[caseIndex].reports = [];
          state.cases[caseIndex].reports.push(report);
        }
        state.isNewReportModalOpen = false; 
        state.isDeviceSelectModalOpen = true; 
        state.currentReport = report; 
      })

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