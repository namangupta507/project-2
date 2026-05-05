import { ApiError, DeleteLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteLibraryState {
    loading: boolean;
    response?: DeleteLibraryResponse;
    error?: ApiError;
}

const initialState: DeleteLibraryState = {
    loading: false,
    response: undefined,
    error: undefined,
};


export const DeleteLibrarySlice = createSlice({
    name: "deleteLibrary",
    initialState,
    reducers: {
        deleteLibraryRequest(state) {
            state.loading = true;
        },
        deleteLibraryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteLibraryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteLibraryStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteLibraryRequest,
    deleteLibraryRequestSuccess,
    deleteLibraryRequestError,
    deleteLibraryStateReset,
} = DeleteLibrarySlice.actions;

export default DeleteLibrarySlice.reducer;
