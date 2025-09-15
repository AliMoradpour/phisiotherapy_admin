import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/adminService";

const initialState = {
  doctors: [],
  devices: [],
  subscriptionOffers: [],
  singleDoctor: null,
  subscription: null,
  isLoading: false,
  isDeleting: false,
  isReassigning: false,
  error: null,
  deleteError: null,
  isActiveDevice: null,
};

// ====================== Thunks ======================

// Doctors
export const fetchAllDoctors = createAsyncThunk("admin/fetchAllDoctors", async (_, { rejectWithValue }) => {
  try {
    const res = await api.getAllDoctorsApi();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch doctors.");
  }
});

export const fetchDoctor = createAsyncThunk("admin/fetchDoctor", async (doctorId, { rejectWithValue }) => {
  try {
    const { data } = await api.getDoctorAPI(doctorId);
    return data[0];
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || "Failed to fetch doctor.");
  }
});

export const addDoctor = createAsyncThunk("admin/addDoctor", async (data, { rejectWithValue }) => {
  try {
    const res = await api.addDoctorApi(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to add doctor.");
  }
});

export const updateDoctor = createAsyncThunk(
  "admin/updateDoctor",
  async ({ doctorId, formData }, { rejectWithValue }) => {
    try {
      const res = await api.updateDoctorApi(doctorId, formData);
      return res.data;
    } catch (err) {
      // Safely extract the error message from the nested API response
      let errorMessage = "An unknown error occurred.";
      if (err.response?.data?.detail) {
          const detail = err.response.data.detail;
          if (Array.isArray(detail) && detail.length > 0) {
              const firstDetail = detail[0];
              if (firstDetail.msg) {
                  errorMessage = firstDetail.msg;
              } else if (typeof firstDetail === 'string') {
                  errorMessage = firstDetail;
              }
          } else if (typeof detail === 'string') {
              errorMessage = detail;
          }
      } else if (err.message) {
          errorMessage = err.message;
      }
      return rejectWithValue(errorMessage);
    }
  }
);

export const reassignAndDeleteDoctors = createAsyncThunk(
  "admin/reassignAndDeleteDoctors",
  async ({ doctor_ids, reassign_to_id }, { rejectWithValue }) => {
    try {
      const res = await api.reassignAndDeleteDoctorsApi({ doctor_ids, reassign_to_id });
      return { deletedIds: doctor_ids, data: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || err.message || "Failed to delete doctors.");
    }
  }
);

export const deleteOneDoctor = createAsyncThunk("admin/deleteOneDoctor", async () => {
  throw new Error("Direct deletion is no longer allowed. Please use reassignment flow.");
});

// Devices
export const fetchAllDevices = createAsyncThunk("admin/fetchAllDevices", async (_, { rejectWithValue }) => {
  try {
    const res = await api.getAllDevicesApi();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch devices.");
  }
});

export const addDevice = createAsyncThunk("admin/addDevice", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.addDeviceApi(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to add device.");
  }
});

export const deleteDevice = createAsyncThunk("admin/deleteDevice", async (deviceId, { rejectWithValue }) => {
  try {
    await api.deleteDeviceApi(deviceId);
    return deviceId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to delete device.");
  }
});

export const activeDevice = createAsyncThunk(
  "admin/activeDevice",
  async ({ deviceId, isActive }, { rejectWithValue }) => {
    try {
      const res = await api.activeDeviceApi(deviceId, { is_active: isActive });
      return { ...res.data, deviceId, isActive };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update device.");
    }
  }
);

// Subscription
export const fetchSubscription = createAsyncThunk("admin/fetchSubscription", async (_, { rejectWithValue }) => {
  try {
    const res = await api.getSubscriptionsApi();
    return res.data.length > 0 ? res.data[0] : null;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to fetch subscription.");
  }
});
export const fetchSubscriptionOffers = createAsyncThunk(
  "admin/fetchSubscriptionOffers",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.getSubscriptionsOffersApi();
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || "Failed to fetch subscription.");
    }
  }
);

// ====================== Slice ======================

const adminSlice = createSlice({
  name: "adminDoctor",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.deleteError = null;
    },
    setDeleteError: (state, action) => {
      state.deleteError = action.payload;
    },
  },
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
      // Doctors
      .addCase(fetchAllDoctors.pending, handlePending)
      .addCase(fetchAllDoctors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors = action.payload;
      })
      .addCase(fetchAllDoctors.rejected, handleRejected)

      .addCase(fetchDoctor.pending, handlePending)
      .addCase(fetchDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.singleDoctor = action.payload;
      })
      .addCase(fetchDoctor.rejected, handleRejected)

      .addCase(addDoctor.pending, handlePending)
      .addCase(addDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.doctors.push(action.payload);
      })
      .addCase(addDoctor.rejected, handleRejected)

      .addCase(updateDoctor.pending, handlePending)
      .addCase(updateDoctor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.singleDoctor = action.payload
      })
      .addCase(updateDoctor.rejected, handleRejected)

      .addCase(reassignAndDeleteDoctors.pending, (state) => {
        state.isDeleting = true;
        state.isReassigning = true;
        state.deleteError = null;
      })
      .addCase(reassignAndDeleteDoctors.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.isReassigning = false;
        state.doctors = state.doctors.filter((doc) => !action.payload.deletedIds.includes(doc.doctor_id));
      })
      .addCase(reassignAndDeleteDoctors.rejected, (state, action) => {
        state.isDeleting = false;
        state.isReassigning = false;
        state.deleteError = action.payload;
      })
      .addCase(deleteOneDoctor.rejected, (state, action) => {
        state.deleteError = action.payload;
      })

      // Devices
      .addCase(fetchAllDevices.pending, handlePending)
      .addCase(fetchAllDevices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.devices = action.payload;
      })
      .addCase(fetchAllDevices.rejected, handleRejected)

      .addCase(addDevice.pending, handlePending)
      .addCase(addDevice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.devices.push(action.payload);
      })
      .addCase(addDevice.rejected, handleRejected)

      .addCase(deleteDevice.pending, handlePending)
      .addCase(deleteDevice.fulfilled, (state, action) => {
        state.isLoading = false;
        state.devices = state.devices.filter((d) => d.id !== action.payload);
      })
      .addCase(deleteDevice.rejected, handleRejected)

      .addCase(activeDevice.pending, handlePending)
      .addCase(activeDevice.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.devices.findIndex((d) => d.id === action.payload.deviceId);
        if (index !== -1) state.devices[index].is_active = action.payload.isActive;
      })
      .addCase(activeDevice.rejected, handleRejected)

      // Subscription
      .addCase(fetchSubscription.pending, handlePending)
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscription = action.payload;
      })
      .addCase(fetchSubscription.rejected, handleRejected)
      .addCase(fetchSubscriptionOffers.pending, handlePending)
      .addCase(fetchSubscriptionOffers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscriptionOffers = action.payload;
      })
      .addCase(fetchSubscriptionOffers.rejected, handleRejected);
  },
});

export const { clearError, setDeleteError } = adminSlice.actions;
export default adminSlice.reducer;