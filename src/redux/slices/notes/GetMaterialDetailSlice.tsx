import { ApiError, MaterialsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface MaterialsDetailState {
    loading: boolean;
    response?: {
        data?: any,
        detail?: string
    };
    error?: ApiError;
}

// Initial state
const initialState: MaterialsDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const MaterialsDetailSlice = createSlice({
    name: "MaterialsDetail",
    initialState,
    reducers: {
        getMaterialsDetailRequest(state) {
            state.loading = true;
        },
        getMaterialsDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getMaterialsDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getMaterialsDetailRequest,
    getMaterialsDetailRequestSuccess,
    getMaterialsDetailRequestError,
} = MaterialsDetailSlice.actions;

export default MaterialsDetailSlice.reducer;
