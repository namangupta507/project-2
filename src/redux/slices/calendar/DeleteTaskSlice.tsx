
import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteTaskState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteTaskState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteTaskSlice = createSlice({
    name: "DeleteTaskRequest",
    initialState,
    reducers: {
        DeleteTaskRequest(state) {
            state.loading = true;
        },
        DeleteTaskRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        DeleteTaskRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        DeleteTaskStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    DeleteTaskRequest,
    DeleteTaskRequestSuccess,
    DeleteTaskRequestError,
    DeleteTaskStateReset,
} = DeleteTaskSlice.actions;

export default DeleteTaskSlice.reducer;
