import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import adminDoctorSlice from "./slices/adminDoctorSlice";

const store = configureStore({
  reducer: {
    user: userReducer,
    // doctor: adminDoctorSlice,
  },
});

export default store;
