import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FlashCardDetailState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: FlashCardDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FlashCardDetailSlice = createSlice({
    name: "FlashCardDetail",
    initialState,
    reducers: {
        getFlashCardDetailRequest(state) {
            state.loading = true;
        },
        getFlashCardDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFlashCardDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFlashCardDetailRequest,
    getFlashCardDetailRequestSuccess,
    getFlashCardDetailRequestError,
} = FlashCardDetailSlice.actions;

export default FlashCardDetailSlice.reducer;
