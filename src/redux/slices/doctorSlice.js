import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../../services/doctorService";

const initialState = {
  patients: [],
  devices: [],
  profile: [],
  appointments: [],
  appointmentStatusFilter: "all",
  selectedWeek: new Date().toISOString().split("T")[0],
  deviceUsage: null,
  questions: [],
  questionsLoading: false,
  isLoading: false,
  error: null,
};

// --- Patients thunks
export const fetchAllPatients = createAsyncThunk("doctor/fetchAllPatients", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchPatientsApi();
    return data;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch patients.");
  }
});

export const addPatient = createAsyncThunk("doctor/addPatient", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.addPatientApi(payload);
    return data;
  } catch (error) {
    console.error("Add patient API error:", error.response?.data); // 🔥 DEBUG
    
    const errorData = error?.response?.data;
    
    // Handle FastAPI validation errors (array format)
    if (errorData?.detail && Array.isArray(errorData.detail)) {
      const errorMessages = errorData.detail.map(err => {
        if (typeof err === 'string') return err;
        if (err.msg && err.loc) {
          // Format: "field_name: error message"
          const field = err.loc[err.loc.length - 1]; // Get last element (field name)
          return `${field}: ${err.msg}`;
        }
        if (err.msg) return err.msg;
        return 'Validation error';
      });
      return rejectWithValue(errorMessages.join(' | ')); // ✅ Return STRING
    }
    
    // Handle single error message
    if (errorData?.detail && typeof errorData.detail === 'string') {
      return rejectWithValue(errorData.detail);
    }
    
    // Handle error message
    if (errorData?.message) {
      return rejectWithValue(errorData.message);
    }
    
    // Fallback
    return rejectWithValue(error.message || "Failed to add patient.");
  }
});

export const editPatient = createAsyncThunk("doctor/editPatient", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.editPatientApi(payload);
    return data;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to edit patient.");
  }
});

export const deletePatient = createAsyncThunk("doctor/deletePatient", async (patientId, { rejectWithValue }) => {
  try {
    await api.deletePatientApi(patientId);
    return patientId;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to delete patient.");
  }
});

// --- Appointments thunks
export const fetchAppointments = createAsyncThunk("doctor/fetchAppointments", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchAppointmentsApi();
    return data;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch appointments.");
  }
});

export const createAppointment = createAsyncThunk(
  "doctor/createAppointment",
  async (appointmentData, { rejectWithValue }) => {
    try {
      const { data } = await api.createAppointmentApi(appointmentData);
      return data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to create appointment.");
    }
  }
);

export const updateAppointment = createAsyncThunk(
  "doctor/updateAppointment",
  async ({ appointmentId, updateData }, { rejectWithValue }) => {
    try {
      const { data } = await api.updateAppointmentApi(appointmentId, updateData);
      return data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to update appointment.");
    }
  }
);

export const deleteAppointment = createAsyncThunk(
  "doctor/deleteAppointment",
  async (appointmentId, { rejectWithValue }) => {
    try {
      await api.deleteAppointmentApi(appointmentId);
      return appointmentId;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || error.message || "Failed to delete appointment.");
    }
  }
);

// --- Devices / Profile thunks
export const fetchDoctorAllDevices = createAsyncThunk(
  "doctor/fetchDoctorAllDevices",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.fetchDoctorDevicesApi();
      return data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch devices.");
    }
  }
);

export const fetchDoctorProfile = createAsyncThunk("doctor/fetchDoctorProfile", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchDoctorProfileApi();
    return data;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch profile.");
  }
});

// Device Usage
export const fetchDeviceUsage = createAsyncThunk("doctor/fetchDeviceUsage", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchDeviceUsageApi();
    const parsedData = typeof data === "string" ? JSON.parse(data) : data;
    return parsedData;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch device usage.");
  }
});

export const fetchDoctorQuestions = createAsyncThunk("doctor/fetchDoctorQuestions", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.fetchTreatmentQuestionsApi();
    return data;
  } catch (error) {
    return rejectWithValue(error?.response?.data?.detail || error.message || "Failed to fetch questions.");
  }
});

