import { ApiError, UpdateLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UpdateLibraryState {
    loading: boolean;
    response?: UpdateLibraryResponse;
    error?: ApiError;
}

const initialState: UpdateLibraryState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UpdateLibrarySlice = createSlice({
    name: "updateLibrary",
    initialState,
    reducers: {
        updateLibraryRequest(state) {
            state.loading = true;
        },
        updateLibraryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        updateLibraryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        updateLibraryStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    updateLibraryRequest,
    updateLibraryRequestSuccess,
    updateLibraryRequestError,
    updateLibraryStateReset,
} = UpdateLibrarySlice.actions;

export default UpdateLibrarySlice.reducer;
