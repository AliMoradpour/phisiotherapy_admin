import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getAllDoctorsApi,
  addDoctorApi,
  updateDoctorApi,
  getSubscriptionsApi,
  getDoctorAPI,
  deleteDoctorApi,
  getAllDevicesApi,
  deleteDeviceApi,
  addDeviceApi,
  activeDeviceApi,
} from "../../services/adminService";

const initialState = {
  doctors: [],
  devices: [],
  singleDoctor: null,
  subscription: null,
  isLoading: false,
  error: null,
  isActiveDevice: null,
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
    const { data } = await getDoctorAPI(doctorId);
    return data[0];
  } catch (error) {
    return rejectWithValue(error.response.data.detial || "fail to get doctor");
  }
});

// Add doctor
export const addDoctor = createAsyncThunk("admin/addDoctor", async (data, { rejectWithValue }) => {
  try {
    const res = await addDoctorApi(data);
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

// Delete Single doctor
export const deleteOneDoctor = createAsyncThunk("admin/deleteOneDoctor", async (doctorId, { rejectWithValue }) => {
  try {
    await deleteDoctorApi(doctorId);
    return doctorId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to delete doctor.");
  }
});

// ====================== Devices ======================
// fetch all device
export const fetchAllDevices = createAsyncThunk("admin/fetchAllDevices", async (_, { rejectWithValue }) => {
  try {
    const res = await getAllDevicesApi();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch devices.");
  }
});
// add device
export const addDevice = createAsyncThunk("admin/addDevice", async (payload, { rejectWithValue }) => {
  try {
    const res = await addDeviceApi(payload);
    return res.data;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to add doctor.");
  }
});
// delete device
export const deleteDevice = createAsyncThunk("admin/deleteDevice", async (deviceId, { rejectWithValue }) => {
  try {
    await deleteDeviceApi(deviceId);
    return deviceId;
  } catch (error) {
    return rejectWithValue(err.response?.data?.detail || "Failed to delete doctor.");
  }
});
// active/deactive device
export const activeDevice = createAsyncThunk(
  "admin/activeDevice",
  async ({ deviceId, isActive }, { rejectWithValue }) => {
    try {
      const data = { is_active: isActive };
      const res = await activeDeviceApi(deviceId, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update device.");
    }
  }
);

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
      // fetch doctors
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
      // add doctor
      .addCase(addDoctor.fulfilled, (state, action) => {
        state.doctors.push(action.payload);
        state.error = null;
        state.isLoading = false;
      })
      .addCase(addDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })
      // edit doctor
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
      // delete doctor
      .addCase(deleteOneDoctor.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.doctors = state.doctors.filter((doc) => doc.doctor_id !== deletedId);
        state.error = null;
      })
      .addCase(deleteOneDoctor.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteOneDoctor.pending, (state, action) => {
        state.isLoading = true;
      })
      // fetch doctor profile
      .addCase(fetchDoctor.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(fetchDoctor.fulfilled, (state, action) => {
        (state.isLoading = false), (state.singleDoctor = action.payload), (state.error = null);
      })

      // ================= Devices =================
      // fetch devices
      .addCase(fetchAllDevices.pending, (state, action) => {
        (state.isLoading = true), (state.error = null);
      })
      .addCase(fetchAllDevices.fulfilled, (state, action) => {
        (state.isLoading = false), (state.devices = action.payload);
      })
      .addCase(fetchAllDevices.rejected, (state, action) => {
        state.error = action.payload;
      })
      // add device
      .addCase(addDevice.fulfilled, (state, action) => {
        state.devices.push(action.payload);
        state.error = null;
        state.isLoading = false;
      })
      .addCase(addDevice.rejected, (state, action) => {
        state.error = action.payload;
      })
      // delete device
      .addCase(deleteDevice.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.devices = state.doctors.filter((dev) => dev.doctor_id !== deletedId);
        state.error = null;
      })
      .addCase(deleteDevice.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteDevice.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(activeDevice.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(activeDevice.fulfilled, (state, action) => {
        const { deviceId, isActive } = action.meta.arg;
        const deviceIndex = state.devices.findIndex((device) => device.id === deviceId);
        if (deviceIndex !== -1) {
          state.devices[deviceIndex].is_active = isActive;
        }
      })
      .addCase(activeDevice.rejected, (state, action) => {
        (state.isLoading = false), (state.error = action.payload);
      })
      // ================= Subscription =================
      // fetch subscrition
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
