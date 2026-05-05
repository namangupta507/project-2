import { ApiError, PatientDetailsResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface PatientsDataState {
    loading: boolean;
    response?: PatientDetailsResponse;
    error?: ApiError;
}

// Initial state
const initialState: PatientsDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const PatientsDetailSlice = createSlice({
    name: "PatientsDetail",
    initialState,
    reducers: {
        getPatientsDetailRequest(state) {
            state.loading = true;
        },
        getPatientsDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getPatientsDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getPatientsDetailRequest,
    getPatientsDetailRequestSuccess,
    getPatientsDetailRequestError,
} = PatientsDetailSlice.actions;

export default PatientsDetailSlice.reducer;
