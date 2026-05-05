import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteAssignmentState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteAssignmentState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteAssignmentSlice = createSlice({
    name: "deleteEssayAssignment",
    initialState,
    reducers: {
        deleteEssayAssignmentRequest(state) {
            state.loading = true;
        },
        deleteEssayAssignmentRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteEssayAssignmentRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteEssayAssignmentStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteEssayAssignmentRequest,
    deleteEssayAssignmentRequestSuccess,
    deleteEssayAssignmentRequestError,
    deleteEssayAssignmentStateReset,
} = DeleteAssignmentSlice.actions;

export default DeleteAssignmentSlice.reducer;
