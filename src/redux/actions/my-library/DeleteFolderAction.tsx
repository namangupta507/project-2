import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { deleteFolderRequest, deleteFolderRequestError, deleteFolderRequestSuccess } from "../../slices/my-library/DeleteFolderSlice";

export const DeleteFolderAPI = (data: any) => {

    const url = `${endpoints.deleteFolder}${data}/`

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteFolderRequest());
            const response = await api.delete(
                url
            );
            return dispatch(deleteFolderRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail,
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteFolderRequestError(_error));
        }
    };
};
