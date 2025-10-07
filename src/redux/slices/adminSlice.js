import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as api from "../../services/adminService";

const initialState = {
  doctors: [],
  devices: [],
  subscriptionOffers: [],
  singleDoctor: null,
  subscription: null,

  // Specific subscription loading states
  subscriptionLoading: false,
  subscriptionError: null,

  paymentRedirect: null,
  subscriptionDetails: null,
  paymentLoading: false,
  paymentError: null,
  currentSubscription: null,
  currentSubscriptionLoading: false,
  currentSubscriptionError: null,

  isLoading: false,
  isDeleting: false,
  isReassigning: false,
  error: null,
  deleteError: null,
  isActiveDevice: null,
};

// ====================== Doctor Thunks ======================

export const fetchAllDoctors = createAsyncThunk("admin/fetchAllDoctors", async (_, { rejectWithValue }) => {
  try {
    const response = await api.getAllDoctorsApi();
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch doctors");
  }
});

export const fetchDoctor = createAsyncThunk("admin/fetchDoctor", async (doctorId, { rejectWithValue }) => {
  try {
    const response = await api.getDoctorAPI(doctorId);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch doctor");
  }
});

export const addDoctor = createAsyncThunk("admin/addDoctor", async (data, { rejectWithValue }) => {
  try {
    const response = await api.addDoctorApi(data);
    return response.data;
  } catch (error) {
    toast.error("Failed to add doctor");
    return rejectWithValue(error.response?.data?.message || "Failed to add doctor");
  }
});

export const updateDoctor = createAsyncThunk(
  "admin/updateDoctor",
  async ({ doctorId, formData }, { rejectWithValue }) => {
    try {
      const response = await api.updateDoctorApi(doctorId, formData);
      return response.data;
    } catch (error) {
      toast.error("Failed to update doctor");
      return rejectWithValue(error.response?.data?.message || "Failed to update doctor");
    }
  }
);

export const reassignAndDeleteDoctors = createAsyncThunk(
  "admin/reassignAndDeleteDoctors",
  async ({ doctor_ids, reassign_to_id }, { rejectWithValue }) => {
    try {
      const response = await api.reassignAndDeleteDoctorsApi({ doctor_ids, reassign_to_id });
      return response.data;
    } catch (error) {
      toast.error("Failed to reassign and delete doctors");
      return rejectWithValue(error.response?.data?.message || "Failed to reassign and delete doctors");
    }
  }
);

// Device Permission Thunks
export const grantDevicePermission = createAsyncThunk(
  "admin/grantDevicePermission",
  async ({ doctorId, deviceId }, { rejectWithValue }) => {
    try {
      const response = await api.grantDevicePermissionApi(doctorId, deviceId);
      return response.data;
    } catch (error) {
      toast.error("Failed to grant device permission");
      return rejectWithValue(error.response?.data?.message || "Failed to grant permission");
    }
  }
);

export const revokeDevicePermission = createAsyncThunk(
  "admin/revokeDevicePermission",
  async ({ doctorId, deviceId }, { rejectWithValue }) => {
    try {
      const response = await api.revokeDevicePermissionApi(doctorId, deviceId);
      return response.data;
    } catch (error) {
      toast.error("Failed to revoke device permission");
      return rejectWithValue(error.response?.data?.message || "Failed to revoke permission");
    }
  }
);

// ====================== Device Thunks ======================

export const fetchAllDevices = createAsyncThunk("admin/fetchAllDevices", async (_, { rejectWithValue }) => {
  try {
    const response = await api.getAllDevicesApi();
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch devices");
  }
});

export const addDevice = createAsyncThunk("admin/addDevice", async (payload, { rejectWithValue }) => {
  try {
    console.log("Sending to API:", payload);
    const response = await api.addDeviceApi(payload);
    console.log("API Response:", response);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    console.error("Error response:", error.response);
    console.error("Error data:", error.response?.data);

    // Handle specific error responses from backend
    const errorData = error.response?.data;

    // Handle validation errors (array format)
    if (Array.isArray(errorData)) {
      return rejectWithValue(errorData);
    }

    const errorMessage =
      errorData?.message || errorData?.detail || errorData?.error || error.message || "Failed to add device";

    // Check for duplicate errors
    if (error.response?.status === 409 || error.response?.status === 400 || error.response?.status === 422) {
      if (typeof errorMessage === "string") {
        if (errorMessage.toLowerCase().includes("name")) {
          return rejectWithValue("A device with this name already exists");
        } else if (errorMessage.toLowerCase().includes("serial") || errorMessage.toLowerCase().includes("sn")) {
          return rejectWithValue("A device with this serial number already exists");
        } else if (errorMessage.toLowerCase().includes("duplicate")) {
          return rejectWithValue("This device already exists");
        }
      }
    }

    return rejectWithValue(errorMessage);
  }
});

