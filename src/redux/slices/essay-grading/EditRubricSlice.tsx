import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface EditRubricState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: EditRubricState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const EditRubricSlice = createSlice({
    name: "editRubricAssignment",
    initialState,
    reducers: {
        editRubricAssignmentRequest(state) {
            state.loading = true;
        },
        editRubricAssignmentRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        editRubricAssignmentRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        editRubricAssignmentStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    editRubricAssignmentRequest,
    editRubricAssignmentRequestSuccess,
    editRubricAssignmentRequestError,
    editRubricAssignmentStateReset,
} = EditRubricSlice.actions;

export default EditRubricSlice.reducer;
