import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UploadYoutubeVideoState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UploadYoutubeVideoState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UploadYoutubeVideoSlice = createSlice({
    name: "uploadYoutubeVideo",
    initialState,
    reducers: {
        uploadYoutubeVideoRequest(state) {
            state.loading = true;
        },
        uploadYoutubeVideoRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        uploadYoutubeVideoRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        uploadYoutubeVideoStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    uploadYoutubeVideoRequest,
    uploadYoutubeVideoRequestSuccess,
    uploadYoutubeVideoRequestError,
    uploadYoutubeVideoStateReset,
} = UploadYoutubeVideoSlice.actions;

export default UploadYoutubeVideoSlice.reducer;
