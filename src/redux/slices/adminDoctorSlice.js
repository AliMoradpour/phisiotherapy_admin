// src/redux/slices/adminDoctorSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getAllDoctorsApi } from "../../services/adminService";

const initialState = {
  loading: false,
  doctors: [],
  error: null,
};

// Async thunk for fetching doctors as admin
export const fetchAdminDoctors = createAsyncThunk(
  "adminDoctor/fetchAdminDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getAllDoctorsApi();
      return res.data; // assume API returns array of doctors
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch doctors");
    }
  }
);

const adminDoctorSlice = createSlice({
  name: "adminDoctor",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDoctors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminDoctors.fulfilled, (state, action) => {
        state.loading = false;
        state.doctors = action.payload;
      })
      .addCase(fetchAdminDoctors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default adminDoctorSlice.reducer;