// --- Slice
const doctorSlice = createSlice({
  name: "doctor",
  initialState,
  reducers: {
    setSelectedWeek: (state, action) => {
      state.selectedWeek = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const handleRejected = (state, action) => {
      state.isLoading = false;
      state.error = action.payload || action.error?.message || "Something went wrong";
    };

    builder
      // fetchAllPatients
      .addCase(fetchAllPatients.pending, handlePending)
      .addCase(fetchAllPatients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.patients = Array.isArray(action.payload) ? action.payload : [];
        state.error = null;
      })
      .addCase(fetchAllPatients.rejected, handleRejected)

      // addPatient
      .addCase(addPatient.pending, handlePending)
      .addCase(addPatient.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) state.patients.push(action.payload);
        state.error = null;
      })
      .addCase(addPatient.rejected, handleRejected)

      // editPatient
      .addCase(editPatient.pending, handlePending)
      .addCase(editPatient.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        const updated = action.payload;
        if (!updated) return;
        const updatedId = updated.id ?? updated.patient_id;
        const idx = state.patients.findIndex((p) => (p.id ?? p.patient_id) === updatedId);
        if (idx !== -1) {
          state.patients[idx] = updated;
        }
      })
      .addCase(editPatient.rejected, handleRejected)

      // deletePatient
      .addCase(deletePatient.pending, handlePending)
      .addCase(deletePatient.fulfilled, (state, action) => {
        state.isLoading = false;
        const removedId = action.payload;
        state.patients = state.patients.filter((p) => (p.id ?? p.patient_id) !== removedId);
        state.error = null;
      })
      .addCase(deletePatient.rejected, handleRejected)

      // fetchAppointments
      .addCase(fetchAppointments.pending, handlePending)
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.appointments = action.payload;
        state.error = null;
      })
      .addCase(fetchAppointments.rejected, handleRejected)

      // createAppointment
      .addCase(createAppointment.pending, handlePending)
      .addCase(createAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) state.appointments.push(action.payload);
        state.error = null;
      })
      .addCase(createAppointment.rejected, handleRejected)

      // updateAppointment
      .addCase(updateAppointment.pending, handlePending)
      .addCase(updateAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedDataFromApi = action.payload;
        const idx = state.appointments.findIndex((a) => a.id === updatedDataFromApi.id);

        if (idx !== -1) {
          state.appointments[idx] = {
            ...state.appointments[idx],
            ...updatedDataFromApi,
          };
        }
        state.error = null;
      })
      .addCase(updateAppointment.rejected, handleRejected)

      // deleteAppointment
      .addCase(deleteAppointment.pending, handlePending)
      .addCase(deleteAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        const removedId = action.payload;
        state.appointments = state.appointments.filter((a) => (a.id ?? a.appointmentId) !== removedId);
        state.error = null;
      })
      .addCase(deleteAppointment.rejected, handleRejected)

      // fetchDoctorAllDevices
      .addCase(fetchDoctorAllDevices.pending, handlePending)
      .addCase(fetchDoctorAllDevices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.devices = Array.isArray(action.payload) ? action.payload : action.payload ?? [];
        state.error = null;
      })
      .addCase(fetchDoctorAllDevices.rejected, handleRejected)

      // fetchDoctorProfile
      .addCase(fetchDoctorProfile.pending, handlePending)
      .addCase(fetchDoctorProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(fetchDoctorProfile.rejected, handleRejected)

      // fetchDeviceUsage
      .addCase(fetchDeviceUsage.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchDeviceUsage.fulfilled, (state, action) => {
        state.deviceUsage = action.payload;
        state.error = null;
      })
      .addCase(fetchDeviceUsage.rejected, (state, action) => {
        state.error = action.payload;
        // Set empty data on error
        state.deviceUsage = null;
      })

      // fetchDoctorQuestions
      .addCase(fetchDoctorQuestions.pending, (state) => {
        state.questionsLoading = true;
        state.error = null;
      })
      .addCase(fetchDoctorQuestions.fulfilled, (state, action) => {
        state.questionsLoading = false;
        state.questions = action.payload;
        state.error = null;
      })
      .addCase(fetchDoctorQuestions.rejected, (state, action) => {
        state.questionsLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setSelectedWeek, clearError } = doctorSlice.actions;
export default doctorSlice.reducer;
