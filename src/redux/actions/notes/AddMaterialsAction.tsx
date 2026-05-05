import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { addMaterialsRequest, addMaterialsRequestError, addMaterialsRequestSuccess } from "../../slices/notes/AddMaterialsSlice";

export const AddMaterialsAPI = (data: any) => {
    return async (dispatch: AppDispatch) => {
        try {
            dispatch(addMaterialsRequest());
            const response = await api.post(
                endpoints.addMaterials,
                data, {
                headers: {
                    "Content-Type": `multipart/form-data`,
                },
            }
            );
            return dispatch(addMaterialsRequestSuccess(response?.data));
        } catch (error: any) {
            console.log(error, "error of redux")
            const _error = {
                data: getErrorMessage(error),
                status: error?.response?.status || error?.status,
            };
            return dispatch(addMaterialsRequestError(_error));
        }
    };
};
