import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface ChatHistoryState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: ChatHistoryState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ChatHistorySlice = createSlice({
    name: "ChatHistory",
    initialState,
    reducers: {
        getChatHistoryRequest(state) {
            state.loading = true;
        },
        getChatHistoryRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getChatHistoryRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getChatHistoryRequest,
    getChatHistoryRequestSuccess,
    getChatHistoryRequestError,
} = ChatHistorySlice.actions;

export default ChatHistorySlice.reducer;
