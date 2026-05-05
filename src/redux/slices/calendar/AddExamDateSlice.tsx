import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface AddExamDateState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: AddExamDateState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const AddExamDateSlice = createSlice({
    name: "AddExamDateRequest",
    initialState,
    reducers: {
        AddExamDateRequest(state) {
            state.loading = true;
        },
        AddExamDateRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        AddExamDateRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        AddExamDateStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    AddExamDateRequest,
    AddExamDateRequestSuccess,
    AddExamDateRequestError,
    AddExamDateStateReset,
} = AddExamDateSlice.actions;

export default AddExamDateSlice.reducer;
