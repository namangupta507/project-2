import { ApiError, ConfigurationResponse } from "@/src/app/interfaces/Interfaces";
import { createSlice } from "@reduxjs/toolkit";

// Slice state type
interface ConfigurationDataState {
    loading: boolean;
    response?: ConfigurationResponse;
    error?: ApiError;
}

// Initial state
const initialState: ConfigurationDataState = {
    loading: true,
    response: undefined,
    error: undefined,
};

export const ConfigurationDataSlice = createSlice({
    name: "ConfigurationData",
    initialState,
    reducers: {
        getConfigurationDataRequest(state) {
            state.loading = true;
        },
        getConfigurationDataRequestSuccess(state, action) {
            state.loading = false;
            state.response = action.payload;
            state.error = undefined;
        },
        getConfigurationDataRequestError(state, action) {
            state.loading = false;
            state.error = action.payload;
            state.response = undefined;
        },
    },
});

export const {
    getConfigurationDataRequest,
    getConfigurationDataRequestSuccess,
    getConfigurationDataRequestError,
} = ConfigurationDataSlice.actions;

export default ConfigurationDataSlice.reducer;
