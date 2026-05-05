
import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ImportCalendarState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ImportCalendarState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const ImportCalendarSlice = createSlice({
    name: "ImportCalendarRequest",
    initialState,
    reducers: {
        ImportCalendarRequest(state) {
            state.loading = true;
        },
        ImportCalendarRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        ImportCalendarRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        ImportCalendarStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    ImportCalendarRequest,
    ImportCalendarRequestSuccess,
    ImportCalendarRequestError,
    ImportCalendarStateReset,
} = ImportCalendarSlice.actions;

export default ImportCalendarSlice.reducer;
