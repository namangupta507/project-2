import { ApiError, CategoriesAndLevelsResponse, PatientsDataResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface PatientsDataState {
    loading: boolean;
    response?: PatientsDataResponse;
    error?: ApiError;
}

// Initial state
const initialState: PatientsDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const PatientsDataSlice = createSlice({
    name: "PatientsData",
    initialState,
    reducers: {
        getPatientsDataRequest(state) {
            state.loading = true;
        },
        getPatientsDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getPatientsDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getPatientsDataRequest,
    getPatientsDataRequestSuccess,
    getPatientsDataRequestError,
} = PatientsDataSlice.actions;

export default PatientsDataSlice.reducer;
