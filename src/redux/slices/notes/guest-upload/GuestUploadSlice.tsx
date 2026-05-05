// src/redux/slices/notes/guest-upload/GuestUploadSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface GuestUploadState {
  loading: boolean;
  response?: {
    detail: string;
    code: string;
    data?: any;
  };
  error?: ApiError;
}

const initialState: GuestUploadState = {
  loading: false,
  response: undefined,
  error: undefined,
};

export const GuestUploadSlice = createSlice({
  name: "guestUpload",
  initialState,
  reducers: {
    guestUploadRequest: (state) => {
      state.loading = true;
    },
    guestUploadSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.response = action.payload;
      state.error = undefined;
    },
    guestUploadError: (state, action: PayloadAction<ApiError>) => {
      state.loading = false;
      state.error = action.payload;
      state.response = undefined;
    },
    guestUploadReset: (state) => {
      state.loading = false;
      state.error = undefined;
      state.response = undefined;
    },
  },
});

export const {
  guestUploadRequest,
  guestUploadSuccess,
  guestUploadError,
  guestUploadReset,
} = GuestUploadSlice.actions;

export default GuestUploadSlice.reducer;