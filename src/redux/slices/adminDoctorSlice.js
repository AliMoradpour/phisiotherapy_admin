import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getAllDoctorsApi, addDoctorApi } from "../../services/adminService";

export const fetchAdminDoctors = createAsyncThunk(
  "adminDoctor/fetchAdminDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getAllDoctorsApi();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch doctors");
    }
  }
);

export const addDoctor = createAsyncThunk(
  "adminDoctor/addDoctor",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await addDoctorApi(formData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to add doctor");
    }
  }
);

export const deleteAdminDoctors = createAsyncThunk(
  "adminDoctor/deleteAdminDoctors",
  async (doctorIds, { dispatch, rejectWithValue }) => {
    try {
      await deleteDoctorsApi(doctorIds);
      dispatch(fetchAdminDoctors());
      return doctorIds;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to delete doctors");
    }
  }
);

const initialState = {
  doctors: [],
  loading: false,
  error: null,
};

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
      })
      .addCase(addDoctor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addDoctor.fulfilled, (state, action) => {
        state.loading = false;
        state.doctors.push(action.payload);
      })
      .addCase(addDoctor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default adminDoctorSlice.reducer;