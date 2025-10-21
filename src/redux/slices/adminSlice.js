import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as api from "../../services/adminService";

const initialState = {
  doctors: [],
  devices: [],
  subscriptionOffers: [],
  singleDoctor: null,
  subscription: null,

  clinicPatients: [],
  doctorDeviceUsage: null,
  clinicPatientsLoading: false,
  clinicPatientsError: null,
  deviceUsageLoading: false,
  deviceUsageError: null,

  // Question states
  questions: [],
  questionsLoading: false,
  questionsError: null,

  // Specific subscription loading states
  subscriptionLoading: false,
  subscriptionError: null,

  // Payment states
  paymentRedirect: null,
  subscriptionDetails: null,
  paymentLoading: false,
  paymentError: null,

  // Current subscription states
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

// ====================== Patient Thunks ======================
export const fetchClinicPatients = createAsyncThunk(
  "admin/fetchClinicPatients",
  async (doctorName = null, { rejectWithValue }) => {
    try {
      const response = await api.getAllClinicPatientsApi(doctorName);
      return response.data;
    } catch (error) {
      console.error("Thunk error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch clinic patients"
      );
    }
  }
);

// ====================== Doctor Device Usage Thunk ======================
export const fetchDoctorDeviceUsage = createAsyncThunk(
  "admin/fetchDoctorDeviceUsage",
  async (doctorId, { rejectWithValue }) => {
    try {
      const response = await api.getDoctorDeviceUsageApi(doctorId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch device usage"
      );
    }
  }
);

// ====================== Doctor Thunks ======================

export const fetchAllDoctors = createAsyncThunk(
  "admin/fetchAllDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllDoctorsApi();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch doctors"
      );
    }
  }
);

export const fetchDoctor = createAsyncThunk(
  "admin/fetchDoctor",
  async (doctorId, { rejectWithValue }) => {
    try {
      const response = await api.getDoctorAPI(doctorId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch doctor"
      );
    }
  }
);

export const addDoctor = createAsyncThunk(
  "admin/addDoctor",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.addDoctorApi(data);
      toast.success("Doctor added successfully");
      return response.data;
    } catch (error) {
      toast.error("Failed to add doctor");
      return rejectWithValue(
        error.response?.data?.message || "Failed to add doctor"
      );
    }
  }
);

export const updateDoctor = createAsyncThunk(
  "admin/updateDoctor",
  async ({ doctorId, formData }, { rejectWithValue }) => {
    try {
      const response = await api.updateDoctorApi(doctorId, formData);
      toast.success("Doctor updated successfully");
      return response.data;
    } catch (error) {
      toast.error("Failed to update doctor");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update doctor"
      );
    }
  }
);

export const reassignAndDeleteDoctors = createAsyncThunk(
  "admin/reassignAndDeleteDoctors",
  async ({ doctor_ids, reassign_to_id }, { rejectWithValue }) => {
    try {
      const response = await api.reassignAndDeleteDoctorsApi({
        doctor_ids,
        reassign_to_id,
      });
      toast.success("Doctors reassigned and deleted successfully");
      return response.data;
    } catch (error) {
      toast.error("Failed to reassign and delete doctors");
      return rejectWithValue(
        error.response?.data?.message || "Failed to reassign and delete doctors"
      );
    }
  }
);

// ====================== Device Permission Thunks ======================

export const grantDevicePermission = createAsyncThunk(
  "admin/grantDevicePermission",
  async ({ doctorId, deviceId }, { rejectWithValue }) => {
    try {
      const response = await api.grantDevicePermissionApi(doctorId, deviceId);
      toast.success("Device permission granted");
      return response.data;
    } catch (error) {
      toast.error("Failed to grant device permission");
      return rejectWithValue(
        error.response?.data?.message || "Failed to grant permission"
      );
    }
  }
);

export const revokeDevicePermission = createAsyncThunk(
  "admin/revokeDevicePermission",
  async ({ doctorId, deviceId }, { rejectWithValue }) => {
    try {
      const response = await api.revokeDevicePermissionApi(doctorId, deviceId);
      toast.success("Device permission revoked");
      return response.data;
    } catch (error) {
      toast.error("Failed to revoke device permission");
      return rejectWithValue(
        error.response?.data?.message || "Failed to revoke permission"
      );
    }
  }
);

