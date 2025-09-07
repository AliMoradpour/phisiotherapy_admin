import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi, logoutApi, getProfileApi } from "../../services/authService";

const initialState = {
  isLoading: false,
  username: null,
  role: null,
  error: null,
  isAuthChecked: false,
};

export const login = createAsyncThunk(
  "auth/login",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const res = await loginApi({ username, password });
      return {
        username: username,
        role: res.data.role,
      };
    } catch (err) {
      console.error("Login failed:", err);
      return rejectWithValue(err.response?.data?.detail || "Login failed");
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await logoutApi();
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const checkAuthStatus = createAsyncThunk(
  "auth/checkAuthStatus",
  async (_, { rejectWithValue }) => {
    try {
      const res = await getProfileApi();
      return {
        username: res.username,
        role: res.role,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Not authenticated");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Handle login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.username = action.payload.username;
        state.role = action.payload.role;
        state.isAuthChecked = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.username = null;
        state.role = null;
        state.isAuthChecked = true;
      })
      // Handle logout
      .addCase(logout.fulfilled, (state) => {
        state.username = null;
        state.role = null;
        state.isLoading = false;
        state.error = null;
        state.isAuthChecked = true;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Handle initial auth check
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.username = action.payload.username;
        state.role = action.payload.role;
        state.isAuthChecked = true;
      })
      .addCase(checkAuthStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.username = null;
        state.role = null;
        state.isAuthChecked = true;
      });
  },
});

export default authSlice.reducer;
