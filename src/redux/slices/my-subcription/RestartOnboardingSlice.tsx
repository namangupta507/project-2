import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface RestartOnboardingState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: RestartOnboardingState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const RestartOnboardingSlice = createSlice({
    name: "RestartOnboardingRequest",
    initialState,
    reducers: {
        RestartOnboardingRequest(state) {
            state.loading = true;
        },
        RestartOnboardingRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        RestartOnboardingRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        RestartOnboardingStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    RestartOnboardingRequest,
    RestartOnboardingRequestSuccess,
    RestartOnboardingRequestError,
    RestartOnboardingStateReset,
} = RestartOnboardingSlice.actions;

export default RestartOnboardingSlice.reducer;