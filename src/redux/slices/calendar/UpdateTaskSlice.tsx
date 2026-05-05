
import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UpdateTaskState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UpdateTaskState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UpdateTaskSlice = createSlice({
    name: "UpdateTaskRequest",
    initialState,
    reducers: {
        UpdateTaskRequest(state) {
            state.loading = true;
        },
        UpdateTaskRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        UpdateTaskRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        UpdateTaskStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    UpdateTaskRequest,
    UpdateTaskRequestSuccess,
    UpdateTaskRequestError,
    UpdateTaskStateReset,
} = UpdateTaskSlice.actions;

export default UpdateTaskSlice.reducer;
