import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface EssayGradingDataState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: EssayGradingDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const EssayGradingDataSlice = createSlice({
    name: "EssayGradingData",
    initialState,
    reducers: {
        getEssayGradingDataRequest(state) {
            state.loading = true;
        },
        getEssayGradingDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getEssayGradingDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getEssayGradingDataRequest,
    getEssayGradingDataRequestSuccess,
    getEssayGradingDataRequestError,
} = EssayGradingDataSlice.actions;

export default EssayGradingDataSlice.reducer;
