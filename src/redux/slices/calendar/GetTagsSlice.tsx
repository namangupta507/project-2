import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface TagsState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TagsState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TagsSlice = createSlice({
    name: "Tags",
    initialState,
    reducers: {
        getTagsRequest(state) {
            state.loading = true;
        },
        getTagsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTagsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTagsRequest,
    getTagsRequestSuccess,
    getTagsRequestError,
} = TagsSlice.actions;

export default TagsSlice.reducer;
