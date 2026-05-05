import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { createLibraryRequest, createLibraryRequestError, createLibraryRequestSuccess } from "../../slices/my-library/CreateLibrarySlice";

export const CreateLibraryAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(createLibraryRequest());
            const response = await api.post(
                endpoints.createLibrary,
                data
            );
            return dispatch(createLibraryRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(createLibraryRequestError(_error));
        }
    };
};
