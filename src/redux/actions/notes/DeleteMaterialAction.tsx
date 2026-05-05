import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { deleteMaterialRequest, deleteMaterialRequestError, deleteMaterialRequestSuccess } from "../../slices/notes/DeleteMaterialSlice";

export const DeleteMaterialAPI = (id: string) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(deleteMaterialRequest());
            const response = await api.delete(
                `${endpoints.deleteMaterial}${id}/`
            );
            return dispatch(deleteMaterialRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(deleteMaterialRequestError(_error));
        }
    };
};
