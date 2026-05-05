import { ApiError, CreateFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CreateFolderSlice {
    loading: boolean;
    response?: CreateFolderResponse;
    error?: ApiError;
}

const initialState: CreateFolderSlice = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateFolderSlice = createSlice({
    name: "createFolder",
    initialState,
    reducers: {
        createFolderRequest(state) {
            state.loading = true;
        },
        createFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createFolderRequest,
    createFolderRequestSuccess,
    createFolderRequestError,
    createFolderStateReset,
} = CreateFolderSlice.actions;

export default CreateFolderSlice.reducer;
