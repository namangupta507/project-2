import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { updateLibraryRequest, updateLibraryRequestError, updateLibraryRequestSuccess } from "../../slices/my-library/UpdateLibrarySlice";

export const UpdateLibraryAPI = (data: any, id: string) => {

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(updateLibraryRequest());
            const response = await api.patch(
                `${endpoints.updateLibrary}${id}/`,
                data,
                {
                    headers: {
                        "Content-Type": `multipart/form-data`,
                    },
                }
            );
            return dispatch(updateLibraryRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail || error?.response?.data?.logo?.[0],
                status: error?.response?.status || error?.status,
            };
            return dispatch(updateLibraryRequestError(_error));
        }
    };
};
