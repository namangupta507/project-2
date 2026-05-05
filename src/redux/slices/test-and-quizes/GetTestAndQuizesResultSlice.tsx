import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface TestAndQuizesResultState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TestAndQuizesResultState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TestAndQuizesResultSlice = createSlice({
    name: "TestAndQuizesResult",
    initialState,
    reducers: {
        getTestAndQuizesResultRequest(state) {
            state.loading = true;
        },
        getTestAndQuizesResultRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTestAndQuizesResultRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTestAndQuizesResultRequest,
    getTestAndQuizesResultRequestSuccess,
    getTestAndQuizesResultRequestError,
} = TestAndQuizesResultSlice.actions;

export default TestAndQuizesResultSlice.reducer;
