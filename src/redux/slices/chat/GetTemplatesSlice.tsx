import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ChatTemplatesState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ChatTemplatesState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ChatTemplatesSlice = createSlice({
    name: "ChatTemplates",
    initialState,
    reducers: {
        getChatTemplatesRequest(state) {
            state.loading = true;
        },
        getChatTemplatesRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getChatTemplatesRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getChatTemplatesRequest,
    getChatTemplatesRequestSuccess,
    getChatTemplatesRequestError,
} = ChatTemplatesSlice.actions;

export default ChatTemplatesSlice.reducer;
