import { ApiError, ApiResponse, MaterialsDataResponse, UploadHistoryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface UserDataState {
    loading: boolean;
    response?: ApiResponse;
    error?: ApiError;
}

// Initial state
const initialState: UserDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const CopyLinkUserDataSlice = createSlice({
    name: "CopyLinkUserData",
    initialState,
    reducers: {
        getCopyLinkUserDataRequest(state) {
            state.loading = true;
        },
        getCopyLinkUserDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getCopyLinkUserDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getCopyLinkUserDataRequest,
    getCopyLinkUserDataRequestSuccess,
    getCopyLinkUserDataRequestError,
} = CopyLinkUserDataSlice.actions;

export default CopyLinkUserDataSlice.reducer;
