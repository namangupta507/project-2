import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateAssignmentState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateAssignmentState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateAssignmentSlice = createSlice({
    name: "createEssayAssignment",
    initialState,
    reducers: {
        createEssayAssignmentRequest(state) {
            state.loading = true;
        },
        createEssayAssignmentRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createEssayAssignmentRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createEssayAssignmentStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createEssayAssignmentRequest,
    createEssayAssignmentRequestSuccess,
    createEssayAssignmentRequestError,
    createEssayAssignmentStateReset,
} = CreateAssignmentSlice.actions;

export default CreateAssignmentSlice.reducer;
