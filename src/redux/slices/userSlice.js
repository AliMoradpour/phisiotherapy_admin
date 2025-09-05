import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi } from "../../services/authService";

// Load initial state from localStorage
const initialState = {
  loading: false,
  currentUser: localStorage.getItem("currentUser") || null,
  token: localStorage.getItem("token") || null,
  role: localStorage.getItem("role") || null,
  error: null,
};

// Async thunk for login
export const loginUser = createAsyncThunk(
  "user/loginUser",
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const res = await loginApi(username, password);
      return {
        token: res.data.access_token,
        role: res.data.role,
        username,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Login failed");
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      state.currentUser = null;
      state.token = null;
      state.role = null;
      state.error = null;
      state.loading = false;

      // Clear localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("role");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.role = action.payload.role;
        state.currentUser = action.payload.username;

        // Save data to localStorage
        localStorage.setItem("token", action.payload.token);
        localStorage.setItem("currentUser", action.payload.username);
        localStorage.setItem("role", action.payload.role);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
