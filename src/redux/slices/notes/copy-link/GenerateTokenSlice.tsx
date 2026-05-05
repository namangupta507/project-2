import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface GenerateCopyUrlTokenState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: GenerateCopyUrlTokenState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const GenerateCopyUrlTokensSlice = createSlice({
    name: "GenerateCopyUrlTokens",
    initialState,
    reducers: {
        GenerateCopyUrlTokensRequest(state) {
            state.loading = true;
        },
        GenerateCopyUrlTokensRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        GenerateCopyUrlTokensRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        GenerateCopyUrlTokensStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    GenerateCopyUrlTokensRequest,
    GenerateCopyUrlTokensRequestSuccess,
    GenerateCopyUrlTokensRequestError,
    GenerateCopyUrlTokensStateReset,
} = GenerateCopyUrlTokensSlice.actions;

export default GenerateCopyUrlTokensSlice.reducer;
