import { ApiError, DeleteFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteFolderState {
    loading: boolean;
    response?: DeleteFolderResponse;
    error?: ApiError;
}

const initialState: DeleteFolderState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteFolderSlice = createSlice({
    name: "deleteFolder",
    initialState,
    reducers: {
        deleteFolderRequest(state) {
            state.loading = true;
        },
        deleteFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteFolderRequest,
    deleteFolderRequestSuccess,
    deleteFolderRequestError,
    deleteFolderStateReset,
} = DeleteFolderSlice.actions;

export default DeleteFolderSlice.reducer;
