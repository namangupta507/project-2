import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteTutorMeState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteTutorMeState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteTutorMeSlice = createSlice({
    name: "DeleteTutorMe",
    initialState,
    reducers: {
        deleteTutorMeRequest(state) {
            state.loading = true;
        },
        deleteTutorMeRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteTutorMeRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteTutorMeReset(state) {
            state.loading = false;
            state.response = undefined;
            state.error = undefined;
        },
    },
});

export const {
    deleteTutorMeRequest,
    deleteTutorMeRequestSuccess,
    deleteTutorMeRequestError,
    deleteTutorMeReset,
} = DeleteTutorMeSlice.actions;

export default DeleteTutorMeSlice.reducer;