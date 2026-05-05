import { ApiError, UpdateFolderResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UpdateFolderState {
    loading: boolean;
    response?: UpdateFolderResponse;
    error?: ApiError;
}

const initialState: UpdateFolderState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UpdateFolderSlice = createSlice({
    name: "updateFolder",
    initialState,
    reducers: {
        updateFolderRequest(state) {
            state.loading = true;
        },
        updateFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        updateFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        updateFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    updateFolderRequest,
    updateFolderRequestSuccess,
    updateFolderRequestError,
    updateFolderStateReset,
} = UpdateFolderSlice.actions;

export default UpdateFolderSlice.reducer;
