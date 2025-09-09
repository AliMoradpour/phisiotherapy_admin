import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getAllDoctorsApi,
  addDoctorApi,
  updateDoctorApi,
  deleteDoctorsApi,
} from "../../services/adminService";

const initialState = {
  doctors: [],
  isLoading: false,
  error: null,
};

// Fetch all doctors
export const fetchAllDoctors = createAsyncThunk(
  "adminDoctor/fetchAllDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getAllDoctorsApi();
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail || "Failed to fetch doctors."
      );
    }
  }
);

// Add doctor
export const addDoctor = createAsyncThunk(
  "adminDoctor/addDoctor",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await addDoctorApi(formData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail || "Failed to add doctor."
      );
    }
  }
);

// Update doctor
export const updateDoctor = createAsyncThunk(
  "adminDoctor/updateDoctor",
  async ({ doctorId, formData }, { rejectWithValue }) => {
    try {
      const res = await updateDoctorApi(doctorId, formData);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail || "Failed to update doctor."
      );
    }
  }
);

// Delete doctors
export const deleteDoctors = createAsyncThunk(
  "adminDoctor/deleteDoctors",
  async (doctorIds, { rejectWithValue }) => {
    try {
      await deleteDoctorsApi(doctorIds);
      return doctorIds;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail || "Failed to delete doctors."
      );
    }
  }
);

const adminSlice = createSlice({
  name: "adminDoctor",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all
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
      // Add
      .addCase(addDoctor.fulfilled, (state, action) => {
        state.doctors.push(action.payload);
        state.error = null;
      })
      .addCase(addDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update
      .addCase(updateDoctor.fulfilled, (state, action) => {
        const updatedDoctor = action.payload;
        const index = state.doctors.findIndex(
          (doc) => doc.doctor_id === updatedDoctor.doctor_id
        );
        if (index !== -1) {
          state.doctors[index] = updatedDoctor;
        }
        state.error = null;
      })
      .addCase(updateDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteDoctors.fulfilled, (state, action) => {
        const deletedIds = action.payload;
        state.doctors = state.doctors.filter(
          (doc) => !deletedIds.includes(doc.doctor_id)
        );
        state.error = null;
      })
      .addCase(deleteDoctors.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;
