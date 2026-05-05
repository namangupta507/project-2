import { ApiError, ResetPasswordResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ResendPasswordState {
    loading: boolean;
    response?: ResetPasswordResponse;
    error?: ApiError;
}

const initialState: ResendPasswordState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const ResetPasswordSlice = createSlice({
    name: "resetPasswordRequest",
    initialState,
    reducers: {
        resetPasswordRequest(state) {
            state.loading = true;
        },
        resetPasswordRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        resetPasswordRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        resetPasswordStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    resetPasswordRequest,
    resetPasswordRequestSuccess,
    resetPasswordRequestError,
    resetPasswordStateReset,
} = ResetPasswordSlice.actions;

export default ResetPasswordSlice.reducer;
