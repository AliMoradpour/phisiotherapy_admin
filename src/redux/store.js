import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import adminReducer from "./slices/adminSlice";
import doctorReducer from "./slices/doctorSlice";
import casesReducer from "./slices/casesSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    admin: adminReducer,
    doctor: doctorReducer,
    cases: casesReducer,
  },
});

export default store;
