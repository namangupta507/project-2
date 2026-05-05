import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { uploadNoMaterialRequest, uploadNoMaterialRequestError, uploadNoMaterialRequestSuccess } from "../../slices/notes/UploadNoMaterialSlice";

export const UploadNoMaterialAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(uploadNoMaterialRequest());
            const response = await api.post(
                endpoints.uploadNoMaterial,
                data,
            );
            return dispatch(uploadNoMaterialRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(uploadNoMaterialRequestError(_error));
        }
    };
};
