import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FolderDetailState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: FolderDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FolderDetailSlice = createSlice({
    name: "FolderDetail",
    initialState,
    reducers: {
        getFolderDetailRequest(state) {
            state.loading = true;
        },
        getFolderDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFolderDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFolderDetailRequest,
    getFolderDetailRequestSuccess,
    getFolderDetailRequestError,
} = FolderDetailSlice.actions;

export default FolderDetailSlice.reducer;
