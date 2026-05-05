import { ApiError, SubscriptionPlansResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface SubscriptionPlansState {
    loading: boolean;
    response?: SubscriptionPlansResponse;
    error?: ApiError;
}

const initialState: SubscriptionPlansState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const SubscriptionPlansSlice = createSlice({
    name: "subscriptionPlans",
    initialState,
    reducers: {
        subscriptionPlansRequest(state) {
            state.loading = true;
        },
        subscriptionPlansRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        subscriptionPlansRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    subscriptionPlansRequest,
    subscriptionPlansRequestSuccess,
    subscriptionPlansRequestError,
} = SubscriptionPlansSlice.actions;

export default SubscriptionPlansSlice.reducer;
