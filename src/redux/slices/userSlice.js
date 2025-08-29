import { createSlice } from "@reduxjs/toolkit";

const users = [
  { email: "admin@test.com", password: "123456", role: "admin" },
  { email: "doctor@test.com", password: "123456", role: "doctor" },
];

const userSlice = createSlice({
  name: "user",
  initialState: {
    currentUser: null,
    error: null,
  },
  reducers: {
    login: (state, action) => {
      const { email, password } = action.payload;
      const foundUser = users.find(
        (u) => u.email === email && u.password === password
      );

      if (foundUser) {
        state.currentUser = foundUser;
        state.error = null;
      } else {
        state.error = "Invalid email or password!";
        state.currentUser = null;
      }
    },
    logout: (state) => {
      state.currentUser = null;
      state.error = null;
    },
  },
});

export const { login, logout } = userSlice.actions;
export default userSlice.reducer;
