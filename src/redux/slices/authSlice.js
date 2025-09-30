import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi, logoutApi, getProfileApi, refreshTokenApi } from "../../services/authService";

const initialState = {
  isLoading: false,
  username: null,
  role: null,
  accessToken: null,
  clinicId: null,
  error: null,
  isAuthChecked: false,
  profileCheckInProgress: false, // Add this to prevent multiple simultaneous calls
};

export const login = createAsyncThunk("auth/login", async ({ username, password }, { rejectWithValue }) => {
  try {
    const res = await loginApi({ username, password });
    return {
      username: username,
      role: res.data.role,
      accessToken: res.data.access_token,
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Login failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutApi();
  } catch (err) {
    return rejectWithValue(err.response?.data);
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
      accessToken: res.data.access_token,
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Refresh failed");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuthCheck: (state) => {
      state.isAuthChecked = false;
      state.profileCheckInProgress = false;
    },
  },
  extraReducers: (builder) => {
    builder
      //  Login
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
      //  Logout
      .addCase(logout.fulfilled, (state) => {
        state.username = null;
        state.role = null;
        state.accessToken = null;
        state.clinicId = null;
        state.isLoading = false;
        state.error = null;
        state.isAuthChecked = false;
        state.profileCheckInProgress = false;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      //  Check Auth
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
      //  Refresh Token
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
      })
      .addCase(refreshToken.rejected, (state) => {
        state.username = null;
        state.role = null;
        state.accessToken = null;
        state.clinicId = null;
        state.isAuthChecked = false;
        state.profileCheckInProgress = false;
      });
  },
});

export const { resetAuthCheck } = authSlice.actions;
export default authSlice.reducer;
