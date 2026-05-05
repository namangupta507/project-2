import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";
import { TestAndQuizesDataSlice } from "../test-and-quizes/GetTestAndQuizesSlice";

interface TutorMeState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TutorMeState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TutorMeDataSlice = createSlice({
    name: "TutorMe",
    initialState,
    reducers: {
        getTutorMeRequest(state) {
            state.loading = true;
        },
        getTutorMeRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTutorMeRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTutorMeRequest,
    getTutorMeRequestSuccess,
    getTutorMeRequestError,
} = TutorMeDataSlice.actions;

export default TutorMeDataSlice.reducer;