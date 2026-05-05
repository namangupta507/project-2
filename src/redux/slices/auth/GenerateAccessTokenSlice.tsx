import { ApiError, ApiResponse, LoginResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface GenerateAccessTokenState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: GenerateAccessTokenState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GenerateAccessTokenSlice = createSlice({
    name: "generateAccessTokenRequest",
    initialState,
    reducers: {
        generateAccessTokenRequest(state) {
            state.loading = true;
        },
        generateAccessTokenRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        generateAccessTokenRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        generateAccessTokenStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    generateAccessTokenRequest,
    generateAccessTokenRequestSuccess,
    generateAccessTokenRequestError,
    generateAccessTokenStateReset,
} = GenerateAccessTokenSlice.actions;

export default GenerateAccessTokenSlice.reducer;
