import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface PauseSubscriptionState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: PauseSubscriptionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const PauseSubscriptionSlice = createSlice({
    name: "PauseSubscriptionRequest",
    initialState,
    reducers: {
        PauseSubscriptionRequest(state) {
            state.loading = true;
        },
        PauseSubscriptionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        PauseSubscriptionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        PauseSubscriptionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    PauseSubscriptionRequest,
    PauseSubscriptionRequestSuccess,
    PauseSubscriptionRequestError,
    PauseSubscriptionStateReset,
} = PauseSubscriptionSlice.actions;

export default PauseSubscriptionSlice.reducer;