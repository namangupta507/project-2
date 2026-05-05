
import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteMainTaskState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteMainTaskState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteMainTaskSlice = createSlice({
    name: "DeleteMainTaskRequest",
    initialState,
    reducers: {
        DeleteMainTaskRequest(state) {
            state.loading = true;
        },
        DeleteMainTaskRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        DeleteMainTaskRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        DeleteMainTaskStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    DeleteMainTaskRequest,
    DeleteMainTaskRequestSuccess,
    DeleteMainTaskRequestError,
    DeleteMainTaskStateReset,
} = DeleteMainTaskSlice.actions;

export default DeleteMainTaskSlice.reducer;
