import { ApiError, ApiResponse, FlashCardsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface EssayGradingDataByIdState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: EssayGradingDataByIdState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const EssayGradingDataByIdSlice = createSlice({
    name: "EssayGradingDataById",
    initialState,
    reducers: {
        getEssayGradingDataByIdRequest(state) {
            state.loading = true;
        },
        getEssayGradingDataByIdRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getEssayGradingDataByIdRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getEssayGradingDataByIdRequest,
    getEssayGradingDataByIdRequestSuccess,
    getEssayGradingDataByIdRequestError,
} = EssayGradingDataByIdSlice.actions;

export default EssayGradingDataByIdSlice.reducer;
