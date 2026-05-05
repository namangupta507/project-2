import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CancelSubscriptionState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CancelSubscriptionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CancelSubscriptionSlice = createSlice({
    name: "CancelSubscriptionRequest",
    initialState,
    reducers: {
        CancelSubscriptionRequest(state) {
            state.loading = true;
        },
        CancelSubscriptionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        CancelSubscriptionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        CancelSubscriptionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    CancelSubscriptionRequest,
    CancelSubscriptionRequestSuccess,
    CancelSubscriptionRequestError,
    CancelSubscriptionStateReset,
} = CancelSubscriptionSlice.actions;

export default CancelSubscriptionSlice.reducer;