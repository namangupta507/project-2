import { MyLibraryResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface MyLibraryState {
    loading: boolean;
    response?: MyLibraryResponse;
    error?: string;
}

// Initial state
const initialState: MyLibraryState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ViewMaterialsSlice = createSlice({
    name: "viewMaterials",
    initialState,
    reducers: {
        getViewMaterialsRequest(state) {
            state.loading = true;
        },
        getViewMaterialsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getViewMaterialsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getViewMaterialsRequest,
    getViewMaterialsRequestSuccess,
    getViewMaterialsRequestError,
} = ViewMaterialsSlice.actions;

export default ViewMaterialsSlice.reducer;
