import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ApplyDiscountState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ApplyDiscountState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const ApplyDiscountSlice = createSlice({
    name: "ApplyDiscount",
    initialState,
    reducers: {
        ApplyDiscountRequest(state) {
            state.loading = true;
        },
        ApplyDiscountRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        ApplyDiscountRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },

    },
});

export const {
    ApplyDiscountRequest,
    ApplyDiscountRequestSuccess,
    ApplyDiscountRequestError,
} = ApplyDiscountSlice.actions;

export default ApplyDiscountSlice.reducer;