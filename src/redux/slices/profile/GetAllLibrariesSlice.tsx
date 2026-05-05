import { ApiError, MyLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface MyLibraryState {
    loading: boolean;
    response?: MyLibraryResponse;
    error?: ApiError;
}

// Initial state
const initialState: MyLibraryState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const AllLibraryDataSlice = createSlice({
    name: "AlllibraryDataRequest",
    initialState,
    reducers: {
        getAllLibraryDataRequest(state) {
            state.loading = true;
        },
        getAllLibraryDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getAllLibraryDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getAllLibraryDataRequest,
    getAllLibraryDataRequestSuccess,
    getAllLibraryDataRequestError,
} = AllLibraryDataSlice.actions;

export default AllLibraryDataSlice.reducer;
