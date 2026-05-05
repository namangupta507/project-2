import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateTestAndQuizesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateTestAndQuizesState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateTestsAndQuizesSlice = createSlice({
    name: "createTestsAndQuizesRequest",
    initialState,
    reducers: {
        createTestsAndQuizesRequest(state) {
            state.loading = true;
        },
        createTestsAndQuizesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createTestsAndQuizesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createTestsAndQuizesStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createTestsAndQuizesRequest,
    createTestsAndQuizesRequestSuccess,
    createTestsAndQuizesRequestError,
    createTestsAndQuizesStateReset,
} = CreateTestsAndQuizesSlice.actions;

export default CreateTestsAndQuizesSlice.reducer;