// ====================== Question Thunks ======================
export const fetchQuestions = createAsyncThunk(
  "admin/fetchQuestions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getQuestionsApi();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch questions"
      );
    }
  }
);

export const updateQuestions = createAsyncThunk(
  "admin/updateQuestions",
  async (questions, { rejectWithValue }) => {
    try {
      const response = await api.setQuestionsApi(questions);
      toast.success("Questions updated successfully");
      return response.data;
    } catch (error) {
      toast.error("Failed to update questions");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update questions"
      );
    }
  }
);

// ====================== Device Thunks ======================

export const fetchAllDevices = createAsyncThunk(
  "admin/fetchAllDevices",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllDevicesApi();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch devices"
      );
    }
  }
);

export const addDevice = createAsyncThunk(
  "admin/addDevice",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.addDeviceApi(payload);
      toast.success("Device added successfully");
      return response.data;
    } catch (error) {
      const errorData = error.response?.data;

      // Handle validation errors (array format)
      if (Array.isArray(errorData)) {
        toast.error("Validation error occurred");
        return rejectWithValue(errorData);
      }

      const errorMessage =
        errorData?.message ||
        errorData?.detail ||
        errorData?.error ||
        error.message ||
        "Failed to add device";

      // Check for duplicate errors
      if (
        error.response?.status === 409 ||
        error.response?.status === 400 ||
        error.response?.status === 422
      ) {
        if (typeof errorMessage === "string") {
          if (errorMessage.toLowerCase().includes("name")) {
            toast.error("A device with this name already exists");
            return rejectWithValue("A device with this name already exists");
          } else if (
            errorMessage.toLowerCase().includes("serial") ||
            errorMessage.toLowerCase().includes("sn")
          ) {
            toast.error("A device with this serial number already exists");
            return rejectWithValue(
              "A device with this serial number already exists"
            );
          } else if (errorMessage.toLowerCase().includes("duplicate")) {
            toast.error("This device already exists");
            return rejectWithValue("This device already exists");
          }
        }
      }

      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteDevice = createAsyncThunk(
  "admin/deleteDevice",
  async (serialNumber, { rejectWithValue }) => {
    try {
      const response = await api.deleteDeviceApi(serialNumber);
      toast.warning("Device Deleted!");
      return { data: response.data, serialNumber };
    } catch (error) {
      toast.error("Failed to delete device");
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete device"
      );
    }
  }
);

export const activeDevice = createAsyncThunk(
  "admin/activeDevice",
  async ({ deviceId, isActive }, { rejectWithValue }) => {
    try {
      const response = await api.activeDeviceApi(deviceId, {
        is_active: isActive,
      });
      toast.info(
        `Device ${isActive ? "Activated" : "Deactivated"} successfully`
      );
      return { ...response.data, deviceId, isActive };
    } catch (error) {
      toast.error(`Failed to ${isActive ? "activate" : "deactivate"} device`);
      return rejectWithValue(
        error.response?.data?.message || "Failed to update device status"
      );
    }
  }
);

// ====================== Subscription Thunks ======================

export const fetchSubscription = createAsyncThunk(
  "admin/fetchSubscription",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getSubscriptionsApi();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch subscription"
      );
    }
  }
);

export const fetchSubscriptionOffers = createAsyncThunk(
  "admin/fetchSubscriptionOffers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getSubscriptionsOffersApi();
      return response.data;
    } catch (error) {
      if (error.response?.status === 500) {
        toast.warn(
          "Subscription offers are temporarily unavailable. Please try again later."
        );
        return [];
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch subscription offers"
      );
    }
  }
);

// ====================== Payment Thunks ======================

