
import api from "@/src/lib/api";
import { endpoints } from "@/src/lib/endpoints";
import { AppDispatch } from "../../store";
import { getViewMaterialsRequest, getViewMaterialsRequestError, getViewMaterialsRequestSuccess } from "../../slices/my-library/ViewMaterialsSlice";

export const GetViewMaterialsApi = () => async (dispatch: AppDispatch) => {

    try {
        dispatch(getViewMaterialsRequest());
        api.get(
            endpoints.viewMaterials,
        )
            .then((resp) => {
                return dispatch(getViewMaterialsRequestSuccess(resp?.data));
            })
            .catch((error: any) => {
                const _error = {
                    data: error?.response?.data?.message || error?.response?.data?.detail,
                    status: error?.response?.status || error?.status,
                };
                return dispatch(getViewMaterialsRequestError(_error));
            });
    } catch (error) { }
};
