import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../../services/doctorService";

const initialState = {
  patients: [],
  devices: [],
  isLoading: false,
  error: null,
};

// patients
export const fetchAllPatients = createAsyncThunk("doctor/fetchAllPatients", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchPatientsApi();
    return data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch patients.");
  }
});
export const addPatient = createAsyncThunk("doctor/addPatient", async (data, { rejectWithValue }) => {
  try {
    const res = await api.addPatientApi(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch patients.");
  }
});
export const editPatient = createAsyncThunk("doctor/editPatient", async (data, { rejectWithValue }) => {
  try {
    const res = await api.editPatientApi(data);
    return res.data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to edit patients.");
  }
});
export const deletePatient = createAsyncThunk("doctor/deletePatient", async (patientId, { rejectWithValue }) => {
  try {
    const res = await api.deletePatientApi(patientId);
    return patientId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to delete patient.");
  }
});

// devices
export const fetchDoctorAllDevices = createAsyncThunk(
  "doctor/fetchDoctorAllDevices",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchDoctorDevicesApi();
      return data;
    } catch (error) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch devices.");
    }
  }
);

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
      // add patient
      .addCase(addPatient.pending, handlePending)
      .addCase(addPatient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients.push(action.payload);
      })
      .addCase(addPatient.rejected, handleRejected)
      // edit patient
      .addCase(editPatient.pending, handlePending)
      .addCase(editPatient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;

        const updatedPatient = action.payload;
        const patientIndex = state.patients.findIndex((patient) => patient.patient_id === updatedPatient.patient_id);

        if (patientIndex !== -1) {
          state.patients[patientIndex] = updatedPatient;
        }
      })
      .addCase(editPatient.rejected, handleRejected)
      // delete patient
      .addCase(deletePatient.pending, handlePending)
      .addCase(deletePatient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients = state.patients.filter((pat) => pat.patient_id !== action.payload);
      })
      .addCase(deletePatient.rejected, handleRejected)

      // fetch Devices
      .addCase(fetchDoctorAllDevices.pending, handlePending)
      .addCase(fetchDoctorAllDevices.fulfilled, (state, action) => {
        state.isLoading = false,
        state.devices = action.payload
      })
      .addCase(fetchDoctorAllDevices.rejected, handleRejected);
  },
});

export default doctorSlice.reducer;
