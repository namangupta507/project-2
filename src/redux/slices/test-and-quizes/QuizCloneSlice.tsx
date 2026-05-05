import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface QuizCloneState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: QuizCloneState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const QuizCloneSlice = createSlice({
    name: "quizCloneRequest",
    initialState,
    reducers: {
        quizCloneRequest(state) {
            state.loading = true;
        },
        quizCloneRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        quizCloneRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        quizCloneStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    quizCloneRequest,
    quizCloneRequestSuccess,
    quizCloneRequestError,
    quizCloneStateReset,
} = QuizCloneSlice.actions;

export default QuizCloneSlice.reducer;
