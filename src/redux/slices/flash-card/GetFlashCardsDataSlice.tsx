import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FlashCardsDataState {
    loading: boolean;
    response?: FlashCardsDataResponse;
    error?: ApiError;
}

// Initial state
const initialState: FlashCardsDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FlashCardsDataSlice = createSlice({
    name: "FlashCardsData",
    initialState,
    reducers: {
        getFlashCardsDataRequest(state) {
            state.loading = true;
        },
        getFlashCardsDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFlashCardsDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFlashCardsDataRequest,
    getFlashCardsDataRequestSuccess,
    getFlashCardsDataRequestError,
} = FlashCardsDataSlice.actions;

export default FlashCardsDataSlice.reducer;
