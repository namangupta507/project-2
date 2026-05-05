import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateTaskState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateTaskState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateTaskSlice = createSlice({
    name: "createTaskRequest",
    initialState,
    reducers: {
        createTaskRequest(state) {
            state.loading = true;
        },
        createTaskRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createTaskRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createTaskStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createTaskRequest,
    createTaskRequestSuccess,
    createTaskRequestError,
    createTaskStateReset,
} = CreateTaskSlice.actions;

export default CreateTaskSlice.reducer;
