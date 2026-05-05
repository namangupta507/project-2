import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface PostSurveyState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: PostSurveyState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const PostSurveySlice = createSlice({
    name: "PostSurveyRequest",
    initialState,
    reducers: {
        PostSurveyRequest(state) {
            state.loading = true;
        },
        PostSurveyRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        PostSurveyRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        PostSurveyStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    PostSurveyRequest,
    PostSurveyRequestSuccess,
    PostSurveyRequestError,
    PostSurveyStateReset,
} = PostSurveySlice.actions;

export default PostSurveySlice.reducer;