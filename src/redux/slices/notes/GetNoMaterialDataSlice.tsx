import { ApiError, TopicsSubjectsSkillsResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface NoMaterialDataState {
    loading: boolean;
    response?: TopicsSubjectsSkillsResponse;
    error?: ApiError;
}

// Initial state
const initialState: NoMaterialDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const NoMaterialDataSlice = createSlice({
    name: "NoMaterialData",
    initialState,
    reducers: {
        getNoMaterialDataRequest(state) {
            state.loading = true;
        },
        getNoMaterialDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getNoMaterialDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getNoMaterialDataRequest,
    getNoMaterialDataRequestSuccess,
    getNoMaterialDataRequestError,
} = NoMaterialDataSlice.actions;

export default NoMaterialDataSlice.reducer;
