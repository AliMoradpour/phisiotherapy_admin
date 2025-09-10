import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getAllDoctorsApi,
  addDoctorApi,
  updateDoctorApi,
  deleteDoctorsApi,
  getSubscriptionsApi,
  getDoctorAPI,
} from "../../services/adminService";

const initialState = {
  doctors: [],
  singleDoctor: null,
  subscription: null,
  isLoading: false,
  error: null,
};

// ====================== Doctors ======================

// Fetch all doctors
export const fetchAllDoctors = createAsyncThunk("admin/fetchAllDoctors", async (_, { rejectWithValue }) => {
  try {
    const res = await getAllDoctorsApi();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch doctors.");
  }
});

// fetch one doctor
export const fetchDoctor = createAsyncThunk("admin/fetchDoctor", async (doctorId, { rejectWithValue }) => {
  try {
    const {data} = await getDoctorAPI(doctorId);
    return data[0];
    
  } catch (error) {
    return rejectWithValue(error.response.data.detial || "fail to get doctor");
  }
});

// Add doctor
export const addDoctor = createAsyncThunk("admin/addDoctor", async (formData, { rejectWithValue }) => {
  try {
    const res = await addDoctorApi(formData);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to add doctor.");
  }
});

// Update doctor
export const updateDoctor = createAsyncThunk(
  "admin/updateDoctor",
  async ({ doctorId, formData }, { rejectWithValue }) => {
    try {
      const res = await updateDoctorApi(doctorId, formData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update doctor.");
    }
  }
);

// Delete doctors
export const deleteDoctors = createAsyncThunk("admin/deleteDoctors", async (doctorIds, { rejectWithValue }) => {
  try {
    await deleteDoctorsApi(doctorIds);
    return doctorIds;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to delete doctors.");
  }
});

// ====================== Subscription ======================

export const fetchSubscription = createAsyncThunk("admin/fetchSubscription", async (_, { rejectWithValue }) => {
  try {
    const res = await getSubscriptionsApi();
    return res.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || "Failed to fetch subscription.");
  }
});

// ====================== Slice ======================

const adminSlice = createSlice({
  name: "adminDoctor",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ================= Doctors =================
      .addCase(fetchAllDoctors.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllDoctors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors = action.payload;
        state.error = null;
      })
      .addCase(fetchAllDoctors.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(addDoctor.fulfilled, (state, action) => {
        state.doctors.push(action.payload);
        state.error = null;
      })
      .addCase(addDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })

      .addCase(updateDoctor.fulfilled, (state, action) => {
        const updatedDoctor = action.payload;
        const index = state.doctors.findIndex((doc) => doc.doctor_id === updatedDoctor.doctor_id);
        if (index !== -1) {
          state.doctors[index] = updatedDoctor;
        }
        state.error = null;
      })
      .addCase(updateDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })

      .addCase(deleteDoctors.fulfilled, (state, action) => {
        const deletedIds = action.payload;
        state.doctors = state.doctors.filter((doc) => !deletedIds.includes(doc.doctor_id));
        state.error = null;
      })
      .addCase(deleteDoctors.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchDoctor.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(fetchDoctor.fulfilled, (state, action) => {
        (state.isLoading = false), (state.singleDoctor = action.payload), (state.error = null);
      })

      // ================= Subscription =================
      .addCase(fetchSubscription.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscription = action.payload && action.payload.length > 0 ? action.payload[0] : null;
        state.error = null;
      })
      .addCase(fetchSubscription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;
