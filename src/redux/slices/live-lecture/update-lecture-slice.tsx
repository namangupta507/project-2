// src/redux/slices/live-lecture/update-lecture-slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiError } from "@/src/app/interfaces/Interfaces";

interface UpdateLectureState {
  loading: boolean;
  response?: {
    detail: string;
    code: string;
    data: any;
  };
  error?: ApiError;
}

const initialState: UpdateLectureState = {
  loading: false,
  response: undefined,
  error: undefined,
};

export const UpdateLectureSlice = createSlice({
  name: "updateLecture",
  initialState,
  reducers: {
    updateLectureRequest: (state) => {
      state.loading = true;
    },
    updateLectureSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.response = action.payload;
      state.error = undefined;
    },
    updateLectureError: (state, action: PayloadAction<ApiError>) => {
      state.loading = false;
      state.error = action.payload;
      state.response = undefined;
    },
    updateLectureReset: (state) => {
      state.loading = false;
      state.error = undefined;
      state.response = undefined;
    },
  },
});

export const {
  updateLectureRequest,
  updateLectureSuccess,
  updateLectureError,
  updateLectureReset,
} = UpdateLectureSlice.actions;

export default UpdateLectureSlice.reducer;