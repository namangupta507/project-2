import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { deleteLibraryRequest, deleteLibraryRequestError, deleteLibraryRequestSuccess } from "../../slices/my-library/DeleteLibrarySlice";

export const DeleteLibraryAPI = (data: any) => {

    const url = `${endpoints.deleteLibrary}${data}/`

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteLibraryRequest());
            const response = await api.delete(
                url
            );
            return dispatch(deleteLibraryRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteLibraryRequestError(_error));
        }
    };
};