export const createPayment = createAsyncThunk(
  "admin/createPayment",
  async (paymentData, { rejectWithValue }) => {
    try {
      const { data } = await api.createPaymentApi(paymentData);
      if (!data.redirect_url || !data.params) {
        throw new Error("Invalid payment response format from backend");
      }

      return data;
    } catch (error) {
      const errorResponse = {
        status: error.response?.status,
        message:
          error.response?.status === 409
            ? "You already have an active subscription. Please wait for it to expire before purchasing a new one."
            : error.response?.data?.message ||
              error.response?.data?.detail ||
              error.message ||
              "Payment creation failed. Please try again.",
        detail: error.response?.data?.detail,
        data: error.response?.data,
      };

      console.error("Payment creation error:", errorResponse);

      // Show user-friendly error message
      if (errorResponse.status === 409) {
        toast.error(errorResponse.message, { autoClose: 5000 });
      } else {
        toast.error("Failed to initiate payment. Please try again.");
      }

      return rejectWithValue(errorResponse);
    }
  }
);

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
      // 404 or 500 means no active subscription - this is OK, not an error
      if (error.response?.status === 404) {
        return null;
      }
      if (error.response?.status === 500) {
        return null;
      }
      console.error("Error checking subscription:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to check subscription"
      );
    }
  }
);

