
import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteEventState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteEventState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteEventSlice = createSlice({
    name: "DeleteEventRequest",
    initialState,
    reducers: {
        DeleteEventRequest(state) {
            state.loading = true;
        },
        DeleteEventRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        DeleteEventRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        DeleteEventStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    DeleteEventRequest,
    DeleteEventRequestSuccess,
    DeleteEventRequestError,
    DeleteEventStateReset,
} = DeleteEventSlice.actions;

export default DeleteEventSlice.reducer;
