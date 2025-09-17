import { createSlice } from "@reduxjs/toolkit";




const initialState = {
    patients: [],
    isLoading: false,
    error: null
}



const doctorSlice = createSlice({
  name: "doctor",
  initialState,
  extraReducers: (builder) => {},
});

export default doctorSlice.reducer;
