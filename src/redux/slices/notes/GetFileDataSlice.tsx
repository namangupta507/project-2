import { ApiError, MaterialsDataResponse, UploadHistoryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface FileDataState {
    loading: boolean;
    response?: UploadHistoryResponse;
    error?: ApiError;
}

// Initial state
const initialState: FileDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const FileDataSlice = createSlice({
    name: "FileData",
    initialState,
    reducers: {
        getFileDataRequest(state) {
            state.loading = true;
        },
        getFileDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getFileDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getFileDataRequest,
    getFileDataRequestSuccess,
    getFileDataRequestError,
} = FileDataSlice.actions;

export default FileDataSlice.reducer;
