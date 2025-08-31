import { createSlice } from "@reduxjs/toolkit";

const users = [
  { username: "adminuser", password: "123456", role: "admin", name: "Ali" },
  { username: "doctoruser", password: "123456", role: "doctor", name: "Ali" },
];

const userSlice = createSlice({
  name: "user",
  initialState: {
    currentUser: null,
    error: null,
  },
  reducers: {
    login: (state, action) => {
      const { username, password } = action.payload;
      const foundUser = users.find(
        (u) => u.username === username && u.password === password
      );

      if (foundUser) {
        state.currentUser = foundUser;
        state.error = null;
      } else {
        state.error = "Invalid username or password!";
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
