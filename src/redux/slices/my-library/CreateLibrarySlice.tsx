import { ApiError, CreateLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateLibrarySlice {
    loading: boolean;
    response?: CreateLibraryResponse;
    error?: ApiError;
}

const initialState: CreateLibrarySlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateLibrarySlice = createSlice({
    name: "createLibrary",
    initialState,
    reducers: {
        createLibraryRequest(state) {
            state.loading = true;
        },
        createLibraryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createLibraryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createLibraryStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createLibraryRequest,
    createLibraryRequestSuccess,
    createLibraryRequestError,
    createLibraryStateReset,
} = CreateLibrarySlice.actions;

export default CreateLibrarySlice.reducer;
