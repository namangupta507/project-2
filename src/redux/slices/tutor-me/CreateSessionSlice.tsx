import { ApiError, ApiResponse, LogoutResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";
import { CreateTestsAndQuizesSlice } from "../test-and-quizes/CreateTestAndQuizesSlice";

interface CreateTutorMeState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: CreateTutorMeState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const CreateTutorMeSlice = createSlice({
    name: "createTutorMeRequest",
    initialState,
    reducers: {
        createTutorMeRequest(state) {
            state.loading = true;
        },
        createTutorMeRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        createTutorMeRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        createTutorMeStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    createTutorMeRequest,
    createTutorMeRequestSuccess,
    createTutorMeRequestError,
    createTutorMeStateReset,
} = CreateTutorMeSlice.actions;

export default CreateTutorMeSlice.reducer;
