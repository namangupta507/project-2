import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface MoveToFolderState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: MoveToFolderState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const MoveToFolderSlice = createSlice({
    name: "moveToFolder",
    initialState,
    reducers: {
        moveToFolderRequest(state) {
            state.loading = true;
        },
        moveToFolderRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        moveToFolderRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        moveToFolderStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    moveToFolderRequest,
    moveToFolderRequestSuccess,
    moveToFolderRequestError,
    moveToFolderStateReset,
} = MoveToFolderSlice.actions;

export default MoveToFolderSlice.reducer;
