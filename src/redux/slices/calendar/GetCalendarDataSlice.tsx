import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CalendarDataState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CalendarDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const CalendarDataSlice = createSlice({
    name: "CalendarData",
    initialState,
    reducers: {
        getCalendarDataRequest(state) {
            state.loading = true;
        },
        getCalendarDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getCalendarDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getCalendarDataRequest,
    getCalendarDataRequestSuccess,
    getCalendarDataRequestError,
} = CalendarDataSlice.actions;

export default CalendarDataSlice.reducer;
