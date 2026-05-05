import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface QRImagesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: QRImagesState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const QRImagesSlice = createSlice({
    name: "QRImages",
    initialState,
    reducers: {
        getQRImagesRequest(state) {
            state.loading = true;
        },
        getQRImagesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getQRImagesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getQRImagesRequest,
    getQRImagesRequestSuccess,
    getQRImagesRequestError,
} = QRImagesSlice.actions;

export default QRImagesSlice.reducer;
