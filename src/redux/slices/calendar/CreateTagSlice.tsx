import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateTagState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateTagState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateTagSlice = createSlice({
    name: "createTagRequest",
    initialState,
    reducers: {
        createTagRequest(state) {
            state.loading = true;
        },
        createTagRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createTagRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createTagStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createTagRequest,
    createTagRequestSuccess,
    createTagRequestError,
    createTagStateReset,
} = CreateTagSlice.actions;

export default CreateTagSlice.reducer;
