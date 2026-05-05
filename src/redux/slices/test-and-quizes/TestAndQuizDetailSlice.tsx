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

export const TestAndQuizesDetailSlice = createSlice({
    name: "TestAndQuizesDetail",
    initialState,
    reducers: {
        getTestAndQuizesDetailRequest(state) {
            state.loading = true;
        },
        getTestAndQuizesDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTestAndQuizesDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTestAndQuizesDetailRequest,
    getTestAndQuizesDetailRequestSuccess,
    getTestAndQuizesDetailRequestError,
} = TestAndQuizesDetailSlice.actions;

export default TestAndQuizesDetailSlice.reducer;
