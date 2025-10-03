import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi, logoutApi, getProfileApi, refreshTokenApi, registerClinicApi } from "../../services/authService";

// Initial State
const initialState = {
  // Auth state
  isLoading: false,
  username: null,
  role: null,
  accessToken: null,
  clinicId: null,
  error: null,
  isAuthChecked: false,
  profileCheckInProgress: false,

  // Registration state
  registration: {
    isLoading: false,
    error: null,
    success: false,
  },
};

// Async Thunks
export const login = createAsyncThunk("auth/login", async ({ username, password }, { rejectWithValue }) => {
  try {
    const res = await loginApi({ username, password });
    console.log("Login response:", res); // Debug log

    return {
      username,
      role: res.role,
      accessToken: res.access_token,
    };
  } catch (err) {
    console.error("Login error:", err); // Debug log
    return rejectWithValue(err.response?.data?.detail || "Login failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutApi();
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Logout failed");
  }
});

export const checkAuthStatus = createAsyncThunk("auth/checkAuthStatus", async (_, { rejectWithValue }) => {
  try {
    const res = await getProfileApi();
    return {
      username: res.username,
      role: res.role,
      clinicId: res.clinic_id,
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Not authenticated");
  }
});

export const refreshToken = createAsyncThunk("auth/refreshToken", async (_, { rejectWithValue }) => {
  try {
    const res = await refreshTokenApi();
    return {
      accessToken: res.access_token,
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Refresh failed");
  }
});

export const registerClinic = createAsyncThunk("auth/registerClinic", async (clinicData, { rejectWithValue }) => {
  try {
    console.log("Sending registration data:", clinicData); // Debug log
    const res = await registerClinicApi(clinicData);
    console.log("Registration response:", res); // Debug log
    return res;
  } catch (err) {
    console.error("Registration error:", err); // Debug log
    const errorMessage = err.response?.data?.detail || err.response?.data?.message || "Registration failed";
    return rejectWithValue(errorMessage);
  }
});

// Slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuthCheck: (state) => {
      state.isAuthChecked = false;
      state.profileCheckInProgress = false;
    },
    resetRegistration: (state) => {
      state.registration = {
        isLoading: false,
        error: null,
        success: false,
      };
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.username = action.payload.username;
        state.role = action.payload.role;
        state.accessToken = action.payload.accessToken;
        state.isAuthChecked = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.username = null;
        state.role = null;
        state.accessToken = null;
        state.clinicId = null;
        state.isAuthChecked = true;
      })

      // Logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        return {
          ...initialState,
          isAuthChecked: false,
        };
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Check Auth Status
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
        state.profileCheckInProgress = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.username = action.payload.username;
        state.role = action.payload.role;
        state.clinicId = action.payload.clinicId;
        state.isAuthChecked = true;
        state.profileCheckInProgress = false;
        state.error = null;
      })
      .addCase(checkAuthStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.username = null;
        state.role = null;
        state.accessToken = null;
        state.clinicId = null;
        state.isAuthChecked = true;
        state.profileCheckInProgress = false;
      })

      // Refresh Token
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.error = null;
      })
      .addCase(refreshToken.rejected, (state) => {
        state.username = null;
        state.role = null;
        state.accessToken = null;
        state.clinicId = null;
        state.isAuthChecked = false;
        state.profileCheckInProgress = false;
      })

      // Register Clinic
      .addCase(registerClinic.pending, (state) => {
        state.registration.isLoading = true;
        state.registration.error = null;
        state.registration.success = false;
      })
      .addCase(registerClinic.fulfilled, (state) => {
        state.registration.isLoading = false;
        state.registration.success = true;
        state.registration.error = null;
      })
      .addCase(registerClinic.rejected, (state, action) => {
        state.registration.isLoading = false;
        state.registration.error = action.payload;
        state.registration.success = false;
      });
  },
});

export const { resetAuthCheck, resetRegistration, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
