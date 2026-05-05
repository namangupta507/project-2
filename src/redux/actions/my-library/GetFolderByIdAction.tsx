import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getFolderByIdRequest, getFolderByIdRequestError, getFolderByIdRequestSuccess } from "../../slices/my-library/GetFolderByIdSlice";

export const GetFolderByIdApi = (id: string) => async (dispatch: AppDispatch) => {

    try {
        dispatch(getFolderByIdRequest());
        api.get(
            `${endpoints.folderById}/${id}`,
        )
            .then((resp) => {
                return dispatch(getFolderByIdRequestSuccess(resp?.data?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getFolderByIdRequestError(_error));
            });
    } catch (error) { }
};
