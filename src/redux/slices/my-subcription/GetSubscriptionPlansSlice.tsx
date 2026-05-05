import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface MySubscriptionState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: MySubscriptionState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const MySubscriptionPlansSlice = createSlice({
    name: "MySubscriptionPlans",
    initialState,
    reducers: {
        getMySubscriptionPlansRequest(state) {
            state.loading = true;
        },
        getMySubscriptionPlansRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getMySubscriptionPlansRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getMySubscriptionPlansRequest,
    getMySubscriptionPlansRequestSuccess,
    getMySubscriptionPlansRequestError,
} = MySubscriptionPlansSlice.actions;

export default MySubscriptionPlansSlice.reducer;
