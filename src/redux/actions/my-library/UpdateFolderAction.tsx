import { endpoints } from "@/src/lib/endpoints";
import api from "@/src/lib/api";
import { AppDispatch } from "../../store";
import { updateFolderRequest, updateFolderRequestError, updateFolderRequestSuccess } from "../../slices/my-library/UpdateFolderSlice";

export const UpdateFolderAPI = (data: any, id: string) => {

    return async (dispatch: AppDispatch) => {
        try {
            dispatch(updateFolderRequest());
            const response = await api.patch(
                `${endpoints.updateFolder}${id}/`,
                data
            );
            return dispatch(updateFolderRequestSuccess(response?.data));
        } catch (error: any) {
            const _error = {
                data: error?.response?.data?.message || error?.response?.data?.detail || error?.response?.data?.logo?.[0],
                status: error?.response?.status || error?.status,
            };
            return dispatch(updateFolderRequestError(_error));
        }
    };
};
