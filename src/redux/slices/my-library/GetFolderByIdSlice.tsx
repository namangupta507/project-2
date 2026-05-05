import { ApiError, GetFolderByIdResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FolderByIdState {
    loading: boolean;
    response?: GetFolderByIdResponse;
    error?: ApiError;
}

// Initial state
const initialState: FolderByIdState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FolderByIdDataSlice = createSlice({
    name: "FolderById",
    initialState,
    reducers: {
        getFolderByIdRequest(state) {
            state.loading = true;
        },
        getFolderByIdRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFolderByIdRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFolderByIdRequest,
    getFolderByIdRequestSuccess,
    getFolderByIdRequestError,
} = FolderByIdDataSlice.actions;

export default FolderByIdDataSlice.reducer;
