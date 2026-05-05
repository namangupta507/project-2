import { ApiError, ApiResponse, UserProfileResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface TaskDetailState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

const initialState: TaskDetailState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const TaskDetailSlice = createSlice({
    name: "TaskDetail",
    initialState,
    reducers: {
        getTaskDetailRequest(state) {
            state.loading = true;
        },
        getTaskDetailRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getTaskDetailRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getTaskDetailRequest,
    getTaskDetailRequestSuccess,
    getTaskDetailRequestError,
} = TaskDetailSlice.actions;

export default TaskDetailSlice.reducer;
