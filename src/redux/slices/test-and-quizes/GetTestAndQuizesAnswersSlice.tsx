import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface TestAndQuizesAnswersState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TestAndQuizesAnswersState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TestAndQuizesAnswersSlice = createSlice({
    name: "TestAndQuizesAnswers",
    initialState,
    reducers: {
        getTestAndQuizesAnswersRequest(state) {
            state.loading = true;
        },
        getTestAndQuizesAnswersRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTestAndQuizesAnswersRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTestAndQuizesAnswersRequest,
    getTestAndQuizesAnswersRequestSuccess,
    getTestAndQuizesAnswersRequestError,
} = TestAndQuizesAnswersSlice.actions;

export default TestAndQuizesAnswersSlice.reducer;
