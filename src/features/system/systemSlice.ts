import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface SystemState {
  online: boolean;
}

const initialState: SystemState = {
  online: true,
};

const systemSlice = createSlice({
  name: "system",
  initialState,
  reducers: {
    setOnline: (state, action: PayloadAction<boolean>) => {
      state.online = action.payload;
    },
  },
});

export const { setOnline } = systemSlice.actions;

export default systemSlice.reducer;