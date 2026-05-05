import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface CalendarTopicsState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CalendarTopicsState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const CalendarTopicsSlice = createSlice({
    name: "CalendarTopics",
    initialState,
    reducers: {
        getCalendarTopicsRequest(state) {
            state.loading = true;
        },
        getCalendarTopicsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getCalendarTopicsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getCalendarTopicsRequest,
    getCalendarTopicsRequestSuccess,
    getCalendarTopicsRequestError,
} = CalendarTopicsSlice.actions;

export default CalendarTopicsSlice.reducer;