export const fetchSubscriptionStatus = createAsyncThunk(
  "admin/fetchSubscriptionStatus",
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    const clinicId = state.auth.clinicId;

    if (!clinicId) {
      const errorMsg = "Clinic ID not found. Please log in again.";
      toast.error(errorMsg);
      return rejectWithValue(errorMsg);
    }

    try {
      const { data } = await api.getSubscriptionStatusApi(clinicId);
      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch subscription status";
      console.error("Subscription status fetch error:", error);
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

// ====================== Slice ======================

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearClinicPatientsError: (state) => {
      state.clinicPatientsError = null;
    },
    clearDeviceUsageError: (state) => {
      state.deviceUsageError = null;
    },
    clearError: (state) => {
      state.error = null;
      state.deleteError = null;
      state.subscriptionError = null;
      state.paymentError = null;
      state.currentSubscriptionError = null;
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
    resetPaymentState: (state) => {
      state.paymentRedirect = null;
      state.paymentLoading = false;
      state.paymentError = null;
    },
    clearSubscriptionDetails: (state) => {
      state.subscriptionDetails = null;
    },
    clearQuestionsError: (state) => {
      state.questionsError = null;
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
      .addCase(fetchClinicPatients.pending, (state) => {
        state.clinicPatientsLoading = true;
        state.clinicPatientsError = null;
      })
      .addCase(fetchClinicPatients.fulfilled, (state, action) => {
        state.clinicPatientsLoading = false;
        state.clinicPatients = action.payload;
      })
      .addCase(fetchClinicPatients.rejected, (state, action) => {
        state.clinicPatientsLoading = false;
        state.clinicPatientsError = action.payload;
      })

      // ====================== Doctor Device Usage Cases ======================
      .addCase(fetchDoctorDeviceUsage.pending, (state) => {
        state.deviceUsageLoading = true;
        state.deviceUsageError = null;
      })
      .addCase(fetchDoctorDeviceUsage.fulfilled, (state, action) => {
        state.deviceUsageLoading = false;
        state.doctorDeviceUsage =
          typeof action.payload === "string"
            ? JSON.parse(action.payload)
            : action.payload;
      })
      .addCase(fetchDoctorDeviceUsage.rejected, (state, action) => {
        state.deviceUsageLoading = false;
        state.deviceUsageError = action.payload;
      })
      // ====================== Doctor Cases ======================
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
        const index = state.doctors.findIndex(
          (doc) => doc.id === action.payload.id
        );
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
          state.doctors = state.doctors.filter(
            (doctor) => !action.meta.arg.doctor_ids.includes(doctor.doctor_id)
          );
        }
      })
      .addCase(reassignAndDeleteDoctors.rejected, (state, action) => {
        state.isReassigning = false;
        state.error = action.payload;
      })

      // ====================== Device Permission Cases ======================
      .addCase(grantDevicePermission.pending, handlePending)
      .addCase(grantDevicePermission.fulfilled, (state, action) => {
        state.isLoading = false;
        const { doctorId, deviceId } = action.meta.arg;
        const doctorIndex = state.doctors.findIndex(
          (d) => d.doctor_id === doctorId
        );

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
        const doctorIndex = state.doctors.findIndex(
          (d) => d.doctor_id === doctorId
        );

        if (doctorIndex !== -1 && state.doctors[doctorIndex].device_ids) {
          state.doctors[doctorIndex].device_ids = state.doctors[
            doctorIndex
          ].device_ids.filter((id) => id !== deviceId);
        }
      })
      .addCase(revokeDevicePermission.rejected, handleRejected)

      // ====================== Question Cases ======================
      .addCase(fetchQuestions.pending, (state) => {
        state.questionsLoading = true;
        state.questionsError = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.questionsLoading = false;
        state.questions = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.questionsLoading = false;
        state.questionsError = action.payload;
      })

      .addCase(updateQuestions.pending, (state) => {
        state.questionsLoading = true;
        state.questionsError = null;
      })
      .addCase(updateQuestions.fulfilled, (state, action) => {
        state.questionsLoading = false;
        state.questions = action.payload;
      })
      .addCase(updateQuestions.rejected, (state, action) => {
        state.questionsLoading = false;
        state.questionsError = action.payload;
      })

      // ====================== Device Cases ======================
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
        state.deleteError = null;
      })
      .addCase(deleteDevice.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.devices = state.devices.filter(
          (device) => device.serial_number !== action.payload.serialNumber
        );
      })
      .addCase(deleteDevice.rejected, (state, action) => {
        state.isDeleting = false;
        state.deleteError = action.payload;
      })

      .addCase(activeDevice.pending, handlePending)
      .addCase(activeDevice.fulfilled, (state, action) => {
        state.isLoading = false;
        const { deviceId, isActive } = action.payload;
        const index = state.devices.findIndex(
          (device) => device.id === deviceId
        );
        if (index !== -1) {
          state.devices[index] = {
            ...state.devices[index],
            is_active: isActive,
          };
        }
      })
      .addCase(activeDevice.rejected, handleRejected)

      // ====================== Subscription Cases ======================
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
      .addCase(fetchSubscriptionOffers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        // Don't show error for subscription offers - handled in thunk
      })

      // ====================== Payment Cases - CRITICAL FOR SIZPAY INTEGRATION ======================

      // Create Payment (POST /pay/create)
      .addCase(createPayment.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
        state.paymentRedirect = null;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.paymentRedirect = action.payload; // { redirect_url, params }
        state.paymentError = null;
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
        state.paymentRedirect = null;
      })

      // Check Current Subscription (before payment)
      .addCase(checkCurrentSubscription.pending, (state) => {
        state.currentSubscriptionLoading = true;
        state.currentSubscriptionError = null;
      })
      .addCase(checkCurrentSubscription.fulfilled, (state, action) => {
        state.currentSubscriptionLoading = false;
        state.currentSubscription = action.payload; // null if no subscription
      })
      .addCase(checkCurrentSubscription.rejected, (state, action) => {
        state.currentSubscriptionLoading = false;
        state.currentSubscriptionError = action.payload;
        state.currentSubscription = null;
      })

      // Fetch Subscription Status (after payment callback)
      .addCase(fetchSubscriptionStatus.pending, (state) => {
        state.paymentLoading = true;
        state.paymentError = null;
      })
      .addCase(fetchSubscriptionStatus.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.subscriptionDetails = action.payload;
        state.currentSubscription = action.payload; // Update current subscription too
      })
      .addCase(fetchSubscriptionStatus.rejected, (state, action) => {
        state.paymentLoading = false;
        state.paymentError = action.payload;
      });
  },
});

// ====================== Exports ======================

export const {
  clearError,
  setDeleteError,
  clearPaymentRedirect,
  clearPaymentError,
  resetPaymentState,
  clearSubscriptionDetails,
  clearQuestionsError,
  clearClinicPatientsError,
  clearDeviceUsageError,
} = adminSlice.actions;

export default adminSlice.reducer;
