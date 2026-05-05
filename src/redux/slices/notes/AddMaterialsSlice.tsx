import { AddMaterialResponse, ApiError } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

interface AddMaterialState {
    loading: boolean;
    response?: AddMaterialResponse;
    error?: ApiError;
}

const initialState: AddMaterialState = {
    loading: false,
    response: undefined,
    error: undefined,
};

export const AddMaterialsSlice = createSlice({
    name: "addMaterials",
    initialState,
    reducers: {
        addMaterialsRequest(state) {
            state.loading = true;
        },
        addMaterialsRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        addMaterialsRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
        addMaterialsStateReset(state) {
            state.loading = false;
            state.error = undefined;
            state.response = undefined;
        },
    },
});

export const {
    addMaterialsRequest,
    addMaterialsRequestSuccess,
    addMaterialsRequestError,
    addMaterialsStateReset,
} = AddMaterialsSlice.actions;

export default AddMaterialsSlice.reducer;
