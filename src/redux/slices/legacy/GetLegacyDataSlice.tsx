import { ApiError, ApiResponse, AudioRecapData, GenerateAudioRecapResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface LegacyDataState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: LegacyDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const LegacyDataSlice = createSlice({
    name: "LegacyData",
    initialState,
    reducers: {
        getLegacyDataRequest(state) {
            state.loading = true;
        },
        getLegacyDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getLegacyDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getLegacyDataRequest,
    getLegacyDataRequestSuccess,
    getLegacyDataRequestError,
} = LegacyDataSlice.actions;

export default LegacyDataSlice.reducer;
