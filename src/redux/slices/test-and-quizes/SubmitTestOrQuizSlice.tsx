import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface SubmitTestAndQuizesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: SubmitTestAndQuizesState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const SubmitTestsAndQuizesSlice = createSlice({
    name: "submitTestsAndQuizesRequest",
    initialState,
    reducers: {
        submitTestsAndQuizesRequest(state) {
            state.loading = true;
        },
        submitTestsAndQuizesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        submitTestsAndQuizesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        submitTestsAndQuizesStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    submitTestsAndQuizesRequest,
    submitTestsAndQuizesRequestSuccess,
    submitTestsAndQuizesRequestError,
    submitTestsAndQuizesStateReset,
} = SubmitTestsAndQuizesSlice.actions;

export default SubmitTestsAndQuizesSlice.reducer;
