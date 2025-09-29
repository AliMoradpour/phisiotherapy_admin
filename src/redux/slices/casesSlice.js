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
      const { data } = await api.createReportApi(caseId, reportData);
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
      .addCase(fetchCases.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchCases.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Ensure 'cases' is an array
        const data = action.payload;
        state.cases = Array.isArray(data) ? data : data.cases || [];
      })
      .addCase(fetchCases.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message; })
      
      // FIX: Use map/spread to return a new array instance, guaranteeing UI refresh
      .addCase(createCase.fulfilled, (state, action) => {
        // Returns a new array with the new case added
        state.cases = [...state.cases, action.payload];
      })
      
      .addCase(deleteCase.fulfilled, (state, action) => {
        // Returns a new array without the deleted case
        state.cases = state.cases.filter(c => c.id !== action.payload);
      })
      
      // FIX: Use map to update the specific case instance
      .addCase(updateCaseStatus.fulfilled, (state, action) => {
        state.cases = state.cases.map(c => 
          c.id === action.payload.caseId ? { ...c, status: action.payload.status } : c
        );
      })

      // FIX: Use map/spread to ensure nested immutability for the reports array
      .addCase(createReport.fulfilled, (state, action) => {
        const { caseId, report } = action.payload;
        
        state.cases = state.cases.map(c => {
          if (c.id !== caseId) return c;
          
          // Create new reports array by spreading old reports and adding the new one
          const updatedReports = [...(c.reports || []), report];
          
          // Return a new case object with the updated reports array
          return { ...c, reports: updatedReports };
        });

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
