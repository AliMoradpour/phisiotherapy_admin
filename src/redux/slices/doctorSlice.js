import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../../services/doctorService";

const initialState = {
  patients: [],
  devices: [],
  isLoading: false,
  error: null,
};

export const fetchAllPatients = createAsyncThunk("doctor/fetchAllPatients", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchPatientsApi();
    return data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch patients.");
  }
});
export const fetchAllDevices = createAsyncThunk("doctor/fetchAllDevices", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchDevicesApi();
    return data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch patients.");
  }
});

const doctorSlice = createSlice({
  name: "doctor",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Helper for standard async handling
    const handlePending = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const handleRejected = (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    };

    builder
      // fetch Patients
      .addCase(fetchAllPatients.pending, handlePending)
      .addCase(fetchAllPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients = action.payload;
      })
      .addCase(fetchAllPatients.rejected, handleRejected)
      .addCase(fetchAllDevices.pending, handlePending)
      .addCase(fetchAllDevices.fulfilled, (state, action) => {
        (state.isLoading = false), (state.devices = action.payload);
      })
      .addCase(fetchAllDevices.rejected, handleRejected)
  },
});

export default doctorSlice.reducer;
