import { ApiError, ApiResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface DeleteMaterialState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: DeleteMaterialState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const DeleteMaterialSlice = createSlice({
    name: "deleteMaterial",
    initialState,
    reducers: {
        deleteMaterialRequest(state) {
            state.loading = true;
        },
        deleteMaterialRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        deleteMaterialRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        deleteMaterialStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    deleteMaterialRequest,
    deleteMaterialRequestSuccess,
    deleteMaterialRequestError,
    deleteMaterialStateReset,
} = DeleteMaterialSlice.actions;

export default DeleteMaterialSlice.reducer;
