import { ApiError, BuySubscriptionResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface BuySubscriptionState {
    loading: boolean;
    response?: BuySubscriptionResponse;
    error?: ApiError;
}

const initialState: BuySubscriptionState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const BuySubscriptionSlice = createSlice({
    name: "BuySubscriptionRequest",
    initialState,
    reducers: {
        BuySubscriptionRequest(state) {
            state.loading = true;
        },
        BuySubscriptionRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        BuySubscriptionRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        BuySubscriptionStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    BuySubscriptionRequest,
    BuySubscriptionRequestSuccess,
    BuySubscriptionRequestError,
    BuySubscriptionStateReset,
} = BuySubscriptionSlice.actions;

export default BuySubscriptionSlice.reducer;
