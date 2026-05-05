import { ApiError, MaterialsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface MaterialsDataState {
    loading: boolean;
    response?: MaterialsDataResponse;
    error?: ApiError;
}

// Initial state
const initialState: MaterialsDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const MaterialsDataSlice = createSlice({
    name: "MaterialsData",
    initialState,
    reducers: {
        getMaterialsDataRequest(state) {
            state.loading = true;
        },
        getMaterialsDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getMaterialsDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getMaterialsDataRequest,
    getMaterialsDataRequestSuccess,
    getMaterialsDataRequestError,
} = MaterialsDataSlice.actions;

export default MaterialsDataSlice.reducer;
