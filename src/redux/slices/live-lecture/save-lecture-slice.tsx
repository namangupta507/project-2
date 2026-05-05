// src/redux/slices/live-lecture/save-lecture-slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface SaveLectureState {
  loading: boolean;
  response?: {
    detail: string;
    code: string;
    data: {
      id: string;
      title: string;
    };
  };
  error?: ApiError;
}

const initialState: SaveLectureState = {
  loading: false,
  response: undefined,
  error: undefined,
};

export const SaveLectureSlice = createSlice({
  name: "saveLecture",
  initialState,
  reducers: {
    saveLectureRequest: (state) => {
      state.loading = true;
    },
    saveLectureSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.response = action.payload;
      state.error = undefined;
    },
    saveLectureError: (state, action: PayloadAction<ApiError>) => {
      state.loading = false;
      state.error = action.payload;
      state.response = undefined;
    },
    saveLectureReset: (state) => {
      state.loading = false;
      state.error = undefined;
      state.response = undefined;
    },
  },
});

export const {
  saveLectureRequest,
  saveLectureSuccess,
  saveLectureError,
  saveLectureReset,
} = SaveLectureSlice.actions;

export default SaveLectureSlice.reducer;