export const deleteDevice = createAsyncThunk("admin/deleteDevice", async (serialNumber, { rejectWithValue }) => {
  try {
    const response = await api.deleteDeviceApi(serialNumber);
    return { data: response.data, serialNumber };
  } catch (error) {
    toast.error("Failed to delete device");
    return rejectWithValue(error.response?.data?.message || "Failed to delete device");
  }
});

export const activeDevice = createAsyncThunk(
  "admin/activeDevice",
  async ({ deviceId, isActive }, { rejectWithValue }) => {
    try {
      const response = await api.activeDeviceApi(deviceId, { is_active: isActive });
      return { ...response.data, deviceId, isActive };
    } catch (error) {
      toast.error(`Failed to ${isActive ? "activate" : "deactivate"} device`);
      return rejectWithValue(error.response?.data?.message || "Failed to update device status");
    }
  }
);

// ====================== Subscription Thunks ======================

export const fetchSubscription = createAsyncThunk("admin/fetchSubscription", async (_, { rejectWithValue }) => {
  try {
    const response = await api.getSubscriptionsApi();
    return response.data;
  } catch (error) {
    console.error("Fetch subscription error:", error);
    return rejectWithValue(error.response?.data?.message || "Failed to fetch subscription");
  }
});

export const fetchSubscriptionOffers = createAsyncThunk(
  "admin/fetchSubscriptionOffers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getSubscriptionsOffersApi();
      return response.data;
    } catch (error) {
      if (error.response?.status === 500) {
        console.warn("Subscription offers endpoint is currently unavailable");
        toast.warn("Subscription offers are temporarily unavailable. Please try again later.");
        return []; // Return empty array instead of rejecting
      }
      return rejectWithValue(error.response?.data?.message || "Failed to fetch subscription offers");
    }
  }
);

// ====================== Payment Thunks ======================

export const createPayment = createAsyncThunk("admin/createPayment", async (paymentData, { rejectWithValue }) => {
  try {
    const { data } = await api.createPaymentApi(paymentData);
    return data;
  } catch (error) {
    const errorResponse = {
      status: error.response?.status,
      message:
        error.response?.status === 409
          ? "You already have an active subscription. Please wait for it to expire before purchasing a new one."
          : error.response?.data?.message || error.response?.data?.detail || error.message || "Payment creation failed",
      detail: error.response?.data?.detail,
      data: error.response?.data,
    };

    console.error("Payment creation error:", errorResponse);
    return rejectWithValue(errorResponse);
  }
});

export const checkCurrentSubscription = createAsyncThunk(
  "admin/checkCurrentSubscription",
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    const clinicId = state.auth.clinicId;

    if (!clinicId) {
      return rejectWithValue("Clinic ID not found");
    }

    try {
      const { data } = await api.getSubscriptionStatusApi(clinicId);
      return data;
    } catch (error) {
      if (error.response?.status === 404 || error.response?.status === 500) {
        return null; // No active subscription
      }
      return rejectWithValue(error.response?.data?.message || "Failed to check subscription");
    }
  }
);

export const fetchSubscriptionStatus = createAsyncThunk(
  "admin/fetchSubscriptionStatus",
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    const clinicId = state.auth.clinicId;

    if (!clinicId) {
      return rejectWithValue("Clinic ID not found");
    }

    try {
      const { data } = await api.getSubscriptionStatusApi(clinicId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch subscription status");
    }
  }
);

