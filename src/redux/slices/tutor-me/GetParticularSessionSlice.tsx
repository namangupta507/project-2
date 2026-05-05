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

export const TutorMeDetailSlice = createSlice({
    name: "TutorMeDetail",
    initialState,
    reducers: {
        getTutorMeDetailRequest(state) {
            state.loading = true;
        },
        getTutorMeDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTutorMeDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTutorMeDetailRequest,
    getTutorMeDetailRequestSuccess,
    getTutorMeDetailRequestError,
} = TutorMeDetailSlice.actions;

export default TutorMeDetailSlice.reducer;