import { ApiError, ApiResponse, } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UpdateDefaultLibraryState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UpdateDefaultLibraryState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UpdateDefaultLibrarySlice = createSlice({
    name: "UpdateDefaultLibraryRequest",
    initialState,
    reducers: {
        UpdateDefaultLibraryRequest(state) {
            state.loading = true;
        },
        UpdateDefaultLibraryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        UpdateDefaultLibraryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        UpdateDefaultLibraryStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    UpdateDefaultLibraryRequest,
    UpdateDefaultLibraryRequestSuccess,
    UpdateDefaultLibraryRequestError,
    UpdateDefaultLibraryStateReset,
} = UpdateDefaultLibrarySlice.actions;

export default UpdateDefaultLibrarySlice.reducer;
