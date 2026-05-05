
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getErrorMessage } from "@/src/lib/constants";
import { getNoMaterialDataRequest, getNoMaterialDataRequestError, getNoMaterialDataRequestSuccess } from "../../slices/notes/GetNoMaterialDataSlice";

export const GetNoMaterialDataApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getNoMaterialDataRequest());
        api.get(
            `${endpoints.getNoMaterialData}`
        )
            .then((resp) => {
                console.log(resp, "reso")
                return dispatch(getNoMaterialDataRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: getErrorMessage(error),
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getNoMaterialDataRequestError(_error));
            });
    } catch (error) { }
};
