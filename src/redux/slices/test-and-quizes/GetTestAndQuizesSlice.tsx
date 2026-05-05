import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface TestAndQuizesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TestAndQuizesState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TestAndQuizesDataSlice = createSlice({
    name: "TestAndQuizes",
    initialState,
    reducers: {
        getTestAndQuizesRequest(state) {
            state.loading = true;
        },
        getTestAndQuizesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTestAndQuizesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTestAndQuizesRequest,
    getTestAndQuizesRequestSuccess,
    getTestAndQuizesRequestError,
} = TestAndQuizesDataSlice.actions;

export default TestAndQuizesDataSlice.reducer;