// ====================== Slice ======================

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.deleteError = null;
      state.subscriptionError = null;
      state.paymentError = null;
    },
    setDeleteError: (state, action) => {
      state.deleteError = action.payload;
    },
    reducers: {
      clearError: (state) => {
        state.error = null;
        state.deleteError = null;
        state.subscriptionError = null;
        state.paymentError = null;
      },
      setDeleteError: (state, action) => {
        state.deleteError = action.payload;
      },
      clearPaymentRedirect: (state) => {
        state.paymentRedirect = null;
      },
      clearPaymentError: (state) => {
        state.paymentError = null;
      },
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
      // Doctor cases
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
        const index = state.doctors.findIndex((doc) => doc.id === action.payload.id);
        if (index !== -1) {
          state.doctors[index] = action.payload;
        }
        state.singleDoctor = action.payload;
      })
      .addCase(updateDoctor.rejected, handleRejected)

      .addCase(reassignAndDeleteDoctors.pending, (state) => {
        state.isReassigning = true;
        state.error = null;
      })
      .addCase(reassignAndDeleteDoctors.fulfilled, (state, action) => {
        state.isReassigning = false;
        if (action.meta.arg.doctor_ids) {
          state.doctors = state.doctors.filter((doctor) => !action.meta.arg.doctor_ids.includes(doctor.doctor_id));
        }
      })
      .addCase(reassignAndDeleteDoctors.rejected, (state, action) => {
        state.isReassigning = false;
        state.error = action.payload;
      })

      // Device permission cases
      .addCase(grantDevicePermission.pending, handlePending)
      .addCase(grantDevicePermission.fulfilled, (state, action) => {
        state.isLoading = false;
        const { doctorId, deviceId } = action.meta.arg;
        const doctorIndex = state.doctors.findIndex((d) => d.doctor_id === doctorId);

        if (doctorIndex !== -1) {
          if (!state.doctors[doctorIndex].device_ids) {
            state.doctors[doctorIndex].device_ids = [];
          }
          if (!state.doctors[doctorIndex].device_ids.includes(deviceId)) {
            state.doctors[doctorIndex].device_ids.push(deviceId);
          }
        }
      })
      .addCase(grantDevicePermission.rejected, handleRejected)

      .addCase(revokeDevicePermission.pending, handlePending)
      .addCase(revokeDevicePermission.fulfilled, (state, action) => {
        state.isLoading = false;
        const { doctorId, deviceId } = action.meta.arg;
        const doctorIndex = state.doctors.findIndex((d) => d.doctor_id === doctorId);

        if (doctorIndex !== -1 && state.doctors[doctorIndex].device_ids) {
          state.doctors[doctorIndex].device_ids = state.doctors[doctorIndex].device_ids.filter((id) => id !== deviceId);
        }
      })
      .addCase(revokeDevicePermission.rejected, handleRejected)

      // Device cases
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

      .addCase(deleteDevice.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteDevice.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.devices = state.devices.filter((device) => device.serial_number !== action.payload.serialNumber);
      })
      .addCase(deleteDevice.rejected, handleRejected)

      .addCase(activeDevice.pending, handlePending)
      .addCase(activeDevice.fulfilled, (state, action) => {
        state.isLoading = false;
        const { deviceId, isActive } = action.payload;
        const index = state.devices.findIndex((device) => device.id === deviceId);
        if (index !== -1) {
          state.devices[index] = {
            ...state.devices[index],
            is_active: isActive,
          };
        }
      })
      .addCase(activeDevice.rejected, handleRejected)

      // Subscription cases
      .addCase(fetchSubscription.pending, (state) => {
        state.subscriptionLoading = true;
        state.subscriptionError = null;
      })
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.subscriptionLoading = false;
        state.subscription = action.payload;
      })
      .addCase(fetchSubscription.rejected, (state, action) => {
        state.subscriptionLoading = false;
        state.subscriptionError = action.payload;
      })

      .addCase(fetchSubscriptionOffers.pending, handlePending)
      .addCase(fetchSubscriptionOffers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscriptionOffers = action.payload;
      })
      .addCase(fetchSubscriptionOffers.rejected, handleRejected)

      // Payment cases
      .addCase(createPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.currentSubscription = action.payload;
        state.subscription = action.payload;
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      })

      .addCase(fetchSubscriptionStatus.pending, handlePending)
      .addCase(fetchSubscriptionStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subscriptionDetails = action.payload;
      })
      .addCase(fetchSubscriptionStatus.rejected, handleRejected)
      .addCase(checkCurrentSubscription.pending, (state) => {
        state.currentSubscriptionLoading = true;
        state.currentSubscriptionError = null;
      })
      .addCase(checkCurrentSubscription.fulfilled, (state, action) => {
        state.currentSubscriptionLoading = false;
        state.currentSubscription = action.payload;
      })
      .addCase(checkCurrentSubscription.rejected, (state, action) => {
        state.currentSubscriptionLoading = false;
        state.currentSubscriptionError = action.payload;
        state.currentSubscription = null;
      });
  },
});

export const { clearError, setDeleteError, clearPaymentError, clearPaymentRedirect } = adminSlice.actions;

export default adminSlice.reducer;
