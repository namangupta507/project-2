import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UpgradeSubscriptionState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UpgradeSubscriptionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UpgradeSubscriptionSlice = createSlice({
    name: "upgradeSubscriptionRequest",
    initialState,
    reducers: {
        upgradeSubscriptionRequest(state) {
            state.loading = true;
        },
        upgradeSubscriptionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        upgradeSubscriptionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        upgradeSubscriptionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    upgradeSubscriptionRequest,
    upgradeSubscriptionRequestSuccess,
    upgradeSubscriptionRequestError,
    upgradeSubscriptionStateReset,
} = UpgradeSubscriptionSlice.actions;

export default UpgradeSubscriptionSlice.reducer;