import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface UploadNoMaterialState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: UploadNoMaterialState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const UploadNoMaterialSlice = createSlice({
    name: "uploadNoMaterial",
    initialState,
    reducers: {
        uploadNoMaterialRequest(state) {
            state.loading = true;
        },
        uploadNoMaterialRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        uploadNoMaterialRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        uploadNoMaterialStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    uploadNoMaterialRequest,
    uploadNoMaterialRequestSuccess,
    uploadNoMaterialRequestError,
    uploadNoMaterialStateReset,
} = UploadNoMaterialSlice.actions;

export default UploadNoMaterialSlice.reducer;
