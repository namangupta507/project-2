import { ApiError, MaterialsDataResponse, UploadHistoryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface UploadHistoryDataState {
    loading: boolean;
    response?: UploadHistoryResponse;
    error?: ApiError;
}

// Initial state
const initialState: UploadHistoryDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const UploadHistoryDataSlice = createSlice({
    name: "UploadHistory",
    initialState,
    reducers: {
        getUploadHistoryRequest(state) {
            state.loading = true;
        },
        getUploadHistoryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getUploadHistoryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getUploadHistoryRequest,
    getUploadHistoryRequestSuccess,
    getUploadHistoryRequestError,
} = UploadHistoryDataSlice.actions;

export default UploadHistoryDataSlice.reducer;